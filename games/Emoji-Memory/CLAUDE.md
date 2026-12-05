# えもじ しんけいすいじゃく（`games/Emoji-Memory/`）

LINE絵文字（アニメ絵文字も可）を使った神経衰弱。スマホ縦画面、1〜6人で順番に遊ぶ（1台を回す）。盤面は WebGL（生の WebGL1、ライブラリなし）、メニュー・得点表示は HTML。まだポートフォリオ（`games.json`）には載せていない（サムネイルも未作成）。
リポジトリ全体の作業ルールはルートの `CLAUDE.md` を参照。

プッシュ前の確認用 Artifact: `https://claude.ai/artifact/SipsTd8B6E8CghTP6Go3AC`（変更のたびにこの URL を更新する。`index.html`・`sets/sets.json`・`sets/<id>/*` を同じパスで載せる。44ファイル）

## ファイル
- `index.html` … 1枚完結。音は WebAudio の合成音
- `sets/sets.json` … セットの一覧（`id` `name` `count` `thumbCols`）。画面のセット選択はこれを読む
- `sets/<id>/` … 1セット。`001.webp`… は絵文字1個の**全コマを格子に並べたスプライトシート**（1コマ160px）、`thumbs.webp` は全絵文字の1コマ目（96px、8列。セット選択の見本とプレイヤーのアイコン）、`set.json` は各絵文字のコマ数 `n`・格子 `cols` `rows`・コマごとの時間 `d`（ms）
- `.github/scripts/make_emoji_memory_set.py` … セットを作るスクリプト（Pillow。APNG/GIF/静止画のフォルダ → `sets/<id>/` と `sets.json` への追記）
- 今あるセット: `chibiupa`（ちびうぱ。ユーザー提供のLINE絵文字40個、すべてアニメ。全体で約2.8MB）

## セットを足す
`python3 -I .github/scripts/make_emoji_memory_set.py --src <画像フォルダ> --id <英数字のid> --name <表示名>`。1フォルダ＝1セット。画像はファイル名順。コマは最大20。ブラウザは APNG を WebGL に直接渡せないので、必ずこのスクリプトで変換する（アニメは1コマずつ UV を切り替えて描く）。セットが複数あると、画面で複数選べて、選んだセットを混ぜた中からランダムで出る。ペア数の選択肢（6/8/10/12/15/20）は、選んだセットの絵文字の合計より多いものは押せない。

## 仕様
- 画面: セットアップ（人数1〜6・名前・セット・ペア数。設定は `localStorage` の `emojiMemory.v1`）→ 対戦 → 結果。ポーズ（⏸）で「つづける／はじめから／せっていへ」
- ルール: 1枚目・2枚目をめくる。同じ絵ならそのプレイヤーの得点＋1でもう一度（カードは取らずに表のまま残し、取った人の色の枠が付く）。ちがえば 1.2 秒見せて裏に戻し、次の人へ（見せている途中にタップで早送り）。全部そろったら結果（同点は引き分け。1人は手数と時間）
- プレイヤーの色は `COLORS`、アイコンはそのゲームで出る絵文字からランダム。手番の変わり目は 0.65 秒入力を止めてバナー「◯◯の番！」
- 描画（`draw`）: 背景シェーダー → カードの影 → カード（`cardP`。頂点シェーダーで Y 軸回転＋遠近、フラグメントで角丸・裏面テクスチャ・絵・枠）→ 粒（`ptP`。ペア成立・勝利のキラキラ）。絵は `UNPACK_PREMULTIPLY_ALPHA` で上げてあり、コマの間ににじまないよう 0.6px 内側を読む。裏面は Canvas2D で描いて貼る。表を見せるときは左右が反転しないよう x を反転して読む。カードの並びは `layoutBoard`（列数 2〜8 から、カードが一番大きくなるものを選ぶ。最後の行が欠ける並びは 0.85 倍で不利）
- タッチ対策はルートの規約どおり（`KEEP` に `button,input,.scrollable`）。盤面のタップは `pointerdown`
- 動作確認: `python3 -m http.server` で配信し、Playwright を `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` で起動すると WebGL が動く。`G`（ゲーム状態）・`pick(card)` を `page.evaluate` から触れる
- 実機のスマホ・音は未確認
