"""Verify a fresh Reading Week export with the Python standard library."""
from pathlib import Path
import hashlib, sys
root = Path(__file__).resolve().parent
errors = []
count = 0
for manifest in sorted(root.glob('*.sha256')):
    for line in manifest.read_text('utf8').splitlines():
        sha, name = line.split('  ', 1)
        path = (root / name).resolve()
        if not path.is_relative_to(root) or not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != sha:
            errors.append(name)
        count += 1
if errors or not count:
    sys.exit('Missing or changed files\n' + '\n'.join(errors or ['No .sha256 manifests.']))
print('Verified', count, 'checksums.')
