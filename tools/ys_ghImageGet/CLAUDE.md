# ys_ghImageGet（GitHub 画像ダウンローダー）

GitHub のプライベートリポジトリにアクセストークンで接続し、画像（png/jpg/gif/webp/svg/bmp/avif/ico）を一覧・プレビューして、1枚ずつ、または選んだ分を ZIP で保存するツール。`index.html` 1枚、外部ライブラリなし。

- 認証: Fine-grained PAT（対象リポジトリの Contents: Read-only 推奨）。`api.github.com` にだけ送る。「保存する」にチェックしたときだけ localStorage（キー `ys_ghImageGet`）に平文で残す
- 一覧: `git/trees/{branch}?recursive=1`（`truncated` のときは警告。フォルダ指定で絞る）。画像本体は `git/blobs/{sha}` を `Accept: application/vnd.github.raw+json` で取得（最大100MB）。サムネイルは画面に入ったものだけ4並列で読む
- フォルダ: 「ベースフォルダ」（空なら全体）以下の画像を読み、絞り込みはベース＋サブフォルダ（選んだフォルダ以下すべて）。画面一番上の「🔄 アップデート」はページの再読み込み（ツール自体を最新にする。読み込み済みの一覧は消える）。操作バーの「一覧を更新」は選択・絞り込みを保ったままリポジトリから読み直す
- 並べ替え: 名前（数字は自然順）／日時 × 昇順・降順。日時はファイルごとの最終コミット日時で、git の一覧には無いので `commits?path=` を表示中の分だけ4並列で取る（300件超は確認。一度取ったら覚える。アップデートで捨てる）
- 状態の復元: iPhone はダウンロードなどから戻ると再読み込みされるので、一覧・フォルダ・絞り込み・並べ替え・選択・スクロール位置を localStorage（`ys_ghImageGet_state`。トークンは含めない）に保存して、開き直したら復元する。トークンは「保存する」なら localStorage、そうでなければ sessionStorage（`ys_ghImageGet_token`。タブを閉じるまで）
- ZIP は選んだ画像をフォルダなし（ファイル名だけ。同名は name_2.png と連番）で入れ、ファイル名は `リポジトリ名-images-YYYYMMDD-HHMMSS.zip`。自前の無圧縮ZIP（UTF-8ファイル名、Zip64なし＝合計4GB未満）。メモリに載せるので大量だと端末によっては失敗する
- 動作確認: この環境から api.github.com は使えるが、プライベートリポジトリのトークンは無い。Playwright の `route` で API を差し替えて確認する
- Artifact は外部への通信（api.github.com）が通らない可能性がある。実際の接続確認は公開ページ `https://yoshida-std.github.io/website/tools/ys_ghImageGet/` で行う
- 確認用 Artifact の URL: https://claude.ai/artifact/GcYucYzNW3dMY4nE7S1jST （slug `7e6fc67a-cad2-4272-b782-20e16b7158bc`。更新は同じ slug で公開する。Artifact 上では api.github.com への通信とダウンロードが塞がれるので、見た目と操作の確認だけ）
