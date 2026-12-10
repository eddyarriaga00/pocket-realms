# usage: python3 tools/paint_textures.py <folder of Poly Haven 1k _Diffuse.jpg and _AO.jpg> textures preview.png
# repaints CC0 photo textures as soft greyscale "painted" detail maps, packed three to an RGB image
import sys, numpy as np
from PIL import Image, ImageFilter
D, OUT = sys.argv[1], sys.argv[2]; S = 512
def tile3(im): w, h = im.size; o = Image.new(im.mode, (w * 3, h * 3)); [o.paste(im, (x * w, y * h)) for x in range(3) for y in range(3)]; return o
def crop3(im, w, h): return im.crop((w, h, w * 2, h * 2))
def paint(name, contrast=1.0, bands=6, smooth=5, ao_k=0.6, lo=0.5, hi=1.0, gamma=1.0):
    d = Image.open(f'{D}/{name}_Diffuse.jpg').convert('L').resize((S, S), Image.LANCZOS)
    try: a = Image.open(f'{D}/{name}_AO.jpg').convert('L').resize((S, S), Image.LANCZOS)
    except Exception: a = Image.new('L', (S, S), 255)
    t = tile3(d); big = np.asarray(crop3(t.filter(ImageFilter.GaussianBlur(48)), S, S), dtype=np.float32)
    L = np.asarray(d, dtype=np.float32) - big  # remove baked light: keep only the local shapes
    L = L / (L.std() + 1e-3) * 0.5 * contrast
    A = np.asarray(a, dtype=np.float32) / 255
    v = 0.5 + L * 0.35; v = v * (1 - ao_k + ao_k * A)
    im = Image.fromarray(np.clip(v * 255, 0, 255).astype(np.uint8))
    t = tile3(im)
    for _ in range(2): t = t.filter(ImageFilter.MedianFilter(smooth))  # flatten small noise into painted patches
    v = np.asarray(crop3(t, S, S), dtype=np.float32) / 255
    q = np.round(v * bands) / bands; v = v * 0.45 + q * 0.55  # soft bands, like brush strokes
    v = (v - v.min()) / (np.ptp(v) + 1e-6); v = v ** gamma
    v = lo + (hi - lo) * v
    im = Image.fromarray(np.clip(v * 255, 0, 255).astype(np.uint8)); t = tile3(im).filter(ImageFilter.GaussianBlur(0.8))
    return crop3(t, S, S)
A = [paint('clay_plaster', 1.0, 5, 7, 0.3, 0.72, 1.0), paint('brown_planks_05', 1.2, 6, 3, 0.8, 0.5, 1.0), paint('castle_wall_slates', 1.1, 5, 3, 0.9, 0.38, 1.0, 0.8)]
B = [paint('roof_tiles', 1.2, 5, 3, 0.9, 0.42, 1.0, 0.8), paint('cliff_side', 1.1, 5, 5, 0.7, 0.5, 1.0), paint('bark_brown_02', 1.2, 5, 3, 0.8, 0.42, 1.0)]
Image.merge('RGB', A).save(f'{OUT}/detailA.jpg', quality=86)
Image.merge('RGB', B).save(f'{OUT}/detailB.jpg', quality=86)
prev = Image.new('L', (S * 3, S * 2)); [prev.paste(m, (i * S, 0)) for i, m in enumerate(A)]; [prev.paste(m, (i * S, S)) for i, m in enumerate(B)]; prev.resize((S * 3 // 2, S)).save(sys.argv[3])
