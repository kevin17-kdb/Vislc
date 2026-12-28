"""Run with paths to doocs/leetcode and walkccc/LeetCode git clones, from repo root."""
import json, re, subprocess, sys
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import quote

doocs, walk = sys.argv[1:]
out = Path("public/solutions")
catalog = json.loads(Path("src/lib/leetcode/index.json").read_text())
batches = defaultdict(dict)
stats = Counter()
primary = {"python", "java", "cpp"}

def git(repo, *args):
    return subprocess.check_output(["git", "-c", "core.quotePath=false", "-C", repo, *args], text=True)

def paths(repo, folder):
    return {int(m[1]): path for path in git(repo, "ls-tree", "-r", "--name-only", "HEAD", folder).splitlines()
            if (m := re.search(r"/(\d+)\.[^/]+/README_EN.md$", path))}

docs = paths(doocs, "solution")
files = git(walk, "ls-tree", "-r", "--name-only", "HEAD", "solutions").splitlines()
fallback = {(int(m[1]), m[2]): f for f in files if (m := re.fullmatch(r"solutions/(\d+)\.[^/]+/\1\.(cpp|py|java)", f))}
for n, slug, title, *_ in catalog:
    assert n in docs
    path = docs[n]
    page = (Path(doocs) / path).read_text()
    if "leetcode.com/problems/" + slug not in page:
        raise ValueError((n,title,path))
    codes = {}
    credits = {}
    for lang, snippet in re.findall(r"^```(python|java|cpp|sql|bash|ts|js|cs)\s*\n(.*?)^```", "\n".join(re.findall(r"<!-- tabs:start -->(.*?)<!-- tabs:end -->",page,re.S)) or page, re.M | re.S):
        if snippet.strip():
            codes.setdefault(lang, snippet.rstrip())
    if primary.intersection(codes):
        codes = {k:v for k,v in codes.items() if k in primary or k == "sql"}
    if (not codes or primary.intersection(codes)) and "sql" not in codes and n not in range(2877,2892) and n not in (3103,3374):
        for lang in sorted(primary - codes.keys()):
            src = fallback.get((n, "py" if lang == "python" else lang))
            if src:
                codes[lang] = git(walk, "show", "HEAD:" + src).rstrip()
                credits[lang] = quote(src)
        if not primary <= codes.keys():
            print("Missing", n, title, primary - codes.keys())
    if not codes: print("NONE",n,title)
    stats[tuple(sorted(primary.intersection(codes)))] += 1
    batches[n//50][n] = dict(code=codes, sources=credits, path=quote(path))

for key, batch in batches.items():
    (out / f"{key}.json").write_text(json.dumps(batch, ensure_ascii=False, sort_keys=True, indent=1)+"\n")
(out / "NOTICE.txt").write_text(f"""Reference solutions for LeetCode problems. Selected code variants by language, adapted names and formatting, added approach labels and grouped by problem ID. Source links appear with each solution.

Doocs contributors, CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/
https://github.com/doocs/leetcode/tree/{git(doocs,'rev-parse','HEAD').strip()}/solution
Doocs excerpts and their adaptations are distributed under that license.

Supplementary solutions from https://github.com/walkccc/LeetCode/tree/{git(walk,'rev-parse','HEAD').strip()}/solutions
{git(walk,'show','HEAD:LICENSE')}""")
print(stats)
