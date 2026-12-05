#!/usr/bin/env python3
"""
3Dモデルの配布用 zip を作る（あいつ・あいつモブ）。

使い方（リポジトリのルートで）:  python .github/scripts/make_3d_zip.py

出力: portfolio/charip/aitsu/3d/aitsu-3d.zip
      portfolio/charip/aitsu/3d/aitsu-mob/aitsu-mob-3d.zip
- 中身は、各フォルダの glb・README.txt・prompt.txt・LICENSE.txt・目の絵・aitsu-face.js・GLTFLoader.js
- 日時を固定してあるので、中身が同じなら、毎回同じ zip になる（git の差分が出ない）
- **glb・README・指示文・LICENSE・aitsu-face.js を直したら、これを実行して zip を作りなおす**
"""
import os
import zipfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
D = os.path.join(ROOT, "portfolio/charip/aitsu/3d")
M = os.path.join(D, "aitsu-mob")

# (zip の出力先, zip の中のフォルダ名, [(zip の中の名前, 元のファイル)])
JOBS = [
    (
        os.path.join(D, "aitsu-3d.zip"),
        "aitsu-3d",
        [
            ("README.txt", os.path.join(D, "README.txt")),
            ("LICENSE.txt", os.path.join(D, "LICENSE.txt")),
            ("aitsu.glb", os.path.join(D, "aitsu.glb")),
            ("aitsu-face.js", os.path.join(D, "aitsu-face.js")),
            ("GLTFLoader.js", os.path.join(D, "lib/GLTFLoader.js")),
            ("eye-normal.png", os.path.join(D, "eye-normal.png")),
            ("eye-hurt-left.png", os.path.join(D, "eye-hurt-left.png")),
            ("eye-hurt-right.png", os.path.join(D, "eye-hurt-right.png")),
            ("prompt.txt", os.path.join(D, "prompt.txt")),
        ],
    ),
    (
        os.path.join(M, "aitsu-mob-3d.zip"),
        "aitsu-mob-3d",
        [
            ("README.txt", os.path.join(M, "README.txt")),
            ("LICENSE.txt", os.path.join(D, "LICENSE.txt")),
            ("aitsu-mob.glb", os.path.join(M, "aitsu-mob.glb")),
            ("aitsu-face.js", os.path.join(D, "aitsu-face.js")),
            ("GLTFLoader.js", os.path.join(D, "lib/GLTFLoader.js")),
            ("prompt.txt", os.path.join(M, "prompt.txt")),
        ],
    ),
]

for out, folder, files in JOBS:
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, src in files:
            info = zipfile.ZipInfo(f"{folder}/{name}", date_time=(2026, 12, 5, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            with open(src, "rb") as f:
                z.writestr(info, f.read(), compresslevel=9)
    print(f"{os.path.relpath(out, ROOT)}  {os.path.getsize(out) // 1024} KB  ({len(files)} files)")
