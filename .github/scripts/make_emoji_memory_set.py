#!/usr/bin/env python3
"""LINE絵文字（APNG / GIF / 静止画）を、絵文字あわせ用の「セット」に変換する。

使い方:
  python3 -I .github/scripts/make_emoji_memory_set.py --src <絵文字の画像が入ったフォルダ> --id chibiupa --name "【めちゃ動く】ちびうぱ vol.2 冬と日常"--url https://line.me/S/emoji/?id=… （--name・--url は実際に販売している商品名と販売ページ）

出力（games/Emoji-Memory/sets/<id>/）:
  001.webp ...  1つの絵文字の全コマを格子に並べたスプライトシート
  thumbs.webp   全絵文字の1コマ目を並べた一覧（セット選択・プレイヤーのアイコン用）
  set.json      各絵文字のコマ数・コマごとの時間（ms）・格子の列数
さらに games/Emoji-Memory/sets/sets.json に、このセットを足す（同じ id があれば置き換える）。
Pillow が要る。画像はファイル名の順に並べる。
"""
import argparse, json, math, os, sys
from PIL import Image

MAX_FRAMES = 20      # LINE のアニメ絵文字の上限
MIN_DELAY = 20       # ms。ブラウザの GIF と同じく、極端に短いものは伸ばす
THUMB = 96
THUMB_COLS = 8


def frames_of(path):
    im = Image.open(path)
    n = getattr(im, "n_frames", 1)
    out = []
    for i in range(min(n, MAX_FRAMES)):
        im.seek(i)
        d = im.info.get("duration", 100) or 100
        out.append((im.convert("RGBA").copy(), max(MIN_DELAY, int(d))))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--id", required=True)
    ap.add_argument("--name", required=True)
    ap.add_argument("--url", default="", help="LINE STORE の販売ページ（セット選択の小さいボタンのリンク先）")
    ap.add_argument("--size", type=int, default=160, help="1コマの一辺(px)")
    ap.add_argument("--quality", type=int, default=82)
    ap.add_argument("--out", default=os.path.join(os.path.dirname(__file__), "..", "..", "games", "Emoji-Memory", "sets"))
    a = ap.parse_args()

    files = sorted(f for f in os.listdir(a.src) if f.lower().endswith((".png", ".gif", ".webp")))
    if not files:
        sys.exit("画像がありません")
    out_dir = os.path.join(a.out, a.id)
    os.makedirs(out_dir, exist_ok=True)
    S = a.size
    emojis = []
    thumbs = []
    for k, f in enumerate(files, 1):
        fr = frames_of(os.path.join(a.src, f))
        n = len(fr)
        cols = math.ceil(math.sqrt(n))
        rows = math.ceil(n / cols)
        sheet = Image.new("RGBA", (cols * S, rows * S), (0, 0, 0, 0))
        for i, (im, _) in enumerate(fr):
            sheet.paste(im.resize((S, S), Image.LANCZOS), ((i % cols) * S, (i // cols) * S))
        name = "%03d.webp" % k
        sheet.save(os.path.join(out_dir, name), "WEBP", quality=a.quality, method=6)
        emojis.append({"f": name, "n": n, "cols": cols, "rows": rows, "d": [d for _, d in fr]})
        thumbs.append(fr[0][0].resize((THUMB, THUMB), Image.LANCZOS))
    trows = math.ceil(len(thumbs) / THUMB_COLS)
    tsheet = Image.new("RGBA", (THUMB_COLS * THUMB, trows * THUMB), (0, 0, 0, 0))
    for i, t in enumerate(thumbs):
        tsheet.paste(t, ((i % THUMB_COLS) * THUMB, (i // THUMB_COLS) * THUMB))
    tsheet.save(os.path.join(out_dir, "thumbs.webp"), "WEBP", quality=85, method=6)
    meta = {"id": a.id, "name": a.name, "size": S, "thumb": THUMB, "thumbCols": THUMB_COLS, "emojis": emojis}
    with open(os.path.join(out_dir, "set.json"), "w", encoding="utf-8") as fp:
        json.dump(meta, fp, ensure_ascii=False, separators=(",", ":"))

    idx_path = os.path.join(a.out, "sets.json")
    idx = {"sets": []}
    if os.path.exists(idx_path):
        idx = json.load(open(idx_path, encoding="utf-8"))
    idx["sets"] = [s for s in idx["sets"] if s["id"] != a.id]
    entry = {"id": a.id, "name": a.name, "count": len(files), "thumbCols": THUMB_COLS}
    if a.url:
        entry["url"] = a.url
    idx["sets"].append(entry)
    with open(idx_path, "w", encoding="utf-8") as fp:
        json.dump(idx, fp, ensure_ascii=False, indent=1)
    tot = sum(os.path.getsize(os.path.join(out_dir, x)) for x in os.listdir(out_dir))
    print("%s: %d個、%.1f KB" % (a.id, len(files), tot / 1024))


if __name__ == "__main__":
    main()
