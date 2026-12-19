"""Scrape European Cup / Champions League finals (facts only) with Scrapling.
Usage: python scripts/scrape-finals.py   -> src/content/sources/european-cup-finals.json
Source text is CC BY-SA (Wikipedia); we keep names, seasons and scores, never prose.
"""
import json, re, datetime, pathlib
from scrapling.fetchers import Fetcher

URL = "https://en.wikipedia.org/wiki/List_of_European_Cup_and_UEFA_Champions_League_finals"
page = Fetcher.get(URL, headers={"User-Agent": "LeoqoContentBot/0.1 (quiz facts, low volume)"})
assert page.status == 200, page.status
DASH = chr(0x2013)
MARKS = "".join(map(chr, [0x2020, 0x2021, 0xa7, 42, 38, 32]))

def clean(el):
    return re.sub(r"\[.*?\]", "", el.get_all_text(strip=True)).strip(MARKS + "\n ")

finals = []
for table in page.css("table.wikitable"):
    head = [clean(c) for c in table.css("tr")[0].css("th")]
    if head[:3] != ["Season", "Country", "Winners"]:
        continue
    for row in table.css("tr")[1:]:
        c = [clean(x) for x in row.css("th,td")]
        m = re.match(r"^(\d{4})\D(\d{2})$", c[0]) if c else None
        sc = re.search(r"(\d+)\D+(\d+)", c[3]) if len(c) > 4 else None
        if not (m and sc and c[2] and c[4]):
            continue
        finals.append({"season": m[1] + DASH + m[2], "winner": c[2], "runnerUp": c[4],
                       "score": sc[1] + DASH + sc[2]})
assert len(finals) >= 60, len(finals)
out = {"source": URL, "license": "CC BY-SA 4.0", "retrievedAt": datetime.date.today().isoformat(),
       "independentReview": False, "finals": finals}
path = pathlib.Path(__file__).parent.parent / "src/content/sources/european-cup-finals.json"
path.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(len(finals), "finals;", finals[0], finals[-1])
