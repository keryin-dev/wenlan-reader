from pathlib import Path
import re
import subprocess
import sys
import tempfile

from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1]).expanduser() if len(sys.argv) > 1 else root / 'work' / 'font-source' / 'NotoSerifSC.ttf'
output = root / 'public' / 'fonts' / 'wenlan-cjk-serif.woff2'
content = root / 'src' / 'content'

parts = []
for path in [*content.glob('works/*.json'), content / 'authors.json', *root.glob('src/**/*.vue'), *root.glob('src/**/*.js')]:
    if path.exists():
        parts.append(path.read_text(encoding='utf-8'))
characters = ''.join(dict.fromkeys(''.join(parts)))
characters += '文澜选读拼音译注作者朝代国家地区时期全文目录阅读作品'
# Interface symbols use the platform symbol font rather than the CJK typeface.
characters = ''.join(char for char in characters if char not in '⌕☼☾⚙')

def check_coverage(path):
    font = TTFont(path)
    available = font.getBestCmap()
    requested = {ord(char) for char in characters}
    missing = sorted(cp for cp in requested if cp not in available and not re.match(r'\s', chr(cp)))
    if missing:
        preview = ', '.join(f'{chr(cp)} (U+{cp:04X})' for cp in missing[:12])
        raise SystemExit(f'Font subset is missing {len(missing)} characters: {preview}')
    print(f'Validated {len(requested)} characters against {len(available)} font glyphs.')

if '--check' in sys.argv:
    check_coverage(output)
    raise SystemExit(0)

if not source.exists():
    raise SystemExit('Pass a Noto Serif SC font path: python3 scripts/build-cjk-font.py /path/to/NotoSerifSC.ttf')

with tempfile.TemporaryDirectory(prefix='wenlan-font-') as temp:
    text_path = Path(temp) / 'glyphs.txt'
    text_path.write_text(characters, encoding='utf-8')
    subprocess.run([
        sys.executable, '-m', 'fontTools.subset', str(source),
        f'--text-file={text_path}',
        f'--output-file={output}',
        '--flavor=woff2',
        '--layout-features=*',
        '--name-IDs=*',
        '--name-languages=*',
        '--symbol-cmap',
        '--legacy-cmap',
        '--notdef-glyph',
        '--notdef-outline',
        '--recommended-glyphs',
        '--drop-tables=DSIG',
    ], check=True)

check_coverage(output)
print(f'Generated {output.stat().st_size / 1024:.0f} KiB CJK font subset.')
