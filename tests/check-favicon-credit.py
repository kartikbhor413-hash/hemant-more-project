"""Check the search favicon and developer credit on every page."""
from pathlib import Path
from bs4 import BeautifulSoup
from PIL import Image
root = Path(__file__).resolve().parents[1]
with Image.open(root/'favicon.png') as icon:
    assert icon.size == (512, 512) and icon.format == 'PNG'
with Image.open(root/'favicon.ico') as icon:
    assert (48, 48) in icon.ico.sizes()
for page in [root/'index.html', *sorted((root/'villas').rglob('*.html'))]:
    soup = BeautifulSoup(page.read_text(encoding='utf8'), 'html.parser')
    icons = {x.get('href') for x in soup.select('link[rel~="icon"]')}
    assert icons == {'/favicon.png', '/favicon.ico'}, (page, icons)
    credit = soup.select('footer .developer-credit')
    assert len(credit) == 1 and 'Kartik Bhor' in credit[0].get_text()
    assert credit[0].a['href'] == 'mailto:kartikbhor413@gmail.com'
    assert soup.select_one('link[href="/assets/css/developer-credit.css"]')
    print('PASS', page.relative_to(root))
