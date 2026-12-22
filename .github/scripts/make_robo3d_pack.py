"""ヨシダロボの3Dモデル（.glb）を、公開ページのビューア専用の軽い形式（robo.bin）に詰める。

使い方（リポジトリのルートで）: python .github/scripts/make_robo3d_pack.py yoshida-robo.glbのパス

出力: portfolio/charip/yoshidarobo/3d/robo.bin（読むのは同じフォルダの viewer.js）
要るもの: numpy

- 元の .glb（約5.8MB）と作り方（build.py など）は、「見るだけ」の公開なのでリポジトリに置かない。
- 形式: 全体が gzip。中は [JSONの長さ u32][JSON][データ]。JSON は glTF の JSON から使う所だけを抜いたもの。
  accessors は {o: データの位置, n: 個数, k: 成分の数, e: 詰め方, lo, st}
    e="q" … 成分ごとに 値 = lo + st * u16。1つ前との差（u16で一周）を、成分ごとに下位バイト列・上位バイト列で並べる
    e="i" … 整数（三角形の番号）。1つ前との差をジグザグにして、4本のバイト列で並べる
"""
import gzip
import json
import struct
import sys
from pathlib import Path

import numpy as np

OUT = Path(__file__).resolve().parents[2] / "portfolio/charip/yoshidarobo/3d/robo.bin"


def main():
    b = Path(sys.argv[1]).read_bytes()
    n = struct.unpack("<I", b[12:16])[0]
    g = json.loads(b[20:20 + n])
    base = 28 + n
    data = bytearray()

    def push(x):
        o = len(data)
        data.extend(x)
        return o

    index_ids = {p["indices"] for m in g["meshes"] for p in m["primitives"]}
    accs = []
    for i, a in enumerate(g["accessors"]):
        k = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]
        dt = {5126: "<f4", 5123: "<u2", 5125: "<u4"}[a["componentType"]]
        v = np.frombuffer(b, dt, a["count"] * k, base + g["bufferViews"][a["bufferView"]]["byteOffset"]).reshape(-1, k)
        if i in index_ids:
            d = np.diff(v[:, 0].astype("i8"), prepend=0)
            z = np.where(d < 0, -2 * d - 1, 2 * d).astype("<u4")
            accs.append(dict(o=push(z.view("u1").reshape(-1, 4).T.tobytes()), n=len(v), k=1, e="i"))
            continue
        v = v.astype("f8")
        lo = v.min(0)
        st = (v.max(0) - lo) / 65535
        q = np.round((v - lo) / np.where(st > 0, st, 1)).astype("i8")
        d = (np.diff(q, axis=0, prepend=np.zeros((1, k), "i8")) & 0xFFFF).astype("<u2")
        raw = b"".join(d[:, c].copy().view("u1").reshape(-1, 2).T.tobytes() for c in range(k))
        accs.append(dict(o=push(raw), n=len(v), k=k, e="q", lo=lo.tolist(), st=st.tolist()))

    images = []
    for im in g["images"]:
        bv = g["bufferViews"][im["bufferView"]]
        s = base + bv["byteOffset"]
        images.append(dict(o=push(b[s:s + bv["byteLength"]]), n=bv["byteLength"], type=im["mimeType"]))

    js = json.dumps(dict(nodes=g["nodes"], meshes=g["meshes"], materials=g["materials"], animations=g["animations"],
                         accessors=accs, images=images), separators=(",", ":")).encode()
    OUT.write_bytes(gzip.compress(struct.pack("<I", len(js)) + js + bytes(data), 9, mtime=0))
    print(f"{len(b) / 1e6:.2f}MB → {OUT.stat().st_size / 1e6:.2f}MB")


if __name__ == "__main__":
    main()
