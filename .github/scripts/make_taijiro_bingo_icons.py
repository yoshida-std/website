"""たいじろうのビンゴマシーンのアイコン一式を作る（Pillow と numpy）。
使い方: python3 -I .github/scripts/make_taijiro_bingo_icons.py [サムネイル用の大きなたいじろうの保存先.png]
160px の元絵を、色ごとに輪郭を作り直してくっきり拡大する。"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

D = Path(__file__).resolve().parents[2] / 'games/Taijiro-Bingo'
N = 1024


def big(sheet, frame, size=1280):
    """1コマを取り出して拡大する。「ぬりの色」と「線の濃さ」に分け、線はなめらかに広げてから2値にする"""
    im = Image.open(D / f'img/tj-{sheet}.webp').convert('RGBA')
    c = im.width // 160
    x, y = frame % c * 160, frame // c * 160
    a = np.asarray(im.crop((x, y, x + 160, y + 160))).astype(np.float32)
    r, b, al = a[..., 0], a[..., 2], a[..., 3]
    luma = a[..., :3] @ np.array([.299, .587, .114], np.float32)
    pal = np.array([[198, 187, 224], [247, 247, 222], [214, 122, 24]], np.float32)  # むらさき・クリーム・オレンジ
    label = np.where(r - b > 75, 2, np.where(b > r + 6, 0, 1))
    known = (al > 200) & (luma > 95)
    ky, kx = np.nonzero(known)
    uy, ux = np.nonzero(~known)
    for i in range(0, len(uy), 1000):  # 線の下は、いちばん近いぬりの色
        d = (uy[i:i + 1000, None] - ky) ** 2 + (ux[i:i + 1000, None] - kx) ** 2
        j = d.argmin(1)
        label[uy[i:i + 1000], ux[i:i + 1000]] = label[ky[j], kx[j]]
    fl = pal[label] @ np.array([.299, .587, .114], np.float32)
    ink = np.clip(1 - luma / fl, 0, 1)
    ink[al < 40] = 1
    up = size * 2

    def smooth(v, blur=.5):
        m = Image.fromarray((v * 255).astype(np.uint8)).resize((up, up), Image.BICUBIC)
        return np.asarray(m.filter(ImageFilter.GaussianBlur(up / 160 * blur))).astype(np.float32) / 255

    fills = np.argmax(np.stack([smooth(label == k) for k in range(3)]), 0)
    rgb = pal[fills]
    rgb[smooth(ink) > .5] = 0
    solid = smooth(al / 255) > .5
    rgb[~solid] = 0  # 透明の部分も黒（縮めるときに白いふちが出ないように）
    out = np.dstack([rgb.astype(np.uint8), (solid * 255).astype(np.uint8)])
    return Image.fromarray(out, 'RGBA').resize((size, size), Image.LANCZOS)


def glow(size, draw, blur, color):
    m = Image.new('L', (size, size), 0)
    draw(ImageDraw.Draw(m))
    g = Image.new('RGBA', (size, size), color + (0,))
    g.putalpha(m.filter(ImageFilter.GaussianBlur(blur)))
    return g


def backdrop():
    y, x = np.mgrid[0:N, 0:N] / N - .5
    t = np.clip(np.hypot(x, y) / .7, 0, 1)[..., None]
    c = np.array([92, 44, 178]) * (1 - t) + np.array([10, 12, 44]) * t
    return Image.fromarray(c.astype(np.uint8), 'RGB').convert('RGBA')


def emblem():
    """金のボール（ロゴと同じ電球つき）と、たいじろうの上半身"""
    c = N // 2
    im = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    el = lambda r, **k: (lambda d: d.ellipse((c - r, c - r, c + r, c + r), **k))
    im.alpha_composite(glow(N, el(478, fill=255), 26, (232, 84, 255)))
    d = ImageDraw.Draw(im)
    d.ellipse((c - 474, c - 474, c + 474, c + 474), fill=(255, 190, 255, 255))
    d.ellipse((c - 462, c - 462, c + 462, c + 462), fill=(120, 52, 8, 255))
    for i in range(52):  # 金の輪（中央ほど明るい）
        t = math.sin(math.pi * i / 51)
        d.ellipse((c - 454 + i * 2, c - 454 + i * 2, c + 454 - i * 2, c + 454 - i * 2), fill=(int(196 + 59 * t), int(112 + 82 * t), int(14 + 50 * t), 255))
    d.ellipse((c - 350, c - 350, c + 350, c + 350), fill=(150, 76, 10, 255))
    d.ellipse((c - 340, c - 340, c + 340, c + 340), fill=(255, 252, 243, 255))
    pts = [(c + 402 * math.cos(math.radians(a)), c + 402 * math.sin(math.radians(a))) for a in range(0, 360, 18)]
    im.alpha_composite(glow(N, lambda q: [q.ellipse((x - 27, y - 27, x + 27, y + 27), fill=255) for x, y in pts], 9, (255, 244, 150)))
    d = ImageDraw.Draw(im)
    for x, y in pts:
        d.ellipse((x - 19, y - 19, x + 19, y + 19), fill=(255, 253, 214, 255))
    # たいじろう: 下だけボールの丸で切り、耳は輪の前に出す
    t = big('010', 0)
    t = t.crop(t.getbbox())
    k = 700 / t.width
    t = t.resize((700, round(t.height * k)), Image.LANCZOS)
    layer = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    layer.paste(t, (c - 350, 118))
    clip = Image.new('L', (N, N), 0)
    q = ImageDraw.Draw(clip)
    q.rectangle((0, 0, N, c + 40), fill=255)
    q.ellipse((c - 340, c - 340, c + 340, c + 340), fill=255)
    layer.putalpha(ImageChops.multiply(layer.getchannel('A'), clip))
    white = Image.new('RGBA', (N, N), (255, 255, 255, 0))  # 黒い線が輪にうもれないよう、白いふち
    white.putalpha(layer.getchannel('A').filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(1.5)))
    im.alpha_composite(white)
    im.alpha_composite(layer)
    return im


def compose(scale):
    im = backdrop()
    e = emblem()
    s = round(N * scale)
    im.alpha_composite(e.resize((s, s), Image.LANCZOS), ((N - s) // 2, (N - s) // 2))
    return im.convert('RGB')


full, safe = compose(1), compose(.8)
for name, src, s in (('icon-512.png', full, 512), ('icon-192.png', full, 192), ('apple-touch-icon.png', full, 180),
                     ('icon-maskable-512.png', safe, 512)):
    src.resize((s, s), Image.LANCZOS).save(D / name, optimize=True)
# 小さいタブ用は、顔だけを大きく
f = big('010', 0)
f = f.crop(f.getbbox())
f = f.crop((0, 0, f.width, round(f.width * .86)))
tab = Image.new('RGBA', (N, N), (0, 0, 0, 0))
ImageDraw.Draw(tab).rounded_rectangle((0, 0, N - 1, N - 1), 220, fill=(255, 196, 60, 255))
f = f.resize((960, round(f.height * 960 / f.width)), Image.LANCZOS)
tab.alpha_composite(f, (32, (N - f.height) // 2))
tab.resize((32, 32), Image.LANCZOS).save(D / 'favicon-32.png', optimize=True)
tab.save(D / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
if len(sys.argv) > 1:
    big('024', 2).save(sys.argv[1])
