from pathlib import Path
import json
import re
import subprocess
import sys
import tempfile

from fontTools.ttLib import TTFont
from fontTools.unicodedata import script

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1]).expanduser() if len(sys.argv) > 1 else root / 'work' / 'font-source' / 'NotoSerifSC.ttf'
output = root / 'public' / 'fonts' / 'wenlan-cjk-serif.woff2'
supplement = output.with_name('wenlan-cjk-text.woff2')
content = root / 'src' / 'content'

featured = json.loads((content / 'featured.json').read_text(encoding='utf-8'))
primary = set('文澜选读拼音译注作者朝代国家地区时期全文目录阅读作品')
for path in [*root.glob('src/**/*.vue'), *root.glob('src/**/*.js'), root / 'index.html']:
    primary.update(path.read_text(encoding='utf-8'))
author_text = (content / 'authors.json').read_text(encoding='utf-8')
authors = {author['id']: author for author in json.loads(author_text)}
characters = set(author_text)
reading_text = set()
for path in content.glob('works/*.json'):
    text = path.read_text(encoding='utf-8')
    characters.update(text)
    work = json.loads(text)
    for field in ('lines', 'translation', 'notes'):
        reading_text.update(json.dumps(work.get(field), ensure_ascii=False))
    primary.update(work['title'])
    if work['id'] == featured['home']:
        primary.update(text)
        primary.update(authors[work['authorId']]['name'])
    if work['id'] in featured['daily']:
        primary.update(work['lines'][0][:90])

# Only non-reading metadata can use fallback fonts. The interface, featured
# texts and every character in the local originals, translations and notes
# must still pass the CJK subset checks.
primary.difference_update('⌕☼☾⚙')
metadata = characters - primary - reading_text
with TTFont(output.with_name('source-serif-regular.woff2')) as latin_font:
    latin = latin_font.getBestCmap()
extended_latin = {
    char for char in metadata
    if ord(char) > 0xff and script(char) == 'Latn' and ord(char) in latin
}
system_scripts = {'Arab', 'Beng', 'Cyrl', 'Deva', 'Grek', 'Hang', 'Hebr', 'Hira', 'Kana', 'Thai', 'Zyyy'}
system_text = {char for char in metadata if script(char) in system_scripts}
characters.difference_update(extended_latin, system_text)
print(f'Multilingual metadata: {len(extended_latin)} Latin characters covered by Source Serif 4, '
      f'{len(system_text)} characters rendered by system fonts.')
primary.update(char for char in characters if ord(char) < 0x4000)
extra = characters - primary

def check_coverage(path, characters):
    font = TTFont(path)
    available = font.getBestCmap()
    requested = {ord(char) for char in characters}
    missing = sorted(cp for cp in requested if cp not in available and not re.match(r'\s', chr(cp)))
    if missing:
        preview = ', '.join(f'{chr(cp)} (U+{cp:04X})' for cp in missing[:12])
        raise SystemExit(f'Font subset is missing {len(missing)} characters: {preview}')
    print(f'{path.name}: validated {len(requested)} characters against {len(available)} font glyphs.')
    return set(available)

if '--check' in sys.argv:
    coverage = check_coverage(output, primary)
    check_coverage(supplement, {char for char in extra if ord(char) not in coverage})
    raise SystemExit(0)

if not source.exists():
    raise SystemExit('Pass a Noto Serif SC font path: python3 scripts/build-cjk-font.py /path/to/NotoSerifSC.ttf')

def subset(target, characters, text_path):
    text_path.write_text(''.join(sorted(characters)), encoding='utf-8')
    subprocess.run([
        sys.executable, '-m', 'fontTools.subset', str(source),
        f'--text-file={text_path}',
        f'--output-file={target}',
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

    check_coverage(target, characters)
    print(f'Generated {target.stat().st_size / 1024:.0f} KiB CJK font subset.')

with tempfile.TemporaryDirectory(prefix='wenlan-font-') as temp:
    text_path = Path(temp) / 'glyphs.txt'
    subset(output, primary, text_path)
    subset(supplement, extra, text_path)
