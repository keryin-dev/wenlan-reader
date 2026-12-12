"""Build the faint ink-wash scenery masks from public-domain paintings.

Each scene keeps only the ink of a classical painting as an alpha mask; the site tints and fades it
with CSS. Run `python3 scripts/build-scenery.py [scene ...]` (needs Pillow; remote sources are
downloaded from Wikimedia Commons once and cached in the system temp folder).
"""
import json
import sys
import tempfile
import time
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

root = Path(__file__).resolve().parents[1]
output_dir = root / 'public' / 'scenery'
cache_dir = Path(tempfile.gettempdir()) / 'wenlan-scenery-source'
user_agent = 'wenlan-reader-scenery/1.0 (static reading site build script)'

# crop: fractions of the source (left, top, right, bottom); window: local silk estimate in px at 1400 wide.
scenes = {
    'still': {'file': root / 'public' / 'fuchun-mountains.jpg', 'crop': (88 / 1280, 0, 1200 / 1280, 1), 'window': 0, 'floor': 8, 'span': 130, 'seal': 22},
    'snow': {'commons': 'File:Angler on a Wintry Lake, by Ma Yuan, 1195.jpg', 'crop': (0.02, 0.03, 0.97, 0.97), 'window': 180, 'floor': 26, 'span': 95, 'seal': 46, 'blur': 1.2},
    'wind': {'commons': 'File:郭熙窠石平远图轴.png', 'crop': (0.0, 0.2, 1.0, 0.94), 'window': 260, 'floor': 15, 'span': 110, 'seal': 46},
    'rain': {'commons': 'File:风雨归舟图轴.明.戴进绘.绢本浅设色.台北故宫博物院藏.tif', 'crop': (0.02, 0.34, 0.98, 0.985), 'window': 260, 'floor': 13, 'span': 115, 'seal': 58},
    'moon': {'commons': 'File:南宋 馬遠 月下賞梅圖 團扇-Viewing plum blossoms by moonlight MET DP160432.jpg', 'crop': (0.03, 0.05, 0.97, 0.97), 'window': 220, 'floor': 16, 'span': 118, 'seal': 46, 'oval': (0.1, 0.09, 0.9, 0.91)},
    'thunder': {'commons': 'File:南宋 米友仁 雲山圖 卷-Cloudy Mountains MET DP212993.jpg', 'crop': (0.02, 0.07, 0.745, 0.95), 'window': 0, 'floor': 13, 'span': 120, 'seal': 30},
}


def fetch(title):
    cache_dir.mkdir(exist_ok=True)
    target = cache_dir / (urllib.parse.quote(title, safe='')[:120] + '.jpg')
    if target.exists():
        return target
    query = urllib.parse.urlencode({'action': 'query', 'titles': title, 'prop': 'imageinfo', 'iiprop': 'url', 'iiurlwidth': 2000, 'format': 'json'})
    request = urllib.request.Request(f'https://commons.wikimedia.org/w/api.php?{query}', headers={'User-Agent': user_agent})
    page = next(iter(json.load(urllib.request.urlopen(request, timeout=30))['query']['pages'].values()))
    image_url = page['imageinfo'][0].get('thumburl') or page['imageinfo'][0]['url']
    time.sleep(3)
    with urllib.request.urlopen(urllib.request.Request(image_url, headers={'User-Agent': user_agent}), timeout=120) as response:
        target.write_bytes(response.read())
    time.sleep(3)
    return target


def silk_level(channel, window):
    """Estimate the bare silk brightness so stains and uneven ageing drop out of the mask."""
    if not window:
        histogram = channel.histogram()
        total, seen = sum(histogram), 0
        for value, count in enumerate(histogram):
            seen += count
            if seen >= total * 0.8:
                return Image.new('L', channel.size, value)
    scale = 8
    small = channel.resize((max(1, channel.width // scale), max(1, channel.height // scale)), Image.Resampling.BOX)
    size = max(3, (window // scale) | 1)
    return small.filter(ImageFilter.MaxFilter(size)).filter(ImageFilter.GaussianBlur(size)).resize(channel.size, Image.Resampling.BILINEAR)


def build(name, config):
    source = config.get('file') or fetch(config['commons'])
    image = Image.open(source).convert('RGB')
    left, top, right, bottom = config['crop']
    image = image.crop((round(left * image.width), round(top * image.height), round(right * image.width), round(bottom * image.height)))
    image.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
    red, green = image.getchannel('R'), image.getchannel('G')
    # Ink is dark in every channel; cinnabar seals and silk stay bright in red, so red keeps seals out.
    darkness = ImageChops.subtract(silk_level(red, config['window']), red.filter(ImageFilter.GaussianBlur(config.get('blur', 0.7))))
    floor, span = config['floor'], config['span']
    alpha = darkness.point(lambda value: round(255 * min(1, max(0, (value - floor) / span)) ** 0.9))
    seal = ImageChops.subtract(red, green).point(lambda value: 255 if value > config['seal'] else 0)
    alpha = ImageChops.subtract(alpha, seal.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(3)))

    width, height = alpha.size
    edge = Image.new('L', alpha.size)
    if config.get('oval'):
        oval_left, oval_top, oval_right, oval_bottom = config['oval']
        ImageDraw.Draw(edge).ellipse((width * oval_left, height * oval_top, width * oval_right, height * oval_bottom), fill=255)
        edge = edge.filter(ImageFilter.GaussianBlur(min(width, height) * 0.06))
    else:
        fx, ft, fb = width * 0.06, height * 0.08, height * 0.05
        edge.putdata([round(255 * max(0, min(1, x / fx, (width - 1 - x) / fx, y / ft, (height - 1 - y) / fb))) for y in range(height) for x in range(width)])
    alpha = ImageChops.multiply(alpha, edge)

    mask = Image.new('RGBA', alpha.size, (24, 28, 26, 0))
    mask.putalpha(alpha)
    output = output_dir / f'{name}.webp'
    mask.save(output, 'WEBP', quality=40, alpha_quality=45, method=6)
    print(f'{name}: {width}×{height}, aspect {width / height:.3f}, {output.stat().st_size / 1024:.0f} KiB')


output_dir.mkdir(exist_ok=True)
for scene_name in sys.argv[1:] or scenes:
    build(scene_name, scenes[scene_name])
