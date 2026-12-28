"""Run after pack-solutions.py with the same Doocs checkout."""

import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote

# 1-based alternative numbers in the pinned Doocs revision. Prefer a faster
# bound, rolling state or a direct scan when several approaches are available.
second = {
    5,
    24,
    54,
    57,
    117,
    120,
    138,
    141,
    167,
    209,
    217,
    270,
    274,
    276,
    343,
    416,
    434,
    474,
    494,
    581,
    628,
    645,
    647,
    673,
    678,
    693,
    731,
    799,
    845,
    920,
    921,
    961,
    995,
    998,
    1176,
    1190,
    1208,
    1230,
    1237,
    1252,
    1395,
    1463,
    1493,
    1502,
    1567,
    1574,
    1588,
    1595,
    1608,
    1650,
    1658,
    1679,
    1687,
    1769,
    1816,
    1838,
    1866,
    1872,
    1911,
    1955,
    2006,
    2147,
    2218,
    2291,
    2302,
    2309,
    2367,
    2430,
    2485,
    2490,
    2491,
    2529,
    2595,
    2609,
    2652,
    2706,
    2760,
    2799,
    2800,
    2828,
    2865,
    2904,
    2930,
    2974,
    3196,
    3259,
    3289,
    3439,
    3665,
}
third = {122, 188, 198, 309, 714, 746, 1438, 1879, 2200, 2475, 2657, 2944, 3205, 3339}
selected = {**dict.fromkeys(second, 2), **dict.fromkeys(third, 3)}
for path in Path("public/solutions").glob("*.json"):
    batch = json.loads(path.read_text())
    for key, item in batch.items():
        page = (Path(sys.argv[1]) / unquote(item["path"])).read_text()
        parts = re.split(r"^### Solution \d+", page, flags=re.M)[1:]
        if not parts or not item["code"]:
            continue
        index = selected.get(int(key), 1)
        section = parts[index - 1]
        title = section.splitlines()[0].strip(": ")
        blocks = "\n".join(
            re.findall(r"<!-- tabs:start -->(.*?)<!-- tabs:end -->", section, re.S)
        )
        variants = {}
        for lang, snippet in re.findall(
            r"^```(python|java|cpp|ts|js|sql|bash)\s*\n(.*?)^```", blocks, re.M | re.S
        ):
            if snippet.strip():
                variants.setdefault(lang, snippet.rstrip())
        if index > 1:
            variants = {k: v for k, v in variants.items() if k in item["code"]}
            assert set(item["code"]) == set(variants) == {"cpp", "java", "python"}, key
            item["code"] = variants
            item["sources"] = {}
            item["variant"] = index
        if title and len(title) < 80 and not set("$<>[]{}&\\").intersection(title):
            labels = {
                lang: title
                for lang, code in item["code"].items()
                if code == variants.get(lang) and lang not in item["sources"]
            }
            if labels:
                item["approach"] = labels
    path.write_text(json.dumps(batch, ensure_ascii=False, indent=1) + "\n")
print(len(selected), "preferred alternatives")
