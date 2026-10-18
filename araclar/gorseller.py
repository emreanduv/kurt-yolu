"""Kurt Yolu ikon, açılış ekranı ve Google Play öne çıkan görselini üretir.
Piksel çizimler src/sprites.js içindeki haritalardan okunur.
Kullanım:  python3 araclar/gorseller.py
"""
import re, math, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

KOK = os.path.join(os.path.dirname(__file__), '..')
src = open(os.path.join(KOK, 'src/sprites.js'), encoding='utf-8').read()
PALET = dict(re.findall(r"^\s+(\w): '(#[0-9a-fA-F]{6})'", src, re.M))
HARITA = {ad: re.findall(r"'([^']*)'", govde) for ad, govde in re.findall(r"const (\w+) = \[\n(.*?)\];", src, re.S)}

def piksel(ad, olcek, ayna=False, renk=None):
    h = HARITA[ad]; W, H = len(h[0]), len(h)
    im = Image.new('RGBA', (W * olcek, H * olcek), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for y, satir in enumerate(h):
        for x, ch in enumerate(satir):
            if ch == '.' or ch not in PALET: continue
            c = PALET[ch]
            if renk and ch in 'gGw': c = renk.get(ch, c)
            xx = (W - 1 - x) if ayna else x
            d.rectangle([xx * olcek, y * olcek, xx * olcek + olcek - 1, y * olcek + olcek - 1], fill=c)
    return im

def gok(w, h, ust=(11, 15, 36), alt=(59, 38, 20)):
    im = Image.new('RGB', (w, h))
    d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / (h - 1)
        d.line([(0, y), (w, y)], fill=tuple(int(ust[i] + (alt[i] - ust[i]) * t) for i in range(3)))
    return im

def yildiz(im, n, ymax, tohum=7):
    import random
    r = random.Random(tohum); d = ImageDraw.Draw(im)
    w = im.width
    for _ in range(n):
        x, y, s = r.randint(0, w), r.randint(0, ymax), r.choice([2, 3, 4]) * w // 1024
        d.rectangle([x, y, x + s, y + s], fill=(255, 255, 255, r.randint(120, 255)))

def ay(im, x, y, r):
    d = ImageDraw.Draw(im)
    d.ellipse([x - r, y - r, x + r, y + r], fill=(243, 230, 200))

def daglar(im, taban, olcek):
    d = ImageDraw.Draw(im); w = im.width
    d.polygon([(-0.1 * w, taban), (0.25 * w, taban - 0.32 * olcek), (0.6 * w, taban)], fill=(29, 34, 56))
    d.polygon([(0.3 * w, taban), (0.68 * w, taban - 0.42 * olcek), (1.1 * w, taban)], fill=(29, 34, 56))
    tx, ty = 0.68 * w, taban - 0.42 * olcek
    d.polygon([(tx, ty), (tx - 0.06 * olcek, ty + 0.09 * olcek), (tx + 0.06 * olcek, ty + 0.09 * olcek)], fill=(223, 230, 239))

AKBORU = {'g': '#d9dde3', 'G': '#f4f6fa', 'w': '#ffffff'}

def binekli(olcek, ak=False):
    """Temür, Bozbörü'nün sırtında."""
    kurt = piksel('KURT', olcek, ayna=True, renk=AKBORU if ak else None)
    temur = piksel('TEMUR', int(olcek * 0.95))
    W = kurt.width; H = kurt.height + int(temur.height * 0.62)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    im.alpha_composite(kurt, (0, H - kurt.height))
    im.alpha_composite(temur, (int(W * 0.40) - temur.width // 2, 0))
    return im

def ikon(on_plan=False):
    S = 1024
    if on_plan:
        im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
        b = binekli(22, ak=True)
        im.alpha_composite(b, ((S - b.width) // 2, (S - b.height) // 2 + 20))
        return im
    im = gok(S, S, (13, 17, 40), (42, 28, 16)).convert('RGBA')
    yildiz(im, 70, 560)
    ay(im, 760, 250, 120)
    daglar(im, 840, 1024)
    d = ImageDraw.Draw(im)
    d.ellipse([-200, 760, 1224, 1200], fill=(36, 23, 12))
    b = binekli(26, ak=True)
    im.alpha_composite(b, ((S - b.width) // 2, 840 - b.height + 30))
    return im

def font(boyut):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, boyut)
    return ImageFont.load_default()

def splash():
    S = 2732
    im = gok(S, S, (11, 15, 36), (18, 13, 8)).convert('RGBA')
    yildiz(im, 160, 1400, 3)
    ay(im, 1950, 700, 180)
    b = binekli(34, ak=False)
    im.alpha_composite(b, ((S - b.width) // 2, 1450 - b.height))
    d = ImageDraw.Draw(im)
    f = font(230)
    t = 'KURT YOLU'
    w = d.textlength(t, font=f)
    d.text(((S - w) / 2, 1560), t, font=f, fill=(246, 211, 122))
    f2 = font(70)
    t2 = 'Bir Mr. Anduv! yapımıdır.'
    d.text(((S - d.textlength(t2, font=f2)) / 2, 1860), t2, font=f2, fill=(224, 168, 58))
    return im

def feature():
    W, H = 1024, 500
    im = gok(W, H, (13, 17, 40), (59, 38, 20)).convert('RGBA')
    yildiz(im, 60, 300, 11)
    ay(im, 900, 90, 46)
    daglar(im, 430, 500)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 420, W, H], fill=(36, 23, 12))
    b = binekli(9, ak=True)
    im.alpha_composite(b, (600, 430 - b.height))
    for i, (ad, x) in enumerate([('TULPAR', 830), ('TEPEGOZ', 60)]):
        s = piksel(ad, 6)
        im.alpha_composite(s, (x, 430 - s.height))
    f = font(84); d.text((210, 90), 'KURT YOLU', font=f, fill=(246, 211, 122), stroke_width=4, stroke_fill=(36, 23, 12))
    f2 = font(34); d.text((240, 190), 'Temür ile Bozbörü', font=f2, fill=(243, 230, 200))
    return im

os.makedirs(os.path.join(KOK, 'assets'), exist_ok=True)
os.makedirs(os.path.join(KOK, 'store'), exist_ok=True)
ikon().convert('RGB').save(os.path.join(KOK, 'assets/icon-only.png'))
ikon(True).save(os.path.join(KOK, 'assets/icon-foreground.png'))
ikon().convert('RGB').resize((512, 512), Image.LANCZOS).save(os.path.join(KOK, 'store/play-icon-512.png'))
sp = splash(); sp.convert('RGB').save(os.path.join(KOK, 'assets/splash.png')); sp.convert('RGB').save(os.path.join(KOK, 'assets/splash-dark.png'))
feature().convert('RGB').save(os.path.join(KOK, 'assets/feature-graphic.png'))
print('tamam')
