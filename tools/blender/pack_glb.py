"""Compacta atributos do GLB: normais e cores em bytes (KHR_mesh_quantization), peso de balanço no alfa."""
import json
import struct

import numpy as np

TYPES = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
WIDTH = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def pack(path):
    raw = path.read_bytes()
    size = struct.unpack_from("<I", raw, 12)[0]
    doc = json.loads(raw[20:20 + size])
    blob = raw[28 + size:]
    views, chunks, acc, offset = [], [], [], 0

    def read(i):
        a = doc["accessors"][i]
        v = doc["bufferViews"][a["bufferView"]]
        kind, w = TYPES[a["componentType"]], WIDTH[a["type"]]
        start = v.get("byteOffset", 0) + a.get("byteOffset", 0)
        data = np.frombuffer(blob, kind, a["count"] * w, start).reshape(-1, w)
        return data.astype(np.float64) / np.iinfo(kind).max if a.get("normalized") else data

    def view(data, target=None):
        nonlocal offset
        data += b"\0" * (-len(data) % 4)
        views.append({"buffer": 0, "byteOffset": offset, "byteLength": len(data), **({"target": target} if target else {})})
        chunks.append(data)
        offset += len(data)
        return len(views) - 1

    def accessor(arr, ctype, kind, target, **extra):
        acc.append({"bufferView": view(arr.tobytes(), target), "componentType": ctype, "count": len(arr), "type": kind, **extra})
        return len(acc) - 1
    for mesh in doc["meshes"]:
        for prim in mesh["primitives"]:
            at = prim["attributes"]
            pos = read(at["POSITION"]).astype(np.float32)
            nor = read(at["NORMAL"])
            new = {"POSITION": accessor(pos, 5126, "VEC3", 34962, min=pos.min(0).tolist(), max=pos.max(0).tolist())}
            b = np.zeros((len(nor), 4), np.int8)
            b[:, :3] = np.round(nor * 127)
            i = view(b.tobytes(), 34962)
            views[i]["byteStride"] = 4
            acc.append({"bufferView": i, "componentType": 5120, "normalized": True, "count": len(nor), "type": "VEC3"})
            new["NORMAL"] = len(acc) - 1
            if "COLOR_0" in at:
                c = np.zeros((len(pos), 4))
                c[:, :3] = read(at["COLOR_0"])[:, :3]
                c[:, 3] = read(at["TEXCOORD_0"])[:, 1]
                new["COLOR_0"] = accessor(np.round(c.clip(0, 1) * 255).astype(np.uint8), 5121, "VEC4", 34962, normalized=True)
            else:
                new["TEXCOORD_0"] = accessor(read(at["TEXCOORD_0"]).astype(np.float32), 5126, "VEC2", 34962)
            idx = read(prim["indices"]).ravel()
            prim["indices"] = accessor(idx.astype(np.uint32), 5125, "SCALAR", 34963) if len(pos) > 65535 else accessor(idx.astype(np.uint16), 5123, "SCALAR", 34963)
            prim["attributes"] = new
    for image in doc.get("images", []):
        v = doc["bufferViews"][image["bufferView"]]
        o = v.get("byteOffset", 0)
        image["bufferView"] = view(blob[o:o + v["byteLength"]])
    doc.update(bufferViews=views, accessors=acc, buffers=[{"byteLength": offset}])
    for key in ("extensionsUsed", "extensionsRequired"):
        doc[key] = sorted(set(doc.get(key, []) + ["KHR_mesh_quantization"]))
    head = json.dumps(doc, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    body = b"".join(chunks)
    path.write_bytes(struct.pack("<III", 0x46546C67, 2, 28 + len(head) + len(body)) + struct.pack("<II", len(head), 0x4E4F534A) + head + struct.pack("<II", len(body), 0x004E4942) + body)
