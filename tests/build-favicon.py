"""Build the stable, square Mango Stay search and browser icons."""
from pathlib import Path
from PIL import Image, ImageOps
root = Path(__file__).resolve().parents[1]
logo = Image.open(root/'assets/images/3350d1e193f25aeb6977.png').convert('RGBA')
alpha = logo.getchannel('A')
box = alpha.point(lambda v: 255 if v > 32 else 0).getbbox()
logo = logo.crop(box)
icon = Image.new('RGBA', (512, 512), '#0b1016')
mark = ImageOps.contain(logo, (464, 400), method=Image.Resampling.LANCZOS)
icon.alpha_composite(mark, ((512-mark.width)//2, (512-mark.height)//2))
icon.convert('RGB').save(root/'favicon.png', optimize=True)
icon.save(root/'favicon.ico', sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])
