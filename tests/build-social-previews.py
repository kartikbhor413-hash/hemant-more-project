from pathlib import Path
from PIL import Image, ImageOps, ImageFilter, ImageEnhance, ImageDraw
from bs4 import BeautifulSoup
import re, json

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets' / 'social'
OUT.mkdir(parents=True, exist_ok=True)
BASE = 'https://mangostay.in/'
manifest = ROOT / 'tests' / 'social-preview-sources.json'
sources = json.loads(manifest.read_text(encoding='utf8')) if manifest.exists() else {}
logo = Image.open(ROOT / 'assets/images/3350d1e193f25aeb6977.png').convert('RGBA')
logo = logo.crop(logo.getchannel('A').getbbox())
for page in sorted((ROOT / 'villas').rglob('*.html')):
    key = page.relative_to(ROOT / 'villas').as_posix()
    html = page.read_text(encoding='utf8')
    soup = BeautifulSoup(html, 'html.parser')
    tag = soup.select_one('meta[property="og:image"]')
    if not tag:
        continue
    if key not in sources:
        sources[key] = tag['content'].removeprefix(BASE)
    source = ROOT / sources[key]
    with Image.open(source) as original:
        im = ImageOps.exif_transpose(original).convert('RGB')
        if im.width / im.height < 1.45:
            bg = ImageOps.fit(im, (1200, 630), method=Image.Resampling.LANCZOS)
            bg = ImageEnhance.Brightness(bg.filter(ImageFilter.GaussianBlur(32))).enhance(0.62)
            fg = ImageOps.contain(im, (1200, 630), method=Image.Resampling.LANCZOS)
            bg.paste(fg, ((1200-fg.width)//2, (630-fg.height)//2))
            result = bg
        else:
            result = ImageOps.fit(im, (1200, 630), method=Image.Resampling.LANCZOS)
        slug = key.removesuffix('.html').replace('/', '-')
        # A dark backing keeps the white logo legible on bright photographs.
        mark = ImageOps.contain(logo, (205, 105), method=Image.Resampling.LANCZOS)
        overlay = Image.new('RGBA', result.size)
        draw = ImageDraw.Draw(overlay)
        x, y = 28, 630 - mark.height - 48
        draw.rounded_rectangle((x, y, x + mark.width + 32, y + mark.height + 24),
                               radius=12, fill=(11, 16, 22, 215))
        overlay.alpha_composite(mark, (x + 16, y + 12))
        result = Image.alpha_composite(result.convert('RGBA'), overlay).convert('RGB')
        dest = OUT / (slug + '-logo-v1.jpg')
        result.save(dest, 'JPEG', quality=86, optimize=True, progressive=False)
    url = BASE + dest.relative_to(ROOT).as_posix()
    def update_image_tag(match):
        return re.sub(r'content="[^"]*"', f'content="{url}"', match[0])
    html = re.sub(r'<meta\b[^>]*(?:property="og:image"|property="og:image:secure_url"|name="twitter:image")[^>]*>', update_image_tag, html)
    if 'property="og:image:width"' not in html:
        extra = '\n'.join([
            f'<meta property="og:image:secure_url" content="{url}"/>',
            '<meta property="og:image:type" content="image/jpeg"/>',
            '<meta property="og:image:width" content="1200"/>',
            '<meta property="og:image:height" content="630"/>'
        ])
        html = re.sub(r'(<meta\b[^>]*property="og:image"[^>]*>)', lambda m: m[1]+'\n'+extra, html, count=1)
    page.write_text(html, encoding='utf8')
manifest.write_text(json.dumps(sources, indent=2)+'\n', encoding='utf8')
