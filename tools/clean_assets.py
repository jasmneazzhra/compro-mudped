"""
Rapikan aset pixel art AI (assets/raw/*.jpg) menjadi sprite pixel art sungguhan (assets/sprites/*.png).

Langkah per aset:
  1. Latar putih yang tersambung ke tepi gambar dibuang jadi transparan (flood fill),
     jadi putih di dalam objek (kertas di folder, label kaleng) tetap aman.
  2. Ukuran pixel asli dideteksi dari periode tepi warna (autokorelasi gradien),
     lalu dilaporkan sebagai "grid asli".
  3. Gambar diperkecil ke grid target: tiap pixel target = warna dominan (modus) dari
     bagian tengah sel di gambar mentah. Hasilnya 1 pixel = 1 pixel, tanpa campuran warna JPEG.
  4. Ukuran disamakan dengan resolusi logis adegan (480x270 = 1,2x prototipe 400x225).
  5. Warna dikurangi: satu palet induk (median cut dari semua aset), lalu tiap aset
     maksimal 32 warna dari palet induk itu, supaya serasi antar-aset.
  6. debris dipotong per komponen terhubung jadi beberapa sprite puing.
  7. background disusun jadi satu adegan penuh 480x270 (latar AI hanya berisi jendela +
     meja di tengah kanvas putih): diperbesar tepat 2x, dinding & lantai diperluas.
     Koordinat jendela, meja, dan layar monitor dideteksi otomatis -> assets/sprites/layout.json

Pemakaian:  python tools/clean_assets.py
Butuh:      Pillow, numpy
"""
from __future__ import annotations

import json
import os
import shutil
from collections import Counter, deque

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'assets', 'raw')
OUT = os.path.join(ROOT, 'assets', 'sprites')

SCENE_W, SCENE_H = 480, 270      # resolusi logis adegan
PROTO_SCALE = SCENE_W / 400      # 1,2x ukuran sprite prototipe
MAX_COLORS = 32


def ps(w, h):
    """Ukuran patokan prototipe -> ukuran di resolusi logis."""
    return round(w * PROTO_SCALE), round(h * PROTO_SCALE)


# nama file mentah (awalan) -> (nama sprite, cara menyesuaikan ukuran, ukuran patokan)
#   'area' : luas disamakan dengan patokan, rasio aspek aset dipertahankan
#   'w'/'h': lebar/tinggi disamakan dengan patokan
ASSETS = [
    ('Retro_CRT_computer_monitor', 'monitor', 'area', ps(104, 86)),
    ('Retro_beige_desktop_computer_case', 'cpu', 'w', ps(128, 16)),
    ('Sky-blue_cardboard_cartridge_box', 'box', 'area', ps(40, 18)),
    ('Yellow_soda_can', 'can', 'h', ps(20, 30)),
    ('Yellow_sticky_note', 'note', 'area', ps(22, 20)),
    ('Blue_file_folder', 'folder-blue', 'area', ps(16, 13)),
    ('Manila_file_folder', 'folder-manila', 'area', ps(16, 13)),
    ('Red_cherry_file_folder', 'folder-red', 'area', ps(16, 13)),
    ('Sage_green_file_folder', 'folder-sage', 'area', ps(16, 13)),
    ('Fluffy_soft_cloud', 'cloud', 'w', (36, 0)),
]
DEBRIS = 'Scattered_computer_parts'
DEBRIS_FLOPPY_W = 12             # disket (puing terbesar) selebar 12 px
BACKGROUND = 'Cozy_studio_wall_and_desk'


# ---------------------------------------------------------------- util

def find_raw(prefix: str) -> str:
    for f in sorted(os.listdir(RAW)):
        if f.startswith(prefix):
            return os.path.join(RAW, f)
    raise FileNotFoundError(prefix)


def load(path: str) -> np.ndarray:
    return np.asarray(Image.open(path).convert('RGB')).astype(np.int16)


def background_mask(a: np.ndarray, step: int = 4) -> np.ndarray:
    """True = latar putih yang tersambung ke tepi gambar."""
    near_white = (a.min(axis=2) > 226) & ((a.max(axis=2) - a.min(axis=2)) < 22)
    h, w = near_white.shape
    # flood fill di grid kasar (cepat), sel kasar putih bila semua pixelnya putih
    hh, ww = h // step, w // step
    coarse = near_white[: hh * step, : ww * step].reshape(hh, step, ww, step).all(axis=(1, 3))
    seen = np.zeros_like(coarse)
    q = deque()
    for x in range(ww):
        for y in (0, hh - 1):
            if coarse[y, x] and not seen[y, x]:
                seen[y, x] = True
                q.append((y, x))
    for y in range(hh):
        for x in (0, ww - 1):
            if coarse[y, x] and not seen[y, x]:
                seen[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < hh and 0 <= nx < ww and coarse[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True
                q.append((ny, nx))
    full = np.zeros((h, w), bool)
    full[: hh * step, : ww * step] = np.repeat(np.repeat(seen, step, 0), step, 1)
    # tepi sel kasar: pixel putih yang menempel ke latar ikut jadi latar
    grow = full.copy()
    for _ in range(step):
        g = grow.copy()
        g[1:] |= grow[:-1]
        g[:-1] |= grow[1:]
        g[:, 1:] |= grow[:, :-1]
        g[:, :-1] |= grow[:, 1:]
        grow = g & (near_white | full)
    return grow


def bbox(fg: np.ndarray):
    ys, xs = np.where(fg)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def detect_period(a: np.ndarray) -> float:
    """Periode grid pixel (dalam pixel mentah), presisi pecahan."""
    gx = np.abs(np.diff(a, axis=1)).sum(axis=2).sum(axis=0).astype(float)
    gy = np.abs(np.diff(a, axis=0)).sum(axis=2).sum(axis=1).astype(float)
    best_p, best_s = 0.0, -1.0
    for sig in (gx, gy):
        s = sig - sig.mean()
        ac = np.correlate(s, s, 'full')[len(s) - 1:]
        ac /= ac[0] or 1
        k = int(np.argmax(ac[4:40])) + 4
        if ac[k] > best_s:
            best_s, best_p = ac[k], float(k)
    # periode terkecil yang konsisten (23 dan 34 adalah kelipatan ~11,5)
    for div in (3, 2):
        if best_p / div >= 4:
            sub = best_p / div
            s = gx - gx.mean()
            ac = np.correlate(s, s, 'full')[len(s) - 1:]
            ac /= ac[0] or 1
            if ac[int(round(sub))] > 0.25:
                best_p = sub
                break
    # haluskan ke pecahan: cari p di sekitar best_p yang paling sejajar dengan tepi
    pos = np.arange(len(gx))
    cand = np.arange(best_p - 1, best_p + 1, 0.02)
    scores = []
    for p in cand:
        phase = (pos % p) / p * 2 * np.pi
        scores.append(abs((gx * np.exp(1j * phase)).sum()))
    return float(cand[int(np.argmax(scores))])


def downsample(a: np.ndarray, fg: np.ndarray, w: int, h: int, cover: float = 0.5) -> np.ndarray:
    """Tiap pixel target = warna dominan bagian tengah sel. Return RGBA uint8."""
    H, W = fg.shape
    out = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        y0, y1 = j * H / h, (j + 1) * H / h
        cy0, cy1 = int(y0 + (y1 - y0) * 0.2), max(int(y0 + (y1 - y0) * 0.8), int(y0) + 1)
        for i in range(w):
            x0, x1 = i * W / w, (i + 1) * W / w
            cx0, cx1 = int(x0 + (x1 - x0) * 0.2), max(int(x0 + (x1 - x0) * 0.8), int(x0) + 1)
            m = fg[cy0:cy1, cx0:cx1]
            if m.mean() < cover:
                continue
            px = a[cy0:cy1, cx0:cx1][m]
            keys = (px[:, 0] >> 3) * 1024 + (px[:, 1] >> 3) * 32 + (px[:, 2] >> 3)
            mode = Counter(keys.tolist()).most_common(1)[0][0]
            sel = px[keys == mode]
            out[j, i, :3] = sel.mean(axis=0).round().astype(np.uint8)
            out[j, i, 3] = 255
    return out


def outline(img: np.ndarray, ink: np.ndarray) -> np.ndarray:
    """Pixel opak di tepi siluet diwarnai tinta (garis luar 1 px khas pixel art), kecuali yang sudah gelap."""
    a = img[..., 3] > 0
    p = np.pad(a, 1)
    edge = a & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])
    lum = img[..., :3].astype(int) @ np.array([299, 587, 114]) // 1000
    ink_l = int(ink @ np.array([299, 587, 114]) // 1000)
    out = img.copy()
    out[edge & (lum > ink_l + 50), :3] = ink
    return out


def shrink_native(native_img: np.ndarray, w: int, h: int) -> np.ndarray:
    """Grid asli -> ukuran akhir: tiap pixel akhir = warna terbanyak di sel grid asli (tanpa campuran)."""
    H, W = native_img.shape[:2]
    out = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        y0, y1 = int(j * H / h), max(int((j + 1) * H / h), int(j * H / h) + 1)
        for i in range(w):
            x0, x1 = int(i * W / w), max(int((i + 1) * W / w), int(i * W / w) + 1)
            cell = native_img[y0:y1, x0:x1].reshape(-1, 4)
            op = cell[cell[:, 3] > 0]
            if len(op) < 0.4 * len(cell):
                continue
            c = Counter(map(tuple, op[:, :3].tolist())).most_common(1)[0][0]
            out[j, i, :3] = c
            out[j, i, 3] = 255
    return out


def darkest(img: np.ndarray) -> np.ndarray:
    px = img[img[..., 3] > 0][:, :3].astype(int)
    return px[(px @ np.array([299, 587, 114])).argmin()].astype(np.uint8)


def target_size(native: tuple[int, int], mode: str, ref: tuple[int, int]) -> tuple[int, int]:
    nw, nh = native
    if mode == 'w':
        s = ref[0] / nw
    elif mode == 'h':
        s = ref[1] / nh
    else:
        s = ((ref[0] * ref[1]) / (nw * nh)) ** 0.5
    if abs(s - 1) < 0.12:        # cukup dekat: pakai grid asli 1:1
        return nw, nh
    return max(1, round(nw * s)), max(1, round(nh * s))


def components(alpha: np.ndarray):
    """Komponen terhubung (8 arah) dari mask alpha."""
    h, w = alpha.shape
    lab = np.zeros((h, w), int)
    n = 0
    for y in range(h):
        for x in range(w):
            if alpha[y, x] and not lab[y, x]:
                n += 1
                q = deque([(y, x)])
                lab[y, x] = n
                while q:
                    cy, cx = q.popleft()
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < h and 0 <= nx < w and alpha[ny, nx] and not lab[ny, nx]:
                                lab[ny, nx] = n
                                q.append((ny, nx))
    return lab, n


def clean_edges(img: np.ndarray) -> np.ndarray:
    """Buang pixel tepi pucat sisa latar JPEG: pixel opak hampir-putih yang menyentuh transparan."""
    a = img[..., 3] > 0
    rgb = img[..., :3].astype(int)
    pale = (rgb.min(axis=2) > 225) & ((rgb.max(axis=2) - rgb.min(axis=2)) < 25)
    edge = np.zeros_like(a)
    edge[1:] |= ~a[:-1]
    edge[:-1] |= ~a[1:]
    edge[:, 1:] |= ~a[:, :-1]
    edge[:, :-1] |= ~a[:, 1:]
    edge[0, :] = edge[-1, :] = True
    edge[:, 0] = edge[:, -1] = True
    kill = a & pale & edge
    out = img.copy()
    out[kill] = 0
    return out


# ---------------------------------------------------------------- palet

MERGE_DIST = 10   # warna antar-aset yang jaraknya < ini (RGB) disatukan jadi satu warna palet induk


def own_palette(img: np.ndarray, n: int = MAX_COLORS):
    """Kuantisasi satu aset ke <= n warna miliknya sendiri. Return (warna[k,3], indeks per pixel opak, jumlah)."""
    m = img[..., 3] > 0
    px = img[m][:, :3].astype(np.uint8)
    q = Image.fromarray(px.reshape(1, -1, 3)).quantize(colors=n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    idx = np.asarray(q).reshape(-1)
    pal = np.array(q.getpalette()[: 3 * 256]).reshape(-1, 3)
    used = np.unique(idx)
    remap = {u: i for i, u in enumerate(used)}
    idx = np.array([remap[v] for v in idx.tolist()])
    return pal[used], idx, np.bincount(idx, minlength=len(used))


def harmonize(images: dict[str, np.ndarray]) -> tuple[dict[str, np.ndarray], np.ndarray]:
    """Tiap aset <= 32 warna sendiri, lalu warna yang mirip antar-aset disatukan (palet induk bersama)."""
    per = {k: own_palette(v) for k, v in images.items()}
    # bobot tiap warna dinormalisasi per aset, supaya aset kecil (folder) tetap punya suara
    entries = []
    for k, (pal, idx, cnt) in per.items():
        for i, c in enumerate(pal):
            entries.append((cnt[i] / cnt.sum(), k, i, c.astype(int)))
    entries.sort(key=lambda e: -e[0])
    master: list[np.ndarray] = []
    assign: dict[tuple[str, int], int] = {}
    for _, k, i, c in entries:
        if master:
            d = np.sqrt(((np.array(master) - c) ** 2).sum(axis=1))
            j = int(d.argmin())
            if d[j] < MERGE_DIST:
                assign[(k, i)] = j
                continue
        master.append(c)
        assign[(k, i)] = len(master) - 1
    master_arr = np.array(master)
    out = {}
    for k, img in images.items():
        pal, idx, _ = per[k]
        o = img.copy()
        m = o[..., 3] > 0
        lut = np.array([assign[(k, i)] for i in range(len(pal))])
        o[m, :3] = master_arr[lut[idx]]
        out[k] = o
    return out, master_arr


# ---------------------------------------------------------------- background

def compose_background(art: np.ndarray) -> tuple[np.ndarray, dict]:
    """art: RGBA grid asli (jendela+dinding+meja). Diperbesar 2x lalu disusun di 480x270."""
    big = np.repeat(np.repeat(art, 2, 0), 2, 1)
    bh, bw = big.shape[:2]
    canvas = np.zeros((SCENE_H, SCENE_W, 4), np.uint8)

    # warna dinding = warna dominan strip krem di bawah jendela (baris tengah, tengah gambar)
    opaque = art[..., 3] > 0
    rows = [y for y in range(art.shape[0]) if opaque[y].sum() > 0]
    mid = art[art.shape[0] * 2 // 3 - 8: art.shape[0] * 2 // 3, art.shape[1] // 2 - 10: art.shape[1] // 2 + 10, :3]
    wall = np.array(Counter(map(tuple, mid.reshape(-1, 3).tolist())).most_common(1)[0][0])
    wall_shade = (wall * 0.93).astype(int)
    wall_dark = (wall * 0.84).astype(int)

    canvas[..., :3] = wall
    canvas[..., 3] = 255
    # tekstur dinding: dither tipis + bayangan langit-langit
    bay = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4)
    for y in range(SCENE_H):
        for x in range(SCENE_W):
            t = (bay[y & 3, x & 3] + 0.5) / 16
            if x % 24 == 0 and t < 0.35:
                canvas[y, x, :3] = wall_shade
            if y < 8 and t < (8 - y) / 9:
                canvas[y, x, :3] = wall_shade
    canvas[0:2, :, :3] = wall_dark

    # posisi seni: tengah horizontal, dasar menempel bawah adegan
    ox = (SCENE_W - bw) // 2
    oy = SCENE_H - bh
    # lantai di belakang meja
    floor_y = SCENE_H - 14
    canvas[floor_y - 3: floor_y, :, :3] = wall_dark            # plint
    canvas[floor_y:, :, :3] = (wall_dark * 0.8).astype(int)
    canvas[floor_y + 1: floor_y + 2, :, :3] = (wall_dark * 0.7).astype(int)
    a = big[..., 3:4] / 255
    region = canvas[oy: oy + bh, ox: ox + bw]
    region[..., :3] = (big[..., :3] * a + region[..., :3] * (1 - a)).astype(np.uint8)

    layout = detect_layout(canvas, ox, oy, bw, bh)
    # panel krem di bawah jendela punya garis tepi gelap sendiri; setelah dinding diperluas,
    # garis itu jadi "celah" aneh, jadi ditutup warna dinding
    y0 = layout['windowFrame']['y'] + layout['windowFrame']['h'] + 1
    y1 = layout['deskTop']['edgeY']
    fx0 = layout['windowFrame']['x'] - 4
    fx1 = layout['windowFrame']['x'] + layout['windowFrame']['w'] + 4
    band = canvas[y0:y1, fx0:fx1, :3].astype(int)
    for row in band:
        off = np.abs(row - wall).sum(axis=1) > 30
        x = 0
        while x < len(row):
            if off[x]:
                e = x
                while e < len(row) and off[e]:
                    e += 1
                if e - x < 6:                 # garis tegak / bintik sisa tepi panel
                    row[x:e] = wall
                x = e
            else:
                x += 1
    canvas[y0:y1, fx0:fx1, :3] = band
    layout['wallColor'] = '#%02x%02x%02x' % tuple(int(v) for v in wall)
    layout['floorY'] = floor_y
    return canvas, layout


def detect_layout(bg: np.ndarray, ox: int, oy: int, bw: int, bh: int) -> dict:
    rgb = bg[..., :3].astype(int)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    # kaca jendela: area langit (jingga/peach/krem terang) di bagian atas seni
    dark = (r + g + b) < 300
    # bingkai jendela = komponen gelap terbesar di setengah atas seni
    top = slice(oy, oy + bh // 2)
    ys, xs = np.where(dark[top, ox: ox + bw])
    fx0, fx1 = xs.min() + ox, xs.max() + ox + 1
    fy0 = ys.min() + oy
    # cari bagian dalam bingkai: dari tengah bingkai, jalan keluar sampai ketemu piksel gelap
    cx = (fx0 + fx1) // 2
    col = dark[:, cx]
    y = fy0
    while y < SCENE_H and col[y]:
        y += 1
    gy0 = y
    while y < SCENE_H and not col[y]:
        y += 1
    gy1 = y
    cy = (gy0 + gy1) // 2
    row = dark[cy]
    x = cx
    while x > 0 and not row[x]:
        x -= 1
    gx0 = x + 1
    x = cx
    while x < SCENE_W - 1 and not row[x]:
        x += 1
    gx1 = x
    # ambang jendela selesai di baris pertama dari >= 6 baris terang berturut-turut (dinding)
    bright = (rgb[:, cx].sum(axis=1) > 560)
    y = gy1
    while y < SCENE_H - 6 and not bright[y: y + 6].all():
        y += 1
    sill_y = y
    # meja: >= 8 baris kayu berturut-turut yang menutupi > 50% lebar seni
    wood = (r > 140) & (g > 80) & (g < 175) & (b < 120) & (r - b > 60)
    woodrow = wood[:, ox: ox + bw].mean(axis=1) > 0.5
    desk_top = next(yy for yy in range(sill_y, SCENE_H - 8) if woodrow[yy: yy + 8].all())
    # garis tepi atas meja (gelap) tepat di atas permukaan kayu
    desk_edge = desk_top
    while desk_edge > sill_y and dark[desk_edge - 1, cx]:
        desk_edge -= 1
    xs = np.where(wood[desk_top])[0]
    desk_front = desk_top
    for yy in range(desk_top + 4, SCENE_H):
        if dark[yy, cx]:
            desk_front = yy
            break
    return {
        'scene': [SCENE_W, SCENE_H],
        'art': {'x': ox, 'y': oy, 'w': bw, 'h': bh},
        'windowFrame': {'x': int(fx0), 'y': int(fy0), 'w': int(fx1 - fx0), 'h': int(sill_y - fy0)},
        'windowGlass': {'x': int(gx0), 'y': int(gy0), 'w': int(gx1 - gx0), 'h': int(gy1 - gy0)},
        'deskTop': {'y': int(desk_top), 'edgeY': int(desk_edge), 'x0': int(xs.min()), 'x1': int(xs.max() + 1), 'frontY': int(desk_front)},
        'wallLeft': {'x0': 0, 'x1': int(ox)},
        'wallRight': {'x0': int(ox + bw), 'x1': SCENE_W},
    }


def detect_screen(mon: np.ndarray) -> tuple[dict, np.ndarray]:
    """Area layar polos monitor = komponen biru terbesar. Area itu dijadikan lubang transparan,
    supaya isi layar (digambar kode) diletakkan DI BELAKANG sprite dan sudut bezel yang membulat
    menutupnya dengan pas. Return (kotak pembatas lubang, sprite berlubang)."""
    rgb = mon[..., :3].astype(int)
    blue = (mon[..., 3] > 0) & (rgb[..., 2] > rgb[..., 0] + 40)
    lab, n = components(blue)
    best = max(range(1, n + 1), key=lambda k: (lab == k).sum())
    hole = lab == best
    # tutup celah kecil di dalam lubang (pixel non-biru yang dikelilingi biru)
    ys, xs = np.where(hole)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    for y in range(y0, y1):
        row = np.where(hole[y, x0:x1])[0]
        if len(row):
            hole[y, x0 + row.min(): x0 + row.max() + 1] = True
    out = mon.copy()
    out[hole] = 0
    return {'x': int(x0), 'y': int(y0), 'w': int(x1 - x0), 'h': int(y1 - y0)}, out


# ---------------------------------------------------------------- main

def process(prefix: str, transparent: bool = True):
    path = find_raw(prefix)
    a = load(path)
    bgm = background_mask(a)
    fg = ~bgm
    x0, y0, x1, y1 = bbox(fg)
    crop, fgc = a[y0:y1, x0:x1], fg[y0:y1, x0:x1]
    period = detect_period(crop)
    native = (round((x1 - x0) / period), round((y1 - y0) / period))
    return path, crop, fgc, period, native


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    results: dict[str, np.ndarray] = {}
    info: dict[str, dict] = {}

    for prefix, name, mode, ref in ASSETS:
        path, crop, fgc, period, native = process(prefix)
        if mode == 'w' and ref[1] == 0:
            ref = (ref[0], round(ref[0] * native[1] / native[0]))
        w, h = target_size(native, mode, ref)
        nat = clean_edges(downsample(crop, fgc, *native))      # 1 pixel = 1 pixel grid asli
        if (w, h) == tuple(native):
            img = nat
        else:
            img = shrink_native(nat, w, h)
            if native[0] / w > 1.5:                             # banyak detail hilang: pulihkan garis luar
                img = outline(img, darkest(nat))
        results[name] = img
        info[name] = {'raw': os.path.basename(path), 'period': round(period, 2), 'native': native, 'size': (w, h)}

    # puing: grid asli dulu, potong per komponen, lalu kecilkan semua dengan faktor yang sama
    path, crop, fgc, period, native = process(DEBRIS)
    sheet = clean_edges(downsample(crop, fgc, *native))
    lab, n = components(sheet[..., 3] > 0)
    parts = []
    for k in range(1, n + 1):
        ys, xs = np.where(lab == k)
        if len(ys) < 6:
            continue
        part = sheet[ys.min(): ys.max() + 1, xs.min(): xs.max() + 1].copy()
        part[lab[ys.min(): ys.max() + 1, xs.min(): xs.max() + 1] != k] = 0
        parts.append((xs.min(), part))
    parts.sort(key=lambda t: t[0])
    widest = max(p.shape[1] for _, p in parts)
    s = DEBRIS_FLOPPY_W / widest
    for i, (_, part) in enumerate(parts, 1):
        ph, pw = part.shape[:2]
        w, h = max(3, round(pw * s)), max(3, round(ph * s))
        big = np.repeat(np.repeat(part, 8, 0), 8, 1).astype(np.int16)
        img = clean_edges(downsample(big[..., :3], big[..., 3] > 0, w, h))
        if (img[..., 3] > 0).sum() < 4:
            continue
        name = f'debris-{i:02d}'
        results[name] = img
        info[name] = {'raw': os.path.basename(path), 'period': round(period, 2), 'native': (pw, ph), 'size': (w, h)}

    # latar
    path, crop, fgc, period, native = process(BACKGROUND)
    art = downsample(crop, fgc, *native)
    info['background'] = {'raw': os.path.basename(path), 'period': round(period, 2), 'native': native}

    # palet induk dari semua aset (latar ikut), lalu terapkan
    bg, layout = compose_background(art)
    results['background'] = bg
    results, master = harmonize(results)
    info['background']['size'] = (SCENE_W, SCENE_H)

    layout['monitorScreen'], results['monitor'] = detect_screen(results['monitor'])
    layout['sprites'] = {k: list(v['size']) for k, v in info.items()}

    for k, img in results.items():
        Image.fromarray(img, 'RGBA').save(os.path.join(OUT, f'{k}.png'), optimize=True)
    with open(os.path.join(OUT, 'layout.json'), 'w') as f:
        json.dump(layout, f, indent=2)
    with open(os.path.join(OUT, 'manifest.json'), 'w') as f:
        json.dump(info, f, indent=2, default=list)
    # versi .js dari data yang sama, supaya halaman bisa dibuka langsung (file://) tanpa server
    with open(os.path.join(OUT, 'sprites-data.js'), 'w') as f:
        f.write('window.SPRITES = ' + json.dumps({'layout': layout, 'manifest': info}, default=list) + ';\n')

    # salinan untuk Astro: hanya folder public/ yang disajikan apa adanya oleh `astro dev`/build
    pub = os.path.join(ROOT, 'public', 'assets', 'sprites')
    os.makedirs(pub, exist_ok=True)
    for f in os.listdir(OUT):
        shutil.copy2(os.path.join(OUT, f), os.path.join(pub, f))

    # ringkasan
    print(f'Resolusi logis adegan: {SCENE_W}x{SCENE_H}  (palet induk bersama {len(master)} warna, maks {MAX_COLORS}/aset)')
    print(f'{"sprite":16} {"grid asli":>10} {"px/blok":>8} {"akhir":>9} {"warna":>6} {"bytes":>7}')
    for k in sorted(results):
        img = results[k]
        cols = len({tuple(c) for c in img[img[..., 3] > 0][:, :3].tolist()})
        size = os.path.getsize(os.path.join(OUT, f'{k}.png'))
        nat = info[k]['native']
        print(f'{k:16} {nat[0]:>4}x{nat[1]:<5} {info[k]["period"]:>8} {img.shape[1]:>4}x{img.shape[0]:<4} {cols:>6} {size:>7}')
    print('Layout:', json.dumps({k: v for k, v in layout.items() if k != 'sprites'}))


if __name__ == '__main__':
    main()
