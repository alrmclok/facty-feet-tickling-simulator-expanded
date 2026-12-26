#!/usr/bin/env python3
"""List data entries by order. Usage: list-items.py [items|helpers]"""
import re, sys
from pathlib import Path

kind = sys.argv[1] if len(sys.argv) > 1 else 'items'
folder = Path(__file__).resolve().parent.parent / 'src' / 'data' / kind
if not folder.is_dir():
    sys.exit(f'No folder: {folder}')

def get(text, key):
    m = re.search(rf"\b{key}:\s*(?:'([^']*)'|\"([^\"]*)\"|([\d_.]+))", text)
    return next((g for g in m.groups() if g is not None), '') if m else '-'

rows = []
for f in folder.glob('*.ts'):
    t = f.read_text(encoding='utf-8')
    rows.append([get(t, k) for k in ('order', 'name', 'power' if kind == 'items' else 'share', 'price')] + [f.name])

rows.sort(key=lambda r: float(r[0]) if r[0] != '-' else 1e18)
print(f"{'order':<7}{'name':<22}{'power' if kind == 'items' else 'share':<9}{'price':<12}file")
for o, n, p, c, f in rows:
    print(f'{o:<7}{n:<22}{p:<9}{c:<12}{f}')
