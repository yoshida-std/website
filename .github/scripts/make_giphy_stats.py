"""GIPHY の閲覧数 CSV から portfolio/giphy/stats.json を作る。

使い方（リポジトリのルートで）:
  python .github/scripts/make_giphy_stats.py "GIPHY_..._view_count_..._2026-11-09_2026-12-09.csv"
  （期間はファイル名の末尾 YYYY-MM-DD_YYYY-MM-DD から読む。読めないときは --from / --to で指定）

- CSV は GIPHY のチャンネルの統計画面から手で書き出したもの（自動では取れない）。月1回くらい作り直す。
- 列は content_id, view_count, content_type, content_url。閲覧数の多い順に並べて書き出す。
- キャラクター（IP）への分類は portfolio/giphy/map.json（{"スタンプID": "IPのid"}。IP の id は charip.json のもの、どれでもないものは "other"）。
  map.json にあるスタンプには stats.json の項目に "ip" が付く。表にない新しいスタンプは「未分類」として一覧に出すので、
  tools/ys_giphyAssign/ で割り当てて、できた map.json を置きなおす。
- CSV そのものはリポジトリに置かない（stats.json だけ）。
"""
import argparse
import csv
import json
import re
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / "portfolio/giphy/stats.json"
MAP = OUT.parent / "map.json"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("csv")
    ap.add_argument("--from", dest="start")
    ap.add_argument("--to", dest="end")
    a = ap.parse_args()

    m = re.search(r"(\d{4}-\d{2}-\d{2})_(\d{4}-\d{2}-\d{2})\.csv$", a.csv)
    start = a.start or (m and m.group(1))
    end = a.end or (m and m.group(2))
    if not (start and end):
        raise SystemExit("期間が分かりません。--from YYYY-MM-DD --to YYYY-MM-DD を付けてください")

    ipmap = json.loads(MAP.read_text(encoding="utf-8")) if MAP.exists() else {}
    items = []
    with open(a.csv, encoding="utf-8-sig", newline="") as f:
        for r in csv.DictReader(f):
            cid = (r.get("content_id") or "").strip()
            if not re.fullmatch(r"[A-Za-z0-9]+", cid):
                continue
            item = {"id": cid, "views": int(r["view_count"])}
            if ipmap.get(cid):
                item["ip"] = ipmap[cid]
            items.append(item)
    if not items:
        raise SystemExit("0件です。CSV を確認してください")
    items.sort(key=lambda x: -x["views"])

    data = {"from": start, "to": end, "total": sum(i["views"] for i in items), "count": len(items), "items": items}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    todo = [i for i in items if "ip" not in i]
    if todo:
        print(f"未分類 {len(todo)} 件（tools/ys_giphyAssign/ で割り当てて map.json を更新）:")
        for i in todo[:10]:
            print(f"  {i['id']}  {i['views']} 回  https://giphy.com/stickers/{i['id']}")
        if len(todo) > 10:
            print(f"  …ほか {len(todo) - 10} 件")
    print(f"{len(items)} 件・合計 {data['total']} ビュー（{start}〜{end}）→ {OUT}")


if __name__ == "__main__":
    main()
