# ピッタリストップ！（`games/Pittari-Stop/`）

ストップウォッチを 3秒・5秒・10秒ピッタリで止めるゲーム（名前は仮）。リポジトリ全体の作業ルールはルートの `CLAUDE.md` を参照。ポートフォリオには未掲載。

プッシュ前の確認用 Artifact: `https://claude.ai/artifact/BPF7Pc9tg5qiR74S8kfRtm`（変更のたびにこの URL を更新する。`index.html`・`icon-192.png`・`favicon-32.png`・`apple-touch-icon.png` を載せる）

## 仕様
- `index.html` 1枚で完結。絵は SVG、音は WebAudio の合成音。BGM なし
- 選ぶもの: タイム（3・5・10秒）、勝負（1回・3回。3回は合計点）、人数（1人・2人）。2人は 1P→2P→1P… と1回ずつ交代
- 得点（`score`）: ピッタリで1000点、0.01秒ずれるごとに−10点、1秒以上ずれると0点。0.01秒未満は切り捨て（画面の数字と得点が必ず合う）
- 目標を2秒（`OVER`）すぎると自動で終わり。2人で同点なら引き分け
- 進行（`ph`）: `setup` → `ready` → `run` → `judge` →（くり返し）→ `final`。スタートとストップは画面のどこでも（スペース・Enter も可）。時刻は描画ではなく `pointerdown` の `timeStamp` で測る
- 計測中に画面を離れたら、その回をやり直す。針は目標の秒数でちょうど1周する
- 背景（陸上トラック）は番の人の色。1P＝赤、2P＝青
- 保存（localStorage）: `pittariStop.cfg.v1`（選んだルール・音）、`pittariStop.best.v1`（1人のときの自己ベスト。`秒x回数` ごと）

## アイコン・OGP
`icon-*.png`・`apple-touch-icon.png`・`favicon-32.png`・`ogp.jpg` は、タイトル画面のストップウォッチ（10秒）を Playwright で撮ったもの。絵を変えたら撮り直す。
