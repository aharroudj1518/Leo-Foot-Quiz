"""Scrape World Cup finals (facts only) with Scrapling -> src/content/sources/world-cup-finals.json
Source text is CC BY-SA (Wikipedia); we keep year, teams and score, never prose.
"""
import json, re, datetime, pathlib
from scrapling.fetchers import Fetcher

URL = "https://en.wikipedia.org/wiki/List_of_FIFA_World_Cup_finals"
page = Fetcher.get(URL, headers={"User-Agent": "LeoqoContentBot/0.1 (quiz facts, low volume)"})
assert page.status == 200, page.status
DASH = chr(0x2013)
MARKS = "".join(map(chr, [0x2020, 0x2021, 0xa7, 42, 38, 32]))

def clean(el):
    return re.sub(r"\[.*?\]", "", el.get_all_text(strip=True)).strip(MARKS + "\n ")

finals = []
for table in page.css("table.wikitable"):
    head = [clean(c) for c in table.css("tr")[0].css("th")]
    if head[:4] != ["Year", "Winners", "Score", "Runners-up"]:
        continue
    for row in table.css("tr")[1:]:
        c = [clean(x) for x in row.css("th,td")]
        sc = re.search(r"(\d+)\D+(\d+)", c[2]) if len(c) > 3 else None
        if c and c[0] != "1950" and re.fullmatch(r"\d{4}", c[0]) and sc and c[1] and c[3]:
            finals.append({"season": c[0], "winner": c[1], "runnerUp": c[3], "score": sc[1] + DASH + sc[2]})
# 1950 had a final round, not a final, so it is skipped.
assert len(finals) >= 20, len(finals)
out = {"source": URL, "license": "CC BY-SA 4.0", "retrievedAt": datetime.date.today().isoformat(),
       "independentReview": False, "finals": finals}
path = pathlib.Path(__file__).parent.parent / "src/content/sources/world-cup-finals.json"
path.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
print(len(finals), "finals;", finals[0], finals[-1])
