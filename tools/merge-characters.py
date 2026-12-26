#!/usr/bin/env python3
"""Run once: merges src/data/characters/*.ts into src/data/characters.ts."""
import re, shutil, sys
from pathlib import Path

data = Path(__file__).resolve().parent.parent / 'src' / 'data'
folder, out = data / 'characters', data / 'characters.ts'
if not folder.is_dir():
    sys.exit('Nothing to merge.')

rows = []
for f in sorted(folder.glob('*.ts')):
    m = re.search(r'defineCharacter\(\s*(\{.*?\})\s*\)', f.read_text(encoding='utf-8'), re.S)
    if not m:
        sys.exit(f'Cannot read {f.name}, nothing changed.')
    body = re.sub(r",?\s*slot:\s*['\"]\w+['\"]", '', m.group(1))
    rows.append('  ' + ' '.join(body.split()) + ',')

out.write_text("import type { CharacterDef } from '../core/define'\n\n"
               'export const characters: CharacterDef[] = [\n' + '\n'.join(rows) + '\n]\n', encoding='utf-8')
shutil.rmtree(folder)
print(f'Merged {len(rows)} characters and removed the old folder.')
