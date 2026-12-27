# website リポジトリ

GitHub Pages で公開しているリポジトリ（公開元は `main`）。
公開URL: `https://yoshida-std.github.io/website/`

- `games/` … ブラウザゲーム（Aitsu-bom, Taijiros-yan, umi, Mogurush, judge2, Susume-Yusha, Horihori-Robo, Knife-Master, Chibiupa-Tank, Aitsu-Walk, Emoji-Memory, Taijiro-Bingo, Pittari-Stop）
- `tools/` … 制作ツール（ys_*。`ys_promptManager` はAI指示文の管理（スマホ用、IndexedDB保存、画像→文の2段階コピー、生成物の記録、共有）。`ys_spriteSheetEditer` は すすめ！ゆうしゃ のキャラの絵のエディタ）
- `portfolio/` … ヨシダスタジオのポートフォリオサイト（下の「ポートフォリオ」）
- `common/line-promo/` … ゲームから LINE スタンプ／絵文字へ誘導する共通部品（下の「LINEスタンプ誘導」）
- ビルドなし。各作品は基本的に `index.html` 1枚で完結する
- ルート・`games/`・`tools/` に一覧ページはない（URL直打ちでアクセス）

## 作業の進め方

- 作業ブランチ `claude/github-pages-repo-structure-i4wse5` → PR で `main` へ取り込む（PR #1〜#4 はマージ済み）
- PR がマージされたら、次の作業はブランチを `origin/main` から作り直してから始める（`git checkout -B <branch> origin/main`）。強制プッシュはしない
- 動作確認は Playwright（スマホ幅、例: iPhone 13 / SE）。音声を `fetch` するので `file://` ではなく `python3 -m http.server` で配信して開く
- スマホ向けゲームは、ダブルタップ拡大・ピンチ・スクロール・長押しの抑止を必ず入れる（Mogurush の冒頭のコードを参照）
- コピーライト表記は「©YoshidaStudio, ©PANICPUMPKIN」（絵文字の ©️ は使わない）

## ゲーム・ツールはプッシュ前に Artifact で確認（必ず守る）

`games/` のゲームと `tools/` のツールを変更したときは、変更後のものを Artifact に置いてユーザーに試してもらい、**OK をもらってから** プッシュする。

1. 変更を作り、Playwright での動作確認を済ませてローカルでコミットする（まだプッシュしない）
2. そのゲームの `index.html` を Artifact で公開する。音声・画像など相対パスで読むファイルは `files` で同じパスに載せる（例: Mogurush は `sound/*.mp3`）。各ゲーム・ツールの確認用 Artifact の URL はそのフォルダの `CLAUDE.md` に書いておき（`CLAUDE.md` が無ければ作る）、毎回その URL を更新する（`url` を渡して公開。新しい URL を作らない）
3. Artifact の URL と、何を変えたか・どこを見てほしいかを伝え、ユーザーの返事を待つ
4. OK が出たらプッシュする。直しを頼まれたら、直してから 2 に戻る

- ゲーム・ツール以外の変更（`CLAUDE.md`、`portfolio/` など）は Artifact での確認なしでプッシュしてよい
- 強制プッシュしない、PR は頼まれたときだけ作る、は今までどおり

## LINEスタンプ誘導（`common/line-promo/`）

- `line-sticker-promo.js` … 共通部品。ゲームに `<script src="../../common/line-promo/line-sticker-promo.js" data-keys="商品ID,商品ID"></script>` を入れると、緑の「LINEスタンプ」ボタンと一覧が出る。使い方は JS 冒頭のコメント。`data-match="文字"` で名前にその文字を含むものを全部出せ、`data-exclude="文字,文字"` でそこから外せる（すすめ！ゆうしゃ は `data-match="あいつ" data-exclude="あいつの犬"`）
- `sticker-catalog.json` … カタログ。キーは LINE STORE の商品ID（スタンプは数字、絵文字は英数字24桁）。着せ替えは対象外。手で編集しない
- カタログは `.github/workflows/update-sticker-catalog.yml` が毎日 9:00（日本時間）に作り直し、`main` にコミットする。Actions の画面から手動でも実行できる
  - `.github/scripts/build_sticker_catalog.py` が LINE STORE の作者ページ（日本語）を巡回する（旧 generate_list の処理を移したもの。CSV は作らない）
  - 各商品に英語名 `nameEn` も付く（英語版の作者ページ `/en` も巡回して商品IDで突き合わせる。無い商品は空文字）。`portfolio/line/` の絞り込みは英語名も対象
  - 各商品に日本語の説明文 `description` も付く（商品ページ `/product/ID/ja` を読む。新商品と未取得の商品だけ読み、全件巡回（`FULL_RUN=1`）のときは全商品を読み直す。説明欄の `data-test` が `description` で終わる要素を優先し、無ければ `og:description`。実ページのHTMLは未確認なので、空になる商品が多ければ `fetch_description` の探し方を直す）。今は表示には使っていない
  - 差分判定: 日本語版の一覧の1ページ目だけ読み、カタログの先頭と名前・並びが同じなら更新しない。新商品・名前の変更・`nameEn` が無い項目があるときは全ページ巡回する。日曜（日本時間）の定期実行と手動実行は常に全ページ巡回（環境変数 `FULL_RUN=1`）
  - 巡回する作者は `.github/scripts/authors.json`（`sticker_id` と `emoji_id` を使う。`theme_id` は使わない）
  - ページを読めない、0件、前回より2割以上減った、のどれかなら取得失敗とみなして更新しない（Actions は失敗になる）
  - この作業環境からは LINE STORE に接続できない。動作確認はテスト用のサーバーを立て、環境変数 `LINE_STORE_BASE` と `REQUEST_INTERVAL=0` を指定して行う
  - `items` 以外の設定（title, button, pixelArt, autoShow）は既存のカタログの値を引き継ぐので、直すときは JSON の該当部分だけ書き換える

## アクセス解析（`common/analytics/`）

- GoatCounter（Cookieなし）。集計は `https://yoshida-std.goatcounter.com`（登録が必要。ユーザーが `yoshida-std` で登録する）。共通部品 `common/analytics/analytics.js` を、`games/*/index.html` と `portfolio/**/index.html` の `</head>` の前に `<script src="（../で戻る）common/analytics/analytics.js"></script>` として入れてある。**ページ・ゲームを足したら同じ1行を入れる**。計測はページ閲覧のみ（ゲーム内イベントは取っていない）
- 自分のアクセスを数えない: ブラウザで `…/website/#toggle-goatcounter` を開く（端末ごとに1回）
- この作業環境からは goatcounter.com に接続できない

## ポートフォリオ（`portfolio/`）

段階的に作っている。今あるのはトップ・LINE スタンプ・ブラウザゲーム・キャラクターIP・3Dモデル・自作ファミコンゲーム（未リンク）のページ。ツールは「準備中」でリンクなし。note はカードを置かず、トップの最新記事の欄で見せる。YouTube のショートもトップの欄で見せる（ナビの「note」はその欄 `#note` へのリンク）。

- `portfolio/index.html` … トップ（ヘッダー画像、LINEスタンプ・ゲーム・キャラクターIP・ツールのカードと、note の最新記事7件）
  - ヘッダー画像は `portfolio/img/header.jpg`（1424×748）と `header-800.jpg`（スマホ用の縮小版）。PC では上下を少し切って低めに見せる（ロゴは中央なので切れない）
  - note は全体7件。上位3件（`CARDS`）はサムネイル付きのカード、4件目以降は日付とタイトルの文字だけのリンク（`.article-links`。4件未満なら出さない）。件数はトップの `CARDS`・`TOTAL`。
  - 記事は `portfolio/note/articles.json` を `fetch` して出す。0件・読めないときは記事の欄ごと出さない。日付は JSON の日付（日本時間）の文字をそのまま出す
  - `articles.json` は `.github/workflows/update-note-feed.yml` が3時間ごとに作り直して `main` にコミットする（`main` でスクリプトか workflow を変えたときと、Actions の画面から手動でも動く）。手で編集しない
  - `.github/scripts/build_note_feed.py` が `https://note.com/yoshida_std/rss` を読み、新しい順に最大10件を書き出す（標準ライブラリだけで動く）。読めない・0件なら更新しない（Actions は失敗になる）
  - この作業環境からは note.com に接続できない。動作確認はテスト用の RSS を `http.server` で配信し、環境変数 `NOTE_RSS` にその URL を指定して行う
  - note の下に「最新のショート」の欄（YouTube のショート6件。縦長のサムネイル、スマホは横にスワイプ）。`portfolio/youtube/videos.json` を `fetch` して出す。0件・読めないときは欄ごと出さない。押すとショートの URL（`/shorts/動画ID`）が開く
  - `videos.json` は `.github/workflows/update-youtube-feed.yml` が3時間ごとに作り直して `main` にコミットする（スクリプトか workflow を変えたときと、手動でも動く）。手で編集しない
  - `.github/scripts/build_youtube_feed.py` は2段構えで読む。(1) チャンネル（ID `UCnCCTBOk6s1M7PFz2q1VZCQ`）の**ショートだけの再生リスト**（ID の `UC` を `UUSH` に変えたもの。YouTube の非公式な仕組みで、**ときどき 404 を返す**）の RSS。(2) (1) が読めなければ、チャンネル全体の RSS（公式・最新15本）を読み、1本ずつ `https://www.youtube.com/shorts/動画ID` を開いてショートだけに絞る（ショートなら 200、そうでなければ `/watch` へ転送。判定できなかった動画は残す）。新しい順に最大12件を書き出す。どちらも読めない・0件なら更新しない（Actions は失敗になり、サイトは前回の一覧のまま）。実行ログに、どちらで読んだか・ショートの判定結果が出る。別の RSS を読むときは環境変数 `YOUTUBE_FEED`
  - ショートのサムネイル（RSS の画像）は左右に黒帯の付いた横長なので、CSS で中央を縦長（9:16）に切り出している（`.short-thumb img` の `object-fit: cover`）
  - この作業環境からは youtube.com に接続できない。動作確認はテスト用のサーバー（RSS（Atom）と `/shorts/動画ID` を返すもの）を立て、環境変数 `YOUTUBE_BASE`（と `REQUEST_INTERVAL=0`、`RETRY_WAIT=0`）を指定して行う
- `portfolio/charip/` … キャラクターIP。トップのカード（`is-ready`・バッジ「見る」）と全ページのナビから `charip/` へリンクしている（2026-10-29 公開）
  - **載せる IP は `portfolio/charip/charip.json` に書いたものだけ**（ゲームの `games.json` と同じ考え方。公開日の新しい順）。追加・公開・公開停止は Claude Code のエージェントに頼む（追加＝`items` に1件足して紹介ページを作る、停止＝消す）
  - 1件の項目: `id`、`name`、`aliases`（別名の配列。省略可。一覧と詳細に「別名: …」で出す）、`group`（省略可。`{"name": "たいじろうズ", "members": [{"name","color","image"}]}`。`image` は紹介ページからの相対パス。`data-ip-members` に並べる）、`kind`（`original`＝自発 / `opensource`＝オープンソース。一覧は2つの見出しに分かれる）、`creator.name`（提供元者。一覧と詳細に出す）、`description`、`path`（紹介ページ。`charip/` からの相対パス `taijiro/`）、`image`（一覧のサムネイル。透過GIFなど。`../img/charip/…`。枠に全体が収まる）、`thumbBg`（サムネイルの背景。`linear-gradient(...)` のみ。省略は空色）、`stickers`（`{"q": "絞り込みの文字"}`。`"type": "emoji"` で絵文字タブ）、`games`（`games.json` の `id` の配列。そこに載っているものだけボタンが出る）、`giphyTags`（GIPHY の検索タグ。省略可）、`published`。`opensource` は `source`（`{"name": "…", "url": "https://…"}`。元ページ。例: あいつ → https://yosooi.jp/aitsu/）も書く
  - 紹介ページは IP ごとに `charip/<id>/index.html`。**名前・提供元者・スタンプ／ゲームへのボタン・元ページへのリンク・最新スタンプは共通部品 `charip/ip.js`**（`<body data-ip="id">` と `data-ip-name` `data-ip-by` `data-ip-source` `data-ip-links` `data-ip-stickers` の目印を置くと `charip.json` から埋める。使い方は JS 冒頭）。**雰囲気・配置・デザインは IP ごとにエージェントと相談しながら作る**（そのページの `<style>` に書く。共通の部品は `style.css` の `.ip-*`）。スタンプのボタンは `line/?q=…` を開く
  - 「あいつ」の3Dモデル配布ページ `charip/aitsu/3d/`（2026-12-05）。`aitsu.glb`（ゲーム「あいつが走る！」の `buildHero` を glTF に書き出したもの。アニメ `run`・`idle`・`jump`・`hurt`・`goal` 入り（ジャンプ・やられ・ゴールはゲームの `poseHero` の値。腕を上げる `hurt`・`goal` は、ゲームでは腕が内側へ寄って体にかくれるので、配布用は外側へ開いた（頭が画面の右へふくらんでいるので、画面の右の腕 `armR` は、左より大きく開く。手の中心と頭の面の距離が、手の大きさ 4.2 以上あることを確かめた。`jump` も、腕を前下へ開いてある）。目の絵は変わらないので、`hurt` のときは自分で目を替える）。体の前は +Z・高さ約62。**ゲームとは切り離した配布用の作りで、頭（`head`＝顔・帽子・目）は体と別ノード。頭・帽子の傾き（15°・45°）は残してあり、それがカメラを向いた「正面」の形**）、頭をカメラへ向ける部品 `aitsu-face.js`（`AitsuFace.update(Aitsu, camera)` を毎フレーム呼ぶ。体の向きがカメラから約95°までは頭がカメラを向き、約150°より後ろは体と同じ向き、目は約120°で消す）、やられ目の PNG、プレビュー（`viewer.js`。「3Dで見る」を押したときに `lib/` の Three.js r128・GLTFLoader・OrbitControls を読む）、ゲームに取り込むための AI 指示文（`prompt.txt` と同じ文を `index.html` の textarea に入れてある。**直したら両方そろえる**）。だれでもダウンロード可。**見た目の調整**: 体と頭の別々の面（高さ29）は、つなぎ目の法線をそろえてある（書き出し関数の `headSkin` を作るところ。そろえないと、つなぎ目で明るさが段になる）。モブの材質は `roughness: 1`（ゲームの Lambert に近いつや消し）。ビューアのライトは、ゲームと同じ強さ（環境光 0.7・平行光 0.62）にしてある（モブの明るさがゲームとほぼ一致する）。**配布 zip（`aitsu-3d.zip`、モブは `aitsu-mob/aitsu-mob-3d.zip`。glb・`aitsu-face.js`・`GLTFLoader.js`・目の絵・指示文・`LICENSE.txt`・`README.txt`（使い方・Three.js の例）入り）は、リポジトリに置いてある。README は各フォルダの `README.txt`。glb・README・指示文・LICENSE・`aitsu-face.js` を直したら、`python .github/scripts/make_3d_zip.py` で zip を作りなおす**（日時を固定してあるので、同じ中身なら同じ zip になる）。**利用条件は CC0 1.0**（原作のよそおいさんも CC0。ユーザーが「制限しない」と決めた。商用・改変・再配布・クレジット表記なしOK。ページの「利用条件」の欄と `LICENSE.txt`（`aitsu-mob/` のページも同じ `LICENSE.txt` を指す）に書いてある。条件を変えるときは、2つのページと `LICENSE.txt` をそろえる）。**ゲームの見た目（帽子・頭など）を変えたら、`aitsu.glb` を書き出しなおす**（手順: ゲームの `index.html` のコピーで、頭を体から切り離して（`head` の中に顔・帽子・目。目は `eyeRig`、帽子のつばは `capRig` を 15°・45° 回す）、`GLTFExporter`（Three.js r128 の examples）と書き出し関数を足し、Playwright で `buildHero()` の結果を `GLTFExporter` で `.glb` にする。部品に名前をつける・アニメを足す処理もそこで行った）
  - 「あいつモブ」（ゲームの100人レースのグレーのあいつ）の3Dモデル配布ページ `charip/aitsu/3d/aitsu-mob/`（2026-12-05）。`aitsu-mob.glb`（根のノード名は `AitsuMob`。体 `mobBody`・帽子 `mobHat`・手足 `mobLimb`・目の黒い楕円 `mobEye` の材質。頭と帽子はあいつと同じ作りで、`aitsu-face.js` も共通）。ページ・指示文（`aitsu-mob/prompt.txt` と `aitsu-mob/index.html` の textarea。**直したら両方そろえる**）は、あいつのページを元に、`viewer.js` を `data-model`・`data-base` で共用している。書き出しは、あいつと同じ書き出し関数に `mob=true` を渡した（材質を灰色にし、目を黒い楕円にする）。ゲームの見た目を変えたら、あいつと同じく書き出しなおす。サムネイル `img/3d/aitsu-mob.jpg` もあいつと同じ手順で撮る
  - 今あるのは「たいじろう」（`charip/taijiro/`。ユーザー提供のアニメGIF（`img/charip/taijiro.gif`、透過）を使った空色のページ。`games` は `taijiro-bingo`（たいじろうのビンゴマシーン）と `taijiros-yan`。`taijiros-yan` は `games.json` に載せるまでボタンは出ない）。たいじろう＝むらさき（ふつう「たいじろう」と呼ぶ）、「たいじろうズ」はみどり・ピンクを含むグループ名（名前は「みどり」「ピンク」で確定）。もう1つたいじろうのページには「たいじろうのはじまり」の欄（もとはふつうのネコ。動く絵本スタンプ第1話へリンク）がある（静的HTML、`img/charip/taijiro-cat.gif` `taijiro-mikan.gif`）。もう1つ「あいつ」（`charip/aitsu/`。オープンソース。提供元者は「よそおいさん」、元ページ https://yosooi.jp/aitsu/ へリンク。夜ふけの紺色のページ。「ヨシダスタジオの独自設定」の欄（帽子の下に耳？＝ネコ疑惑、ペット「あいつの犬」、AI生成版）は静的HTMLで、`img/charip/aitsu-*`。`games` は `susume-yusha`（隠れキャラ））。もう1つ「ちびうぱ」（`charip/chibiupa/`。自発。ウーパールーパー。「ウーパくん」をチビ化したキャラ。やわらかいピンクのページ。`games` は `chibiupa-tank`（ちびうぱのエサキャッチ！））。もう1つ「ヨシダロボ」（`charip/yoshidarobo/`。自発。ヨシダスタジオのロボット。サイトのヘッダー画像・アイコンに描かれているロボットの、色つきの絵。2026-12-16 公開。青い金属の空色のページ。絵は `img/charip/yoshidarobo.gif`（ユーザー提供の敬礼のアニメGIFを 400px に縮小。透過）。LINE 絵文字「ヨシダロボ絵文字【家族&ビジネス】」（`stickers` は `type: emoji`）。ゲームの紐づけは無い（ホリホリ・ロボバスターとは別のキャラ）。`giphyTags` は `y-robo`・`ヨシダロボ`）。もう1つ「もちちねこ」（`charip/mochichineko/`。自発。お皿の上のネコ3匹「シロ」「ミケ」「クロ」（`aliases`）の総称。正式には「ネコ科モチ属もちち種」。2026-12-27 公開。クリーム色のページ。絵 `img/charip/mochichineko.png`（3匹並びの透過PNG）・OGP `mochichineko.jpg` は、3Dモデルをビューアで撮ったもの。LINE スタンプ「もちちねこ」の名前で絞り込み。ゲーム・GIPHY タグは未設定）。予定: 自発は「ウーパくん」
- `portfolio/3d/` … 3Dモデルの一覧（トップのカード「3Dモデル」・全ページのナビ「3Dモデル」からリンク）。**載せるモデルは `3d/models.json` に書いたものだけ**（`famicom.json` と同じ形。`id` `title` `description` `path`（紹介・ダウンロードのページ。このページからの相対パス。今は `../charip/aitsu/3d/` と `../charip/aitsu/3d/aitsu-mob/`）`image`（`../img/3d/…jpg`。1200×630）`published`）。サムネイル `img/3d/aitsu.jpg` はプレビューページを Playwright で撮ったもの（カメラ (0,50,130)・目標 (0,28,0)、背景は紺）。OGP は `img/ogp-3d.jpg`。モデルを足すときは `models.json` に1件足して、サムネイルを作る
  - **「ヨシダロボ」の3Dモデル `charip/yoshidarobo/3d/`（2026-12-22）は「見るだけ」の公開**（ダウンロードボタンも利用条件もない。配布にするときは、利用条件をユーザーに決めてもらう）。元のプロジェクト（`build.py`・三面図・`yoshida-robo.glb`。ユーザーが zip で持っている）は、このリポジトリに**置かない**（公開リポジトリなので、置くとだれでも取れてしまう）。モデルを直すときは、zip をもらって `build.py` で `.glb` を作り、`python .github/scripts/make_robo3d_pack.py yoshida-robo.glbのパス` で `robo.bin`（ビューア専用の軽い形式。約1.6MB）を作りなおして、`viewer.js` の `robo.bin?v=番号` を1つ上げる（`viewer.js` を変えたら `index.html` の `viewer.js?v=番号` も）
  - `viewer.js` は Three.js を使わない自前の WebGL2（あいつの `viewer.js` とは別物。黒い輪郭線・床の影・走るときの床の線もここで描く）。「3Dで見る」を押したときに `robo.bin` を読む。`DecompressionStream`（iOS 16.4 以降）が要り、無い端末では案内の文だけ出す。動きを足すときは、`viewer.js` のボタン一覧（`group('anim',…)`）と画角 `FR` にも足す。画面を撮るときは `window.robot`（`stop=true` で止めて、`yaw`・`pitch`・`dist`・`anim`・`t` を入れて `draw()`）。サムネイル `img/3d/yoshidarobo.jpg` は、これで撮って黄色（#f5c02e）に重ねたもの
  - **「ヨシダロボ」のペーパークラフト（2026-12-24）**: 紹介ページ `charip/yoshidarobo/` の「ペーパークラフト」の欄（`#papercraft`）で配布（3Dモデルとちがい、ダウンロードできる）。ファイルは `charip/yoshidarobo/papercraft/`（`yoshidarobo-papercraft.pdf`＝A4の展開図5枚＋作り方1枚、`how-to.mp4`・`how-to-short.mp4`＝組み立て動画（720×1280）、`finished.jpg`・`sheet.jpg`・`poster.jpg`、`README.txt`、全部入りの `yoshidarobo-papercraft.zip`）。**PDF・動画・画像・README を直したら `python .github/scripts/make_papercraft_zip.py` で zip を作りなおし、ページの容量の表示も合わせる**。利用条件（個人で楽しむ範囲、再配布・販売は不可）は、ページと README の2か所に書いてある。変えるときは両方そろえる。展開図を作るスクリプトはリポジトリに置いていない（ユーザーに渡した）
  - **「もちちねこ」の3Dモデル `charip/mochichineko/3d/`（2026-12-27）は「見るだけ」の公開**（シロ `mochichineko.bin`・ミケ `mikeneko.bin`・クロ `kuroneko.bin`。ダウンロードボタン・利用条件なし。配布にするときは、利用条件をユーザーに決めてもらう）。元の `.glb`（各28MB。3匹とも形は同じで、色と目だけちがう。36アニメ・モーフ入り）はリポジトリに**置かない**。モデルを直すときは `.glb` をもらって `python .github/scripts/make_mochichi_pack.py 元.glb 出力.bin` で `.bin`（各約5.7MB。形を16bitに量子化＋gzip）を作りなおし、`viewer.js` の `.bin?v=番号` を1つ上げる（`viewer.js` を変えたら `index.html` の `viewer.js?v=番号` も）。`viewer.js` は「3Dで見る」を押したときに `.bin` を元の glb の形に戻して、あいつの `charip/aitsu/3d/lib/` の Three.js r128・GLTFLoader に渡す（`DecompressionStream` が要る＝iOS 16.4 以降）。動きの名前は glb の36個で、日本語ラベルは `viewer.js` の `LABEL`（意味は推測なので、直すときはユーザーに聞く）。画面を撮るときは `window.__m3d`（`play`・`camera`・`renderer`・`mixer`）。`img/3d/mochichineko.jpg`・`img/charip/mochichineko.*` はこれで撮った。
- `portfolio/giphy/` … GIPHY のスタンプ（GIF）の一覧と閲覧数（2026-12-08）。トップの「GIPHY で見られています」の欄（合計と上位5件）と、一覧ページ `giphy/`（上位3件は大きく、100回未満は載せない）、トップのカード・ナビ「GIPHY」・「ヨシダスタジオについて」のリンクから見られる
  - データは `giphy/stats.json`（`from` `to` `total` `count` `items[{id, views}]`。閲覧数の多い順）。**GIPHY のチャンネル統計から手で書き出した CSV（列 `content_id,view_count,content_type,content_url`）を、`python .github/scripts/make_giphy_stats.py CSVのパス` で作りなおす**（期間はファイル名末尾の `YYYY-MM-DD_YYYY-MM-DD` から読む）。自動では取れないので、月1回ほどユーザーに CSV をもらって更新する。CSV そのものはリポジトリに置かない。手で JSON を編集しない
  - **前回との比べ**: `make_giphy_stats.py` は、実行前の `stats.json`（前の期間）を「前回」として読み、各項目に `prev`（前回の閲覧数。前回に無ければ付かない＝新作）、トップに `prev: {from, to, total}` を付ける（同じ期間で作りなおしたときは前回の値を引き継ぐ。**新しい CSV で更新するときは、前の `stats.json` を上書きする前の状態で実行する**）。表示は `Giphy.change`／`totalChange`: 各スタンプに「▲ +12%」「▼ −8%」（±5% 以内は「→ 横ばい」）、新作は「NEW」の札と「新作」。合計は「前回比 +28%」。期間が重なるので増減は目安（ページに書いてある）。前回のデータが無いときは何も出さない
  - 共通部品は `giphy/giphy.js`（`Giphy.item` など。トップと一覧で共用）。画像は GIPHY から直接読む（`https://media.giphy.com/media/ID/200w.gif`、読めなければ `giphy.gif`）。タイトルは CSV に無いので出さない。押すと `https://giphy.com/stickers/ID` が開く
  - **キャラクター（IP）への分類**: `giphy/map.json`（`{"スタンプID": "IPのid"}`。どれでもないものは `"other"`）。`make_giphy_stats.py` が `stats.json` の各項目に `ip` を付け、表にない新しいスタンプは「未分類」として一覧に出す。割り当ては `tools/ys_giphyAssign/`（タップで割り当て、`map.json` をコピー。使い方はそのフォルダの `CLAUDE.md`）で作る。分類があると、`giphy/` に「すべて／キャラ名」の絞り込み（`?ip=taijiro`）とキャラ別の合計が出る。各 IP 紹介ページ（`charip/<id>/`）には「GIPHYスタンプ」の欄（`ip.js` の `data-ip-giphy`。そのIPのスタンプが無ければ欄ごと出さない。`giphy/giphy.js` を先に読む）
  - **キャラ以外のカテゴリ**は `giphy/categories.json`（`items[{id, name}]`。今は空）に書く。`map.json` の値にその `id` を使うと、`giphy/` の絞り込みに出る（並びは IP のあと、「その他」の前）。「ヨシダロボ」は IP（`charip.json`）として登録したので、ここには書かない。分類ツールは `charip.json` の IP を読むので、IP を足せば自動でペンに出る（カテゴリの読み込みは未対応）
  - 順位の札（1〜3位。トップと IP ページは1〜5位）は絵の上の専用の行に出す（絵と重ならない）。NEW は札を下の増減の行に出す
  - **検索タグ**: GIPHY に入力するタグは IP ごとに共通にする運用（ユーザーが GIPHY 側で入力）。同じ値を `charip/charip.json` の各 IP の `giphyTags`（文字列の配列。`#` は付けない。あいつ: `aitsu`・`あいつ`、たいじろう: `taijiro`・`たいじろう`、ちびうぱ: `chibi-woopa`・`ちびうぱ`、ヨシダロボ: `y-robo`・`ヨシダロボ`）に書くと、IP 紹介ページの「GIPHYスタンプ」の欄（`data-ip-giphy-tags`。タグがあれば、スタンプが0件でも欄を出す）と `giphy/?ip=…` に「#タグ」が出る。タグのボタンを押すと「#タグ」をクリップボードにコピー（Threads などの投稿に貼る人向け）、横の「↗」で `https://giphy.com/search/タグ-stickers`（スタンプの検索結果）が開く。複数あれば「すべてコピー」（`Giphy.tags`）。運用でタグを変えたら書きかえる
  - `giphy/` の上に「チャンネルを探す」の欄（チャンネルの URL `https://giphy.com/channel/yoshida-studio` とユーザー検索 `@Yoshida-studio`。それぞれコピーボタン付き。値は `giphy/index.html` の `data-copy`。チャンネルの URL はユーザーに教えてもらったもの）
  - この作業環境からは GIPHY に接続できない（画像が出ない）。動作確認は Playwright の `route` で `media.giphy.com` を仮の画像に差し替えて行った（公開サイトでは実画像が出ることを、ユーザーが確認済み）
  - `.github/scripts/make_portfolio_ogp.js` に `ogp-giphy.jpg` を足してある（サムネイルなし）。「NEW」は日付が無いので付けていない
- `portfolio/famicom/` … 自作ファミコンゲーム（2026-11-05 作成。**まだトップのカード・ナビからはリンクしていない**。近いうちにトップに「自作ファミコンゲーム」のカードを足して `famicom/` へリンクする予定）
  - `famicom/index.html` … 一覧。**載せる作品は `famicom/famicom.json` に書いたものだけ**（`games.json` と同じ形。`id` `title` `description` `path`（このページからの相対パス `horihori/`）`image`（`../img/famicom/…jpg`。1200×630）`published`）
  - `famicom/horihori/index.html` … ホリホリ・ロボバスター（ファミコン版）の紹介ページ。ROM は `games/Horihori-Robo/famicom/rom/horihori.nes` を直接ダウンロード（`download` 属性。ROM を更新すればページはそのまま。版の日付 `2026年11月5日版` は手で直す）。画面写真は `img/famicom/horihori-*.png`（エミュレーターの 256×240 を 2 倍、`image-rendering: pixelated`）、OGP は `img/famicom/horihori.jpg`
- `portfolio/games/index.html` … ブラウザゲームの一覧。**載せるゲームは `portfolio/games/games.json` に書いたものだけ**（`games/` のフォルダを巡回しない。制作中のゲームは書かなければ載らない）。公開日の新しい順（同じ日は書いた順）
  - スマホ（iPhone / Android）で開いたときだけ「ホーム画面に追加」の案内を出す（`#a2hs`。機種は UA で見分ける。ホーム画面から開いているときと PC では出さない）。ウェブページからは追加の画面を出せない（iOS には仕組みがない。Android の `beforeinstallprompt` は、そのゲーム自身のページでしか使えない）ので、案内だけ
  - **ゲームを公開するとき**: `games.json` の `items` に1件足す。取り下げるときは消す。`games/` のフォルダの名前・中身は変えない
  - 1件の項目: `id`、`title`、`description`、`path`（ゲームのフォルダ。このページからの相対パスで `../../games/フォルダ名/`）、`image`（サムネイル。このページからの相対パスで `../img/games/…jpg`）、`orientation`（スマホで遊ぶ向き。`landscape`＝横向き、`portrait`＝縦向き。省略すると向きは表示しない）、`published`（公開日 `YYYY-MM-DD`）
  - サムネイルは `portfolio/img/games/` の JPEG。ゲームのタイトル画面を Playwright で撮り、ボタン・コピーライト・LINE ボタンは隠している（`.sp-btn,.tag,.rule,.menu,.copy,.tBtns,.tCopy` を `display:none`）
  - 横向きのゲームは 960×504（枠の比率とほぼ同じ）。縦向きのゲームは、縦画面のスクリーンショット（例: iPhone 13 の 390×844 を 2 倍）をそのまま JPEG にすればよい。枠に全体が収まり、左右は同じ絵をぼかして敷く（CSS の `.game-thumb .bg`）
- `portfolio/line/index.html` … LINEスタンプ・絵文字の一覧。`common/line-promo/sticker-catalog.json` を `fetch` して表示（カタログが更新されれば自動で反映）。スタンプ／絵文字のタブ、名前の絞り込み（全角半角・カタカナひらがなを区別しない。空白区切りで AND）。20件ずつのページ送り。各アイテムの右上にリンク（LINE STORE の URL）をコピーするボタン。状態は `?type=emoji&q=…&p=2` で URL に残る
  - 並びはカタログの順（新しい順）。`Object.keys` だと数字のキーが小さい順になってしまうので、JSON の文字列からキーの順を拾っている
- 各ページの `<head>` に OGP（SNS で URL を共有したときのカード）。画像は下の「リンク共有画像」。SNS は相対パスを読めないので、`og:url`・`og:image` は `https://yoshida-std.github.io/website/portfolio/…` の絶対URLで書く。ページを足したら OGP も足す
- リンク共有画像（OGP）: `portfolio/img/ogp.jpg`（トップ。ヘッダー画像）・`ogp-line.jpg`・`ogp-games.jpg`・`ogp-charip.jpg`・`ogp-famicom.jpg`・`ogp-3d.jpg`。すべて 1200×630 で、青い地・左にロボット・右に見出しとサムネイルの共通デザイン。キャラ紹介・ホリホリなどの個別ページは専用の画像（`img/charip/*.jpg` など）を使う。**一覧ページを足したら** `.github/scripts/make_portfolio_ogp.js` の `PAGES` に1つ足して作り直し、そのページの `og:image`・`twitter:image` に指定する（Playwright と npm の `@fontsource/noto-sans-jp` が要る。手順は JS 冒頭。先に `make_portfolio_icons.py` で `robot.png` を作っておく）
- ホーム画面・タブのアイコン: `portfolio/img/icons/`（`favicon.ico`・`icon-192.png`・`icon-512.png`・`icon-maskable-512.png`・`apple-touch-icon.png`・`robot.png`）。ヘッダー画像のロボットの白い線だけを抜き出して、無地の青（#134f7d）に置いたもの。作り直しは `python .github/scripts/make_portfolio_icons.py`（Pillow）。小さいサイズは線を太くしてある
- `portfolio/manifest.webmanifest`: 名前「ヨシダスタジオ ポートフォリオ」、短い名前「ヨシダスタジオ」（ホーム画面の名前）、`display: standalone`、`start_url`・`scope` は `portfolio/`、背景色 #134f7d（起動画面）・テーマ色 #fafaf7。ブラウザの外枠で開きたくなければ `display` を `browser` にする
- **全ページの `<head>`** に、`theme-color`（明るい #fafaf7 / 暗い #17181a）・`icon`（`favicon.ico` と `icon-192.png`）・`apple-touch-icon`・`manifest`・`apple-mobile-web-app-title`（「ヨシダスタジオ」）を入れる。パスは相対で、ページの深さに合わせて `../` の数を変える（`line/` なら `../img/icons/…`、`charip/taijiro/` なら `../../img/icons/…`）。**ページを足したら OGP と一緒に入れる**。ゲーム（`games/`）は別に自前の manifest とアイコンを持つ
- 「NEW」の目印: 公開日から14日以内のものに付ける（見る人が前に来たかどうかは関係なし）。共通部品は `portfolio/new.js`（`YS.isNew(日付)`・`YS.newBadge()`。日付だけのものは日本時間の0時として扱う。`YS.isNew(日付, 日数)` で期間を変えられる。**note は毎日投稿するので2日以内**（トップの `NEW_DAYS`。14日だと表示中の3件が全部 NEW になる）。サムネイルの枠は `position: relative` にして左上に重ねる。見出しの横は `.inline`）。付けているのは、トップの note 記事・YouTube ショートのサムネイルと「ブラウザゲーム」「キャラクターIP」「3Dモデル」のカード（その一覧に新しいものがあるとき）、ゲーム・キャラクターIP・3Dモデル・ファミコンの一覧のサムネイル。LINEスタンプは、カタログに日付がないので付けていない。一覧を足すときは、日付の項目（`published` など）を見て `YS.isNew` で付ける。ホーム画面のアイコンの数字のバッジ（Badging API）は、サイトを閉じている間に出すにはプッシュ通知のサーバーが要るので、静的なホスティングでは作れない
- SEO: 全ページの `<head>` に、`<link rel="canonical">`（`og:url` と同じ URL。末尾は `/`）・`<meta name="robots" content="index, follow, max-image-preview:large">`・構造化データ（JSON-LD。トップは `Organization`＋`WebSite`、ほかは `BreadcrumbList`＝トップ > 一覧 > そのページ）を入れる。`title` と `description` はページごとに別の文にする（`description` は70〜120字を目安に。一覧の文は、中身が増えても合うように一般的に書く）。トップの `<h1>` はヘッダー画像で、`alt` が見出しの文
  - トップの一番下に「ヨシダスタジオについて」（JS なしで読める静的な説明文と、一覧・note・YouTube・LINE STORE へのリンク）。検索に伝わる文章がトップに少なかったため。サイト名（JSON-LD の `WebSite` の `name`）は「ヨシダスタジオ」、別名に `YOSHIDA STUDIO`。公開する内容が増えたら、この文とリンクも合わせる
  - **ページを足したら**: ① `<head>` に OGP・アイコン・上の SEO 一式を入れる ② `python .github/scripts/make_portfolio_sitemap.py` で `portfolio/sitemap.xml` を作り直す（`index.html` を全部拾う。まだトップ・ナビからリンクしていない公開前のページは、スクリプトの `NOT_YET` に書いてサイトマップから外してある。今は `famicom/`。**`famicom/` を公開してトップ・ナビにリンクするときは、`NOT_YET` から外して作り直す**）
  - Google Search Console の所有権の確認は、**URL プレフィックスのプロパティ**（`https://yoshida-std.github.io/website/portfolio/`）で、確認ファイル `portfolio/googlec8fd03fd45ae05b0.html` を置いて済ませた（中身は `google-site-verification: googlec8fd03fd45ae05b0.html` の1行。**消すと確認が外れるので消さない**。サイトマップにも入れない）。「ドメイン」のプロパティは、DNS の TXT が要るが `github.io` の DNS は触れないので使えない
  - サイトマップ（`https://yoshida-std.github.io/website/portfolio/sitemap.xml`）は、Google Search Console に「URL プレフィックス」で `https://yoshida-std.github.io/website/portfolio/` を登録して、サイトマップとして1回送る。robots.txt はドメインの一番上（`yoshida-std.github.io` のユーザーサイト）にしか効かないので、このリポジトリには置かない
- コピーライトは「©YoshidaStudio」のみ（PANICPUMPKIN は入れない）
- `portfolio/style.css` … 共通スタイル（PC・スマホ両対応、ダークモード対応）。HTML からは `style.css?v=番号` で読む。**CSS を変えたら全ページの番号を1つ上げる**（上げないと、ブラウザに残った古い CSS で表示が崩れる）
- ゲームではないので Artifact での確認は不要。動作確認はゲームと同じく `http.server` で配信して Playwright で見る（この環境からは LINE の画像サーバーに接続できないので、画像は表示されない）

## 作品ごとのメモ

各作品の仕様・ファイル構成・既知のバグなどは、その作品のフォルダの `CLAUDE.md` に書く（そのフォルダで作業するときに読み込まれる）。

- `games/Mogurush/CLAUDE.md` … モグラッシュ！
- `games/judge2/CLAUDE.md` … 天使と悪魔のジャッジ2
- `games/Horihori-Robo/CLAUDE.md` … ホリホリ・ロボバスター（縦スクロールの穴ほりアクション。ポートフォリオに公開済み）
- `games/Susume-Yusha/CLAUDE.md` … すすめ！ゆうしゃ
- `games/Knife-Master/CLAUDE.md` … ナイフマスター（某有名なカンフーゲームのナイフ使いが主人公の横画面アクション。ポートフォリオに公開済み）
- `games/Chibiupa-Tank/CLAUDE.md` … ちびうぱのエサキャッチ！（水槽を泳ぐちびうぱでエサをキャッチする横画面ゲーム。全10ステージと「とことん」、ランキング、ポンプ・うんち・スポイト・ヌマエビ。ポートフォリオに公開済み）
- `games/Aitsu-Walk/CLAUDE.md` … あいつが走る！（地面の角度に合わせてかたむけないと進めない、横スクロールの距離競争ゲーム。ポートフォリオに公開済み）
- `games/Emoji-Memory/CLAUDE.md` … 絵文字あわせ（LINE絵文字の神経衰弱。縦画面、1〜8人・CPU、カスタムセット、アップデートボタン、BGM。ポートフォリオに公開済み）
- `games/Taijiro-Bingo/CLAUDE.md` … たいじろうのビンゴマシーン（1〜75の抽選機。WebGLの演出、読み上げ、全画面、自動保存。ポートフォリオに公開済み）
- `games/Pittari-Stop/CLAUDE.md` … ピッタリストップ！（ピッタリをねらう3つのゲーム。3・5・10秒の「タイマー」、動く線をまん中で止める「まんなか」、下書きを指でなぞる「なぞり」。1〜2人。ポートフォリオには未掲載）
