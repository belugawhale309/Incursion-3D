"""Build the Glass document, web transport and downloadable HTML file."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json, subprocess, hashlib, re

root = Path(__file__).resolve().parents[1]
native = root / 'apple' / 'Incursion'
# Serve the source as text to preserve its bytes on hosts that inject scripts into HTML.
dest = root / 'docs' / 'Incursion-Glass.txt'
subprocess.run(['node', str(root/'tools/trace.cjs')], cwd=root, check=True)
with TemporaryDirectory() as tmp:
    page = Path(tmp) / 'Incursion-Glass-Cinema.html'
    subprocess.run(['node', str(root/'tools/offline.cjs'), str(page)], cwd=root, check=True)
    data = page.read_bytes()
    assert len(json.loads((native/'Cues.json').read_bytes())) == 28
    assert b'window.GlassStudio' in data and b'glass-doc:' in data
    assert data.count(b'data:audio/mpeg;base64,') == 5
    assert b'Allow JavaScript' in data and b'Incursion-Glass-Cinema.html' not in data
    assert len(data) <= 12 * 1024 * 1024
    data.decode('utf-8', errors='strict')
    digest = hashlib.sha256(data).hexdigest()
    home = dest.parent / 'index.html'
    host, count = re.subn(r'data-sha256="[a-f0-9]*"', f'data-sha256="{digest}"', home.read_text())
    assert count == 1
    home.write_text(host)
    dest.write_bytes(data)
    (root/'Incursion-Glass-Cinema.html').write_bytes(data)
    print('Glass HTML Studio document built.', dest.name, dest.stat().st_size, 'bytes')

# Give cached pages a consistent generation of main and worker modules.
# The packer strips the suffixes before embedding, so another build is stable.
def stamp(text):
    return re.sub(r'([\w.-]+\.(?:js|css|txt))(?:\?v=[0-9a-f]+)?(?=["\x27])',
                  lambda m: m[1] + '?v=' + digest[:12], text)

for filename in ('index.html', 'worker.js', 'app.js'):
    path = dest.parent / filename
    path.write_text(stamp(path.read_text()))
