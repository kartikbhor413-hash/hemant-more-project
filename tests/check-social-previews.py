"""Validate static social previews and their local HTTP responses."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from urllib.request import urlopen
from urllib.parse import urlsplit
from io import BytesIO
from bs4 import BeautifulSoup
from PIL import Image

root = Path(__file__).resolve().parents[1]
class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
origin = f'http://127.0.0.1:{server.server_port}'
try:
    for page in [root/'index.html', *sorted((root/'villas').rglob('*.html'))]:
        soup = BeautifulSoup(page.read_text(encoding='utf8'), 'html.parser')
        def value(selector):
            tags = soup.select(selector)
            assert len(tags) == 1, (page, selector, len(tags))
            return tags[0]['content']
        image = value('meta[property="og:image"]')
        assert image == value('meta[property="og:image:secure_url"]') == value('meta[name="twitter:image"]')
        assert value('meta[property="og:image:type"]') == 'image/jpeg'
        assert value('meta[property="og:image:width"]') == '1200'
        assert value('meta[property="og:image:height"]') == '630'
        assert urlsplit(image).netloc == 'mangostay.in' and image.startswith('https://')
        assert value('meta[property="og:title"]') and value('meta[property="og:description"]')
        with urlopen(origin + urlsplit(image).path) as response:
            assert response.status == 200 and response.headers.get_content_type() == 'image/jpeg'
            data = response.read()
        with Image.open(BytesIO(data)) as im:
            assert im.format == 'JPEG' and im.size == (1200, 630)
            im.verify()
        print(page.relative_to(root), len(data), 'bytes')
finally:
    server.shutdown()
    server.server_close()
