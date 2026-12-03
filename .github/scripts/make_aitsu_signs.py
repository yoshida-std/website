#!/usr/bin/env python3
"""「あいつが走る！」の看板の絵を、zip ごと入れ替える。

使い方:  python .github/scripts/make_aitsu_signs.py 絵.zip

zip の中の APNG（動かない PNG・GIF でもよい）を、名前の順に読み、
games/Aitsu-Walk/sign/ に作り直す（前の絵は消える）。
  - sign/00.png, 01.png, … : 1コマずつ横6列に並べたシート（180×180のコマ。128色）
  - sign/signs.json        : 絵ごとの各コマの長さ（ms）。ゲームはこれを読む
絵の数はいくつでもよい（ゲームが signs.json の数を読む）。
"""
import glob, io, json, os, sys, zipfile
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'games', 'Aitsu-Walk', 'sign')
COLS, W = 6, 180
EXT = ('.png', '.apng', '.gif')

def main(zpath):
    z = zipfile.ZipFile(zpath)
    names = sorted(n for n in z.namelist()
                   if n.lower().endswith(EXT) and not n.startswith('__MACOSX') and not os.path.basename(n).startswith('.'))
    if not names:
        sys.exit('zip の中に、PNG / APNG / GIF がありません')
    os.makedirs(OUT, exist_ok=True)
    for f in glob.glob(os.path.join(OUT, '*')):
        os.remove(f)
    defs, total = [], 0
    for k, n in enumerate(names):
        im = Image.open(io.BytesIO(z.read(n)))
        cnt = getattr(im, 'n_frames', 1)
        rows = (cnt + COLS - 1) // COLS
        sheet = Image.new('RGBA', (COLS * W, rows * W), (0, 0, 0, 0))
        d = []
        for i in range(cnt):
            im.seek(i)
            fr = im.convert('RGBA')
            if fr.size != (W, W):  # 180×180 におさまるように、縦横比はそのまま
                fr.thumbnail((W, W), Image.LANCZOS)
                box = Image.new('RGBA', (W, W), (0, 0, 0, 0))
                box.paste(fr, ((W - fr.width) // 2, (W - fr.height) // 2))
                fr = box
            sheet.paste(fr, ((i % COLS) * W, (i // COLS) * W))
            d.append(int(im.info.get('duration') or 100))
        q = sheet.quantize(colors=128, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
        p = os.path.join(OUT, '%02d.png' % k)
        q.save(p, optimize=True)
        total += os.path.getsize(p)
        defs.append(d)
    with open(os.path.join(OUT, 'signs.json'), 'w') as f:
        json.dump(defs, f, separators=(',', ':'))
    print('%d 種、合計 %.1f MB' % (len(defs), total / 1e6))

if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
