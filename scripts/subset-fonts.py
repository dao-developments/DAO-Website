"""Cut Montserrat down to the Latin characters the site uses (Google Fonts' 'latin' range).
The full files also carry Cyrillic and Vietnamese, which this site never shows. Run once: python scripts/subset-fonts.py
Keeps every OpenType feature (kerning, ligatures), so text sets exactly as before. Originals go to src/fonts/full/."""
import os, shutil
from fontTools import subset

RANGES = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
src = 'src/fonts'
os.makedirs(f'{src}/full', exist_ok=True)
for w in (400, 500, 600, 700):
    f = f'{src}/mont-{w}.woff2'; full = f'{src}/full/mont-{w}.woff2'
    if not os.path.exists(full): shutil.copy(f, full)
    subset.main([full, f'--unicodes={RANGES}', '--layout-features=*', '--flavor=woff2', f'--output-file={f}'])
    print(f, os.path.getsize(full), '->', os.path.getsize(f))
