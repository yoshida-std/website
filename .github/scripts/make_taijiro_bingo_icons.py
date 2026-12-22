"""たいじろうのビンゴマシーンのアイコンを作る（Pillow）。
使い方: python3 -I .github/scripts/make_taijiro_bingo_icons.py"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
D = Path(__file__).resolve().parents[2] / 'games/Taijiro-Bingo'
N = 1024
im = Image.new('RGBA', (N, N), (13, 21, 72, 255))
glow = Image.new('RGBA', (N, N), (0, 0, 0, 0))
ImageDraw.Draw(glow).ellipse((60, 60, 964, 964), fill=(255, 200, 80, 170))
im.alpha_composite(glow.filter(ImageFilter.GaussianBlur(60)))
d = ImageDraw.Draw(im)
for i in range(90):  # 金のふち（外側ほど暗い）
    t = i / 89
    d.ellipse((100 + i, 100 + i, 924 - i, 924 - i), fill=(int(150 + 105 * t), int(90 + 125 * t), int(15 + 90 * t), 255))
d.ellipse((190, 190, 834, 834), fill=(255, 252, 243, 255))
f = Image.open(D / 'img/tj-024.webp').convert('RGBA').crop((0, 0, 160, 160))
f = f.crop(f.getbbox())
k = 640 / max(f.size)
f = f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS)
im.alpha_composite(f, ((N - f.width) // 2, (N - f.height) // 2))
for name, s in (('icon-192.png', 192), ('apple-touch-icon.png', 180)):
    im.convert('RGB').resize((s, s), Image.LANCZOS).save(D / name, optimize=True)
