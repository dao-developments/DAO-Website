"""The client's photos of 20 Dec 2026 (folder "Project Images/Website"), converted once from the originals.
WebP quality 90, converted to sRGB, never enlarged; only the Who We Are photo (12004 x 15000) is reduced, to 3200 px wide.
New file names throughout: img/hon/* also feeds the Awards page and the Grand Mosque hero, img/people/rasem-badran and
sami-al-sabbagh also feed Leadership and the menu.
Run from the repo root: python scripts/make-website-photos.py "<.../Project Images/Website>" """
import io, json, os, sys
from PIL import Image, ImageCms, ImageFilter, ImageOps

Image.MAX_IMAGE_PIXELS = None
SRC = sys.argv[1]
SRGB = ImageCms.createProfile('sRGB')

def load(rel):
    im = ImageOps.exif_transpose(Image.open(os.path.join(SRC, rel)))
    icc = im.info.get('icc_profile')
    if icc:
        prof = ImageCms.ImageCmsProfile(io.BytesIO(icc))
        print('  profile:', ImageCms.getProfileDescription(prof).strip())
        im = ImageCms.profileToProfile(im, prof, SRGB, outputMode='RGB')
    return im.convert('RGB')

def save(im, out, width=None, q=90):
    if width and width < im.width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    im.save(out, 'WEBP', quality=q, method=6)
    print(out, im.size, os.path.getsize(out) // 1024, 'KB')
    return im.size

# home honours: the sized copies Honours.tsx asks for, each cut from the original
HON = {
    'Qasr Al-Hokm Design.jpg': 'qasr-al-hokm',
    'Aga Khan Award for Architecture.jpg': 'aga-khan-award',
    '2007 International Awards for Liveable Communities — Gold Award.jpg': 'liveable-communities',
    'Islamic Architecture Award.jpg': 'al-kout-waterfront',
    'Tamayouz Lifetime Achievement Award.jpg': 'tamayouz-award',
    'ENR Global Best Projects.jpg': 'khorfakkan-amphitheatre',
    'Riyadh Municipality Award.jpg': 'riyadh-municipality-award',
    '2024 ENR International Design Rankings.jpg': 'enr-rankings-2024',
    'IAA Career Prize.jpg': 'iaa-career-prize',
    'Landscape Project of the Year.jpg': 'landscape-award-2026',
    'World Architecture 100.jpg': 'wa100-2026',
}
sizes = json.load(open('content/hon-sizes.json', encoding='utf8'))
for f, name in HON.items():
    im = load('Home Honours/' + f)
    sizes[f'img/hon/home/{name}.webp'] = list(save(im, f'public/img/hon/home/{name}.webp'))
    for w in (828, 1440, 2048, 2880):
        save(im, f'public/img/hon/home/{name}-{w}.webp', w)
json.dump(sizes, open('content/hon-sizes.json', 'w', encoding='utf8', newline='\n'), indent=1, ensure_ascii=False)

# people: the 14 Riyadh portraits; the founders' wide portraits for the People page
TEAM = {
    'Abdullah AlZubi': 'abdullah-zoubi', 'AHMAD SHARIF': 'ahmad-al-sharif', 'Alaa Bialy': 'alaa-bialy',
    'Bashar Jadallah': 'bashar-jadallah', 'Fawaz Shamma': 'fawaz-shamma', 'Hamza Al Sabbagh': 'hamza-al-sabbagh',
    'Hisham Awaje': 'hisham-awaji', 'Mai Ignaim': 'mai-ignaim', 'Mohamed El Hariri': 'mohammad-el-hariry',
    'Mohammad Al Waqad': 'mohammad-al-waqad', 'Mohammad Hweel': 'mohammad-hweel', 'Omar Sawalha': 'omar-sawalha',
    'Raed Allam': 'raed-allam', 'Salwa Al Sabbagh': 'salwa-al-sabbagh',
}
for f, name in TEAM.items():
    save(load(f'Team/Saudi Arabia/{f}.jpg'), f'public/img/people/{name}.webp')
# Team/Amman: Emad, Huda and Islam are the files of 17 Dec, already on the site
for f, name in {'Rasem Badran': 'rasem-badran-wide', 'Sami Al Sabbagh': 'sami-al-sabbagh-wide'}.items():
    save(load(f'Team/Founders/{f}.jpg'), f'public/img/people/{name}.webp')

# home: the statement's background (with its two pre-blurred copies, as scripts/make-blurs.mjs) and Construction Supervision
im = load('Main Images/Second Section background image.jpg')
save(im, 'public/img/statement-wall.webp', q=92)
sm = im.resize((1280, 720), Image.LANCZOS)
for r in (6, 10):
    save(sm.filter(ImageFilter.GaussianBlur(r * 1280 / 1440)), f'public/img/fx/statement-wall-b{r}.webp', q=80)
save(load('Main Images/Supervision.jpg'), 'public/img/in/dirriyah-governorate.webp')

# Who we are
im = load('Who We Are/Who We Are.jpg')
save(im, 'public/img/dao-leadership-2026.webp', 3200)
save(im, 'public/img/dao-leadership-2026-menu.webp', 1200)
