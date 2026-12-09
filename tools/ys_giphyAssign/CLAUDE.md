# ys_giphyAssign（GIPHY スタンプの分類ツール）

GIPHY のスタンプをキャラクター（IP）に割り当てて、`portfolio/giphy/map.json`（`{"スタンプID": "IPのid"}`。どれでもないものは `"other"`）を作る。

- 使い方: ペン（キャラクター）を選んで、スタンプをタップ。もう一度タップで外れる。「map.json をコピー」で JSON が取れるので、それをエージェントに渡して `map.json` を置きなおしてもらう（`python .github/scripts/make_giphy_stats.py CSV` で `stats.json` にも反映）
- データは `../../portfolio/giphy/stats.json`・`map.json`・`../../portfolio/charip/charip.json` を読む（Artifact では `data/` の同名ファイル）。IP の並びと色は `charip.json` の順
- 画像は GIPHY から直接読む。**Artifact は外部の画像が出ない**（IDの文字が出る）ので、サムネイルを見て分類するときは、サイトに公開したページ（`https://yoshida-std.github.io/website/tools/ys_giphyAssign/`）で開く
- 作業中の割り当ては、そのブラウザの localStorage に残る
- 確認用 Artifact の URL: https://claude.ai/artifact/3VdXRAzAxs78U9oSR75q23 （slug `14319ca2-b6dc-45a6-b51b-09ce58f4663c`。更新は同じ slug で公開する。`index.html` と `data/` の3ファイル）
