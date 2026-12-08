#!/usr/bin/env python3
"""絵文字あわせ（games/Emoji-Memory/）のアイコンを作る。

使い方（リポジトリのルートで）:  python3 -I .github/scripts/make_emoji_memory_icons.py

作るもの（games/Emoji-Memory/ に置く。Pillow が要る）:
  icon-512.png / icon-192.png / apple-touch-icon.png（180） / favicon-32.png
絵: パステルのグラデーションの上に、おなじ絵文字のカード2枚（左右に少し傾ける）とハート・きらきら。
絵文字は sets/chibiupa/ の1コマ目（EMOJI の番号）を使う。
"""
import math
import os
import random
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "games", "Emoji-Memory")
EMOJI = 24           # sets/chibiupa/ の何番目の絵文字か（1始まり）。ハートの耳のごきげんな子
SS = 2               # 2倍で描いてから縮小
N = 1024 * SS


def emoji_frame():
    sheet = Image.open(os.path.join(ROOT, "sets", "chibiupa", "%03d.webp" % EMOJI)).convert("RGBA")
    return sheet.crop((0, 0, 160, 160))   # 1コマ目


def gradient(w, h, top, bot):
    g = Image.new("RGB", (1, h))
    for y in range(h):
        t = y / (h - 1)
        g.putpixel((0, y), tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3)))
    return g.resize((w, h))


def rounded(size, r, fill, outline=None, width=0):
    im = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), r, fill=fill, outline=outline, width=width)
    return im


def star(d, cx, cy, r, fill):
    pts = []
    for i in range(8):
        a = math.pi / 4 * i - math.pi / 2
        rr = r if i % 2 == 0 else r * 0.28
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    d.polygon(pts, fill=fill)


def heart(size, fill, hi=(255, 255, 255, 190)):
    s = size
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse((s * .06, s * .10, s * .56, s * .60), fill=fill)
    d.ellipse((s * .44, s * .10, s * .94, s * .60), fill=fill)
    d.polygon([(s * .07, s * .42), (s * .93, s * .42), (s * .5, s * .93)], fill=fill)
    d.ellipse((s * .16, s * .20, s * .30, s * .34), fill=hi)   # つや
    return im


def card(face):
    w, h = int(430 * SS), int(560 * SS)
    c = rounded((w, h), 78 * SS, (255, 253, 247, 255), (244, 170, 192, 255), 14 * SS)
    d = ImageDraw.Draw(c)
    d.rounded_rectangle((26 * SS, 26 * SS, w - 26 * SS, h - 26 * SS), 58 * SS, outline=(255, 214, 226, 255), width=6 * SS)
    e = face.resize((int(350 * SS), int(350 * SS)), Image.LANCZOS)
    c.alpha_composite(e, ((w - e.width) // 2, (h - e.height) // 2 + 6 * SS))
    return c


def put(base, im, cx, cy, angle, shadow=True):
    r = im.rotate(angle, resample=Image.BICUBIC, expand=True)
    if shadow:
        sh = Image.new("RGBA", r.size, (0, 0, 0, 0))
        sh.putalpha(r.getchannel("A").point(lambda v: int(v * .32)))
        sh = Image.composite(Image.new("RGBA", r.size, (190, 80, 120, 255)), sh, r.getchannel("A")).filter(ImageFilter.GaussianBlur(14 * SS))
        sh.putalpha(r.getchannel("A").point(lambda v: int(v * .30)).filter(ImageFilter.GaussianBlur(14 * SS)))
        base.alpha_composite(sh, (int(cx - r.width / 2 + 6 * SS), int(cy - r.height / 2 + 16 * SS)))
    base.alpha_composite(r, (int(cx - r.width / 2), int(cy - r.height / 2)))


def build():
    base = gradient(N, N, (255, 244, 226), (255, 196, 216)).convert("RGBA")
    d = ImageDraw.Draw(base)
    # ぼんやりした雲
    cl = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cl)
    for x, y, r in [(120, 980, 200), (330, 1040, 170), (800, 1000, 210), (990, 940, 140)]:
        cd.ellipse(((x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS), fill=(255, 255, 255, 150))
    base.alpha_composite(cl.filter(ImageFilter.GaussianBlur(26 * SS)))
    face = emoji_frame()
    c = card(face)
    put(base, c, 292 * SS, 590 * SS, -8)
    put(base, c, 732 * SS, 560 * SS, 8)
    # ハート（2枚の間の上）とキラキラ
    hh = heart(200 * SS, (255, 98, 140, 255))
    put(base, hh, 512 * SS, 190 * SS, 0, shadow=False)
    random.seed(3)
    d = ImageDraw.Draw(base)
    for x, y, r, col in [(150, 200, 70, (255, 200, 70, 255)), (880, 210, 56, (190, 160, 245, 255)), (90, 760, 44, (170, 225, 205, 255)),
                         (940, 800, 62, (255, 200, 70, 255)), (512, 930, 40, (255, 255, 255, 255)), (260, 300, 30, (255, 255, 255, 255))]:
        star(d, x * SS, y * SS, r * SS, col)
    return base.convert("RGB")


def main():
    big = build().resize((1024, 1024), Image.LANCZOS)
    big512 = big.resize((512, 512), Image.LANCZOS)
    big512.save(os.path.join(ROOT, "icon-512.png"), optimize=True)
    for name, size in (("icon-192.png", 192), ("apple-touch-icon.png", 180), ("favicon-32.png", 32)):
        big512.resize((size, size), Image.LANCZOS).save(os.path.join(ROOT, name), optimize=True)
    print("done")


if __name__ == "__main__":
    main()
