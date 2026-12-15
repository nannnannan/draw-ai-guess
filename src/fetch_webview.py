"""Restore the pinned WebView2 SDK for a Windows build, without installing it."""
from pathlib import Path
import argparse
import hashlib
import io
import urllib.request
import zipfile

VERSION = '1.0.2903.40'
SHA256 = 'ef128016dd1e51c59178c827ed5b8aa3322c57afa8675d930f8109505542ad74'
BASE = Path(__file__).resolve().parents[1] / '.artifacts' / 'draw-sdk'
MEMBERS = (
    'lib/net462/Microsoft.Web.WebView2.Core.dll',
    'lib/net462/Microsoft.Web.WebView2.WinForms.dll',
    'runtimes/win-x64/native/WebView2Loader.dll',
    'LICENSE.txt',
)


def restore(source=None):
    package = f'microsoft.web.webview2.{VERSION}.nupkg'
    cached = BASE / package
    if source:
        data = source.read_bytes()
    elif cached.exists() and hashlib.sha256(cached.read_bytes()).hexdigest() == SHA256:
        data = cached.read_bytes()
    else:
        url = f'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/{VERSION}/{package}'
        with urllib.request.urlopen(url, timeout=60) as response:
            data = response.read(16 * 1024 * 1024)
    if hashlib.sha256(data).hexdigest() != SHA256:
        raise SystemExit('Unexpected WebView2 package checksum. Nothing was installed.')
    BASE.mkdir(parents=True, exist_ok=True)
    cached.write_bytes(data)
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        for member in MEMBERS:
            target = BASE / 'sdk' / member
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(archive.read(member))
    print('WebView2 SDK', VERSION, 'verified and ready.')


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('package', type=Path, nargs='?', help='Optional local .nupkg file')
    restore(cli.parse_args().package)
