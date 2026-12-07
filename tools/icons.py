#!/usr/bin/env python3
"""Draws the PocketRealms icon (the Hollow's hood, pixel by pixel) as icons/icon.svg and the PNG sizes."""
import os
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
GRID = [
    "................",
    "..........jj....",
    ".........jjj....",
    "......hhhhjj....",
    ".....hjjhhhh....",
    "....hjhhhhhhh...",
    "...hjhkkkkkhhh..",
    "...hjkkkkkkkhh..",
    "..hjhkgkkkgkhhh.",
    "..hjhkggkggkhhh.",
    "..hhhkkkkkkkhhh.",
    ".hhhhhkkkkkhhhhh",
    ".hhhbhhkkkhhbhhh",
    "hhhhhbbbybbbhhhh",
    "hHhhhhhyyyhhhhHh",
    "hHHhhhhhyhhhhHHh",
]
PAL = {'h': (63, 116, 168), 'H': (42, 84, 130), 'j': (91, 147, 200), 'k': (15, 31, 72), 'g': (123, 224, 143), 'b': (165, 104, 62), 'y': (242, 198, 90)}
BG = (11, 16, 32)
def img(size, pad=2):
    n = 16 + pad * 2
    im = Image.new('RGB', (n, n), BG)
    for j, row in enumerate(GRID):
        for i, ch in enumerate(row):
            if ch in PAL: im.putpixel((i + pad, j + pad), PAL[ch])
    return im.resize((size, size), Image.NEAREST)
for s in (32, 180, 192, 512): img(s).save(f'icons/icon-{s}.png')
rects = ''.join(f'<rect x="{i+2}" y="{j+2}" width="1" height="1" fill="#%02x%02x%02x"/>' % PAL[ch] for j, row in enumerate(GRID) for i, ch in enumerate(row) if ch in PAL)
open('icons/icon.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" shape-rendering="crispEdges"><rect width="20" height="20" rx="3" fill="#0b1020"/>{rects}</svg>\n')
print('icons written')
