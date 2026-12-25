"""Run before publishing code changes: python tools/stamp.py
Adds a version to every CSS and JS link, so browsers never mix old and new files."""
import glob, hashlib, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
files = sorted(glob.glob("css/*.css") + glob.glob("js/**/*.js", recursive=True))
version = hashlib.sha256(b"".join(open(f, "rb").read() for f in files)).hexdigest()[:8]
for page in glob.glob("*.html"):
    with open(page, encoding="utf8") as f:
        html = f.read()
    html = re.sub(r'((?:href|src)="(?:css|js)/[^"?]+)(?:\?v=\w+)?"', rf'\1?v={version}"', html)
    with open(page, "w", encoding="utf8", newline="\n") as f:
        f.write(html)
print("version", version)
