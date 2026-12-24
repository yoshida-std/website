#!/usr/bin/env python3
"""
ヨシダロボのペーパークラフトの配布用 zip を作る。

使い方（リポジトリのルートで）:  python .github/scripts/make_papercraft_zip.py

出力: portfolio/charip/yoshidarobo/papercraft/yoshidarobo-papercraft.zip
- 日時を固定してあるので、中身が同じなら、毎回同じ zip になる
- PDF・動画・画像・README.txt を直したら、これを実行して zip を作りなおす
"""
import os
import zipfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
D = os.path.join(ROOT, "portfolio/charip/yoshidarobo/papercraft")
OUT = os.path.join(D, "yoshidarobo-papercraft.zip")
FILES = ["README.txt", "yoshidarobo-papercraft.pdf", "how-to.mp4", "how-to-short.mp4", "finished.jpg"]

with zipfile.ZipFile(OUT, "w") as z:
    for name in FILES:
        info = zipfile.ZipInfo(f"yoshidarobo-papercraft/{name}", date_time=(2026, 12, 24, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        with open(os.path.join(D, name), "rb") as f:
            data = f.read()
        if name.endswith(".txt"):  # Windows のメモ帳でも文字化け・改行くずれしないように
            data = b"\xef\xbb\xbf" + data.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
        z.writestr(info, data, compresslevel=9)
print(f"{os.path.relpath(OUT, ROOT)}  {os.path.getsize(OUT) / 1e6:.1f} MB")
