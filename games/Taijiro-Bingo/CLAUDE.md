# たいじろうのビンゴマシーン（`games/Taijiro-Bingo/`）

会社のビンゴ大会・配信・パーティー用の抽選機（1〜75）。PC・スマホ対応、登録不要。リポジトリ全体の作業ルールはルートの `CLAUDE.md` を参照。
ポートフォリオには**未掲載**（大会で使ったあとに載せる予定）。LINEスタンプのボタンは付けない（大会のスクリーンに宣伝を映さないため）。

プッシュ前の確認用 Artifact: `https://claude.ai/artifact/KVFvgFZE7qppXyxZhUKBaT`（変更のたびにこの URL を更新する。`index.html`・`icon-192.png`・`apple-touch-icon.png`・`img/*` を同じパスで載せる）

## ファイル
- `index.html` … 1枚完結。ライブラリなし（生の WebGL1）。音は WebAudio の合成音
- `img/tj-*.webp` … たいじろうの踊り（`games/Emoji-Memory/sets/taijiro-dance/` の同じ番号のコピー。全コマを格子に並べた画像、1コマ160px）。コマ数・列・時間は `POSE` に書いてある。`img/midori.gif` `img/pink.gif` は `portfolio/img/charip/` のコピー（お祝い画面）
- アイコン … `python3 -I .github/scripts/make_taijiro_bingo_icons.py`

## 仕様
- 進行（`state`）: `idle` →スタート→ `spin` →ストップ→ `stopping`（約2.3秒、特別演出は3.3秒。もう一度押すと結果まで飛ぶ）→ `impact()` → `idle`。着地後 `lockUntil` で0.5秒は入力を受けない
- **数字はストップを押した瞬間に `fair()`（`crypto.getRandomValues`、偏りなし）で決めて、すぐ保存**。演出は見せ方だけ。画面に出してよい個数は `shown`（`drawn` より1つ少ないときがある）
- 保存は `localStorage` の `taijiroBingo.v1`（`{drawn:[出た順], size, rule}`。`size` が無い古い形は 5×5・ルール表示なしとして読む）、設定は `taijiroBingo.cfg.v1`（音・演出）
- **大会の設定**（`#setup`。数字がまだ1つも出ていないときに開いた直後・リセットのあと・「設定」ボタンで開く）: 参加人数・所要時間・景品の数・カードのマス（5×5／4×4／3×3／おまかせ。既定は市販カードに合わせて5×5）から、ルール（1列・2列・3列の3種類）のおすすめを出す。入力は `taijiroBingo.setup.v1` に残る
  - 使う数字はカードの列×15（`MAX`。5×5=1〜75、4×4=1〜60・FREEなし、3×3=1〜45・中央FREE）。一覧の行（B・I・N・G・O）も減る。抽選が始まったらマスは変えられない（ルールだけ変えられる）
  - 時間の目安は、その人数の大会を60〜400回その場で試した中央値（`simulate`。乱数の種は固定なので毎回同じ値）。抽選1回30秒＋景品の受け渡し1人30秒。幅は10〜90%
  - おすすめ（`recommend`）は、所要時間の95%以内におさまる中で一番長いもの。50人・景品10個なら 15分→3×3の2列（おまかせ時）、30分→5×5の2列、100人60分→5×5の3列
- Enter はどこにフォーカスがあってもルーレットの操作（押しっぱなしは無視）。確認ウィンドウでは選ばれたボタンを押す（最初は「やめる」）
- 特別演出（約10回に1回。稲妻・虹色）は数字と無関係の乱数。「演出：ひかえめ」では出ない
- 光の点滅: 白い光は1抽選に1回、稲妻は0.6秒に1回。画面全体の強い点滅を1秒3回以上にしない
- 重いと（45コマの平均が26ms超）解像度と粒の数を自動で下げる（`qual` 0〜3。上がらない）。WebGL が無い・途中で落ちたときは `html.nogl` の簡単な演出で抽選を続ける
- 全画面は3秒マウスを動かさないと小さいボタンが隠れる。要素の全画面に対応しないブラウザ（iPhone など）ではボタンを出さない。画面の自動消灯は Wake Lock で防ぐ（対応ブラウザのみ）
- 主役のボールは WebGL、数字は HTML（`#ball`）を重ねる。大きさは `resize()` の `R` と `--d`

## 動作確認
`python3 -m http.server` で配信し、Playwright を `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` で起動。`state`・`drawn`・`press()` を `page.evaluate` から触れる。実機・プロジェクター・音は未確認。
