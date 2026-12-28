"""Run after select-approaches.py. Uses tree-sitter 0.27, tree-sitter-cpp 0.23,
tree-sitter-java 0.23, clang-format 23, ruff 0.17 and sqlparse.
Keep the public problem API unchanged. Reject ambiguous rewrites.
"""

import ast
from collections import Counter
import json
from pathlib import Path
import re
import subprocess
import tempfile

import sqlparse
from tree_sitter import Language, Parser
import tree_sitter_cpp
import tree_sitter_java

parsers = {
    lang: Parser(Language(mod.language()))
    for lang, mod in [("cpp", tree_sitter_cpp), ("java", tree_sitter_java)]
}
stats = Counter()
names = dict(
    ans="answer",
    res="result",
    cnt="freq",
    mx="maximum",
    mn="minimum",
    vis="visited",
    idx="index",
    cur="current",
    curr="current",
    tmp="temp",
    prev="previous",
    nxt="nextNode",
    pref="prefix",
    suf="suffix",
    dist="distance",
    dirs="directions",
    pq="heap",
    stk="stackItems",
    rem="remaining",
    mi="minimum",
    ma="maximum",
    lcmVal="multiple",
    tot="total",
    pos="position",
    sz="sizeValue",
    inf="infinity",
    s1Count="firstCount",
)


def replacements(s, local):
    used = set(re.findall(r"\w+", s))
    result = {}
    options = names.copy()
    if re.search(r"\bf\[|\bf\s*=\s*\[", s) and "Dynamic Programming" in tags.get(
        problem, []
    ):
        options["f"] = "dp"
    if re.search(r"\bg\[", s) and any(
        t in tags.get(problem, []) for t in ("Graph Theory", "Tree")
    ):
        options["g"] = "graph"
    if re.search(r"\bq\.(?:push|offer|popleft|append|poll)", s):
        options["q"] = "pending"
    if re.search(r"(?:map<[^;]+>|Map<[^;]+>)\s+d[; =]|\bd = (?:\{\}|defaultdict)", s):
        options["d"] = "lookup"
    for k, v in options.items():
        if k not in local or v in used or re.search(r"(?:\.|->|::)\s*" + k + r"\b", s):
            continue
        result[k] = v
        used.add(v)
    return result


def nodes(root):
    stack = [root]
    while stack:
        n = stack.pop()
        yield n
        stack.extend(n.children)


def compiled(s, lang):
    raw = s.encode()
    root = parsers[lang].parse(raw).root_node
    if root.has_error or "#" in s or "class Solution" not in s:
        return s
    identifiers = {}
    local, protected = set(), set()
    for n in nodes(root):
        if n.type != "identifier":
            continue
        word = n.text.decode()
        if word not in names:
            continue
        identifiers[n.start_byte] = word
        parent = n.parent
        if (
            parent.type in ("variable_declarator", "init_declarator", "declaration")
            and parent.child_by_field_name("declarator" if lang == "cpp" else "name")
            == n
        ):
            local.add(word)
        if (
            parent.type
            in (
                "formal_parameter",
                "parameter_declaration",
                "function_declarator",
                "method_declaration",
                "field_access",
                "method_invocation",
            )
            and parent.child_by_field_name("name" if lang == "java" else "declarator")
            == n
        ):
            protected.add(word)
    change = replacements(s, local - protected)
    for i in sorted(identifiers, reverse=True):
        word = identifiers[i]
        if word in change:
            raw = raw[:i] + change[word].encode() + raw[i + len(word) :]
    out = raw.decode()

    # Split an array index update only when the index is a simple local int.
    def expand(m):
        indent, op, arr, index, move = m.groups()
        if index == arr or not re.search(r"\bint\s+" + index + r"\b", out):
            return m[0]
        return f"{indent}{arr}[{index}]{op};\n{indent}{index}{move};"

    # Split only direct statements inside braces. An unbraced if must stay one statement.
    before = parsers[lang].parse(out.encode()).root_node
    edits = []
    for node in nodes(before):
        if node.type != "expression_statement" or node.parent.type not in (
            "compound_statement",
            "block",
        ):
            continue
        m = re.fullmatch(r"()(\+\+|--)(\w+)\[(\w+)(\+\+|--)\];", node.text.decode())
        if m and expand(m) != m[0]:
            edits.append((node.start_byte, node.end_byte, expand(m).encode()))
    raw = out.encode()
    for a, b, t in sorted(edits, reverse=True):
        raw = raw[:a] + t + raw[b:]
    if parsers[lang].parse(raw).root_node.has_error:
        return s
    if change:
        stats[lang + " named locals"] += 1
    if edits:
        stats["split updates"] += 1
    return raw.decode()


def python_code(s):
    try:
        tree = ast.parse(s)
    except SyntaxError:
        return s
    if "class Solution" not in s or "nonlocal " in s or "locals(" in s or "eval(" in s:
        return s
    all_nodes = list(ast.walk(tree))
    protected = {n.arg for n in all_nodes if isinstance(n, ast.arg)}
    protected |= {
        n.name for n in all_nodes if isinstance(n, (ast.FunctionDef, ast.ClassDef))
    }
    local = {
        n.id
        for n in all_nodes
        if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)
    }
    change = replacements(s, local - protected)
    offsets = [0]
    for line in s.splitlines(True):
        offsets.append(offsets[-1] + len(line.encode()))
    edits = []
    for n in all_nodes:
        if isinstance(n, ast.Name) and n.id in change:
            start = offsets[n.lineno - 1] + n.col_offset
            edits.append((start, start + len(n.id), change[n.id].encode()))
            n.id = change[n.id]
        if isinstance(n, (ast.Nonlocal, ast.Global)) and any(
            w in change for w in n.names
        ):
            return s
        if (
            isinstance(n, ast.Call)
            and isinstance(n.func, ast.Name)
            and n.func.id in ("sum", "min", "max")
            and len(n.args) == 1
            and isinstance(n.args[0], ast.ListComp)
            and n.func.id not in local | protected
        ):
            comp = n.args[0]
            if any(
                isinstance(x, (ast.Call, ast.NamedExpr, ast.Await))
                for x in ast.walk(comp)
            ):
                continue
            start = offsets[comp.lineno - 1] + comp.col_offset
            end = offsets[comp.end_lineno - 1] + comp.end_col_offset
            edits.extend([(start, start + 1, b"("), (end - 1, end, b")")])
            n.args[0] = ast.GeneratorExp(elt=comp.elt, generators=comp.generators)
    raw = s.encode()
    for a, b, t in sorted(edits, reverse=True):
        raw = raw[:a] + t + raw[b:]
    try:
        if ast.dump(ast.parse(raw)) != ast.dump(tree):
            return s
    except SyntaxError:
        return s
    if change:
        stats["python named locals"] += 1
    if any(t == b"(" for a, b, t in edits):
        stats["streamed reductions"] += 1
    return raw.decode()


def format_batch(lang, items):
    sep = "\n// VISLC_BOUNDARY\n"
    style = "{BasedOnStyle: Google, IndentWidth: 4, AccessModifierOffset: -4, ColumnLimit: 80, AllowShortFunctionsOnASingleLine: Empty, SortIncludes: Never, AllowShortIfStatementsOnASingleLine: Never}"
    run = subprocess.run(
        ["clang-format", "--assume-filename=Solution." + lang, "-style=" + style],
        input=sep.join(items),
        text=True,
        capture_output=True,
        check=True,
    )
    formatted = re.split(r"\n *// VISLC_BOUNDARY\n", run.stdout)
    assert len(formatted) == len(items)
    for old, new in zip(items, formatted):
        new = new.strip()
        parser = parsers[lang]

        # Accept formatting only when the token stream is identical.
        def tokens(s):
            return [
                n.text
                for n in nodes(parser.parse(s.encode()).root_node)
                if not n.child_count
            ]

        yield new if old != new and tokens(old) == tokens(new) else old


tags = {
    row[0]: row[-1]
    for row in json.loads(Path("src/lib/leetcode/index.json").read_text())
}
files = {p: json.loads(p.read_text()) for p in Path("public/solutions").glob("*.json")}
codes = {int(k): v["code"] for batch in files.values() for k, v in batch.items()}
original = {i: c.copy() for i, c in codes.items()}
for lang in parsers:
    ids = [i for i, c in codes.items() if lang in c]
    for off in range(0, len(ids), 50):
        part = ids[off : off + 50]
        items = []
        for problem in part:
            items.append(compiled(codes[problem][lang], lang))
        for i, s in zip(part, format_batch(lang, items)):
            codes[i][lang] = s
with tempfile.TemporaryDirectory() as temp:
    for i, c in codes.items():
        problem = i
        if "python" in c:
            c["python"] = python_code(c["python"])
            Path(temp, f"{i}.py").write_text(c["python"])
        if "sql" in c:
            old = c["sql"]
            new = sqlparse.format(old, reindent=True, indent_width=4)

            def sql_tokens(s):
                return [
                    t.value
                    for stmt in sqlparse.parse(s)
                    for t in stmt.flatten()
                    if not t.is_whitespace
                ]

            if sql_tokens(old) == sql_tokens(new):
                c["sql"] = new
    subprocess.run(
        ["ruff", "format", "--isolated", "--line-length", "80", temp], check=False
    )
    for p in Path(temp).glob("*.py"):
        c = codes[int(p.stem)]
        try:
            if ast.dump(ast.parse(c["python"])) == ast.dump(ast.parse(p.read_text())):
                c["python"] = p.read_text().rstrip()
        except SyntaxError:
            pass
for i, c in codes.items():
    if original[i] != c:
        stats["problems changed"] += 1
    for k, v in c.items():
        if v != original[i][k]:
            stats[k + " changed"] += 1
print(stats)
for path, batch in files.items():
    path.write_text(json.dumps(batch, ensure_ascii=False, indent=1) + "\n")

for path in Path("public/solutions").glob("*.json"):
    batch = json.loads(path.read_text())
    for item in batch.values():
        for lang, s in item["code"].items():
            if lang == "sql":
                item["code"][lang] = re.sub(
                    r"^# Write your MySQL query statement below\s*", "", s
                )
                continue
            if lang not in ("cpp", "java", "python", "ts", "js"):
                continue
            # Separate initialization, loops and results without touching literals.
            if any(x in s for x in ('"""', "'''", "\x60", 'R"', "\\\n")):
                continue
            lines = s.splitlines()
            out = []
            for line in lines:
                indent = len(line) - len(line.lstrip())
                if out and re.match(r" *(?:for |while |return )", line) and indent == 8:
                    prev = out[-1]
                    if (
                        prev.startswith("        ")
                        and not prev.lstrip().startswith(("#", "//", "*", "/*"))
                        and (
                            prev.endswith(("}", ";"))
                            if lang != "python"
                            else not prev.rstrip().endswith((":", "\\"))
                        )
                    ):
                        out.append("")
                out.append(line)
            result = "\n".join(out)
            if lang == "python" and ast.dump(ast.parse(s)) != ast.dump(
                ast.parse(result)
            ):
                continue
            item["code"][lang] = result
    path.write_text(json.dumps(batch, ensure_ascii=False, indent=1) + "\n")
