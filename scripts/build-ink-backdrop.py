from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

root = Path(__file__).resolve().parents[1]
source = root / 'public' / 'fuchun-mountains.jpg'
output = root / 'public' / 'ink-landscape.webp'

# Keep the painted silk only: the left mount carries a later inscription, the right edge is brocade.
painting = Image.open(source).convert('RGB').crop((88, 0, 1200, 684))
# The red channel keeps ink dark while cinnabar seals and silk stay light, so seals drop out of the mask.
red = painting.getchannel('R').filter(ImageFilter.GaussianBlur(0.7))
paper_level, ink_level = 176, 46


def ink_alpha(value):
    strength = (paper_level - value) / (paper_level - ink_level)
    return round(255 * min(1, max(0, strength)) ** 0.85)


alpha = red.point(ink_alpha)
# Cinnabar seal outlines still read as faint ink; drop anything noticeably redder than it is green.
seal = ImageChops.subtract(painting.getchannel('R'), painting.getchannel('G')).point(lambda value: 255 if value > 22 else 0)
seal = seal.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(3))
alpha = ImageChops.subtract(alpha, seal)
width, height = alpha.size
feather = Image.new('L', alpha.size)
edge_x, edge_top, edge_bottom = width * 0.06, height * 0.1, height * 0.04
feather.putdata([
    round(255 * min(1, x / edge_x, (width - 1 - x) / edge_x, y / edge_top, (height - 1 - y) / edge_bottom))
    for y in range(height) for x in range(width)
])
alpha = Image.composite(alpha, Image.new('L', alpha.size), feather)

mask = Image.new('RGBA', alpha.size, (24, 28, 26, 0))
mask.putalpha(alpha)
mask.save(output, 'WEBP', quality=72, alpha_quality=70, method=6)
print(f'Generated {output.name}: {width}×{height}, {output.stat().st_size / 1024:.0f} KiB')
