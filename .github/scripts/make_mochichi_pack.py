"""もちちねこの3Dモデル（.glb）を、公開ページのビューア専用の軽い形式（.bin）に詰める。

使い方（リポジトリのルートで）:
  python .github/scripts/make_mochichi_pack.py 元の.glb 出力の.bin

例: python .github/scripts/make_mochichi_pack.py mochichineko.glb portfolio/charip/mochichineko/3d/mochichineko.bin
要るもの: numpy

- 元の .glb（約28MB。3匹とも形は同じで、色と目だけがちがう）は、「見るだけ」の公開なのでリポジトリに置かない。
- 形式: 全体が gzip。中は [JSONの長さ u32][JSON][データ]。JSON は元の glTF の JSON に、bufferViews と同じ並びの `pk` を足したもの。
  pk[i] = {o: データの位置, n: 元のバイト数, e: 詰め方, k: 成分の数, c: 個数, lo, st}
    e="q" … 形（頂点・法線・UV・モーフの差分・スパースの値）。成分ごとに 値 = lo + st * u16。1つ前との差（u16で一周）を、成分ごとに下位・上位のバイト列で並べる
    e="i" … 整数（三角形の番号・スパースの番号）。1つ前との差をジグザグにして、4本のバイト列で並べる
    e="f" … そのままの float32（アニメ・逆バインド行列）。4本のバイト列に並べ替えただけ
    e="r" … そのまま（画像・ジョイントの番号）
  ブラウザ側は viewer.js が元の .glb と同じ形に戻して、Three.js の GLTFLoader に渡す。
"""
import gzip
import json
import struct
import sys
from pathlib import Path

import numpy as np

K = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def main():
    b = Path(sys.argv[1]).read_bytes()
    n = struct.unpack("<I", b[12:16])[0]
    g = json.loads(b[20:20 + n])
    base = 28 + n
    bvs = g["bufferViews"]
    data = bytearray()
    pk = [None] * len(bvs)

    def view(i, dt):
        v = bvs[i]
        return np.frombuffer(b, dt, v["byteLength"] // np.dtype(dt).itemsize, base + v.get("byteOffset", 0))

    def push(x):
        o = len(data)
        data.extend(x)
        return o

    anim = set()
    for an in g.get("animations", []):
        for s in an["samplers"]:
            anim.add(s["input"])
            anim.add(s["output"])

    def quant(i, k, cnt):
        v = view(i, "<f4").reshape(-1, k).astype("f8")
        assert len(v) == cnt
        lo = v.min(0)
        st = (v.max(0) - lo) / 65535
        q = np.round((v - lo) / np.where(st > 0, st, 1)).astype("i8")
        d = (np.diff(q, axis=0, prepend=np.zeros((1, k), "i8")) & 0xFFFF).astype("<u2")
        raw = b"".join(d[:, c].copy().view("u1").reshape(-1, 2).T.tobytes() for c in range(k))
        pk[i] = dict(o=push(raw), n=bvs[i]["byteLength"], e="q", k=k, c=cnt, lo=lo.tolist(), st=st.tolist())

    def ints(i):
        v = view(i, "<u4").astype("i8")
        d = np.diff(v, prepend=0)
        z = np.where(d < 0, -2 * d - 1, 2 * d).astype("<u4")
        pk[i] = dict(o=push(z.view("u1").reshape(-1, 4).T.tobytes()), n=bvs[i]["byteLength"], e="i", c=len(v))

    def floats(i):
        v = view(i, "<f4")
        pk[i] = dict(o=push(v.view("u1").reshape(-1, 4).T.tobytes()), n=bvs[i]["byteLength"], e="f", c=len(v))

    for ai, a in enumerate(g["accessors"]):
        k = K[a["type"]]
        if "bufferView" in a:
            i = a["bufferView"]
            if a["componentType"] == 5126:
                if ai in anim or a["type"] == "MAT4":
                    floats(i)
                else:
                    quant(i, k, a["count"])
            elif a["componentType"] == 5125:
                ints(i)
        if "sparse" in a:
            ints(a["sparse"]["indices"]["bufferView"])
            quant(a["sparse"]["values"]["bufferView"], k, a["sparse"]["count"])
    for i, v in enumerate(bvs):
        if pk[i] is None:
            s = base + v.get("byteOffset", 0)
            pk[i] = dict(o=push(b[s:s + v["byteLength"]]), n=v["byteLength"], e="r")
    g["pk"] = pk
    j = json.dumps(g, separators=(",", ":")).encode()
    out = gzip.compress(struct.pack("<I", len(j)) + j + bytes(data), 9, mtime=0)
    Path(sys.argv[2]).parent.mkdir(parents=True, exist_ok=True)
    Path(sys.argv[2]).write_bytes(out)
    print(f"{sys.argv[2]}: {len(out) / 1e6:.2f} MB（元 {len(b) / 1e6:.1f} MB）")


main()
