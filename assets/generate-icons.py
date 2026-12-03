"""Reproducible PNG assets, requires cairosvg. Android adaptive foreground is transparent."""
from pathlib import Path
import cairosvg
ROOT=Path(__file__).resolve().parent.parent
symbol=(ROOT/'assets/bike-symbol.svg').read_text().split('viewBox="0 0 108 108">',1)[1].rsplit('</svg>',1)[0]
def render(name,size,adaptive=False,maskable=False):
    background='' if adaptive else '<rect width="108" height="108" fill="#14532d"/>'
    # Native adaptive icon has a 66dp safe circle in its 108dp layer.
    # Legacy/PWA maskable icon has a 40%-radius safe circle. Same 60% symbol fits both.
    zoom=1 if adaptive or maskable else 1.28
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">{background}<g transform="translate(54 54) scale({zoom}) translate(-54 -54)">{symbol}</g></svg>'
    cairosvg.svg2png(bytestring=svg.encode(),write_to=str(ROOT/'public'/name),output_width=size,output_height=size)
for d,n in [('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)]:
    render(f'android-{d}.png',n)
    render(f'android-foreground-{d}.png',int(n*108/48),adaptive=True)
for size in [192,512]:
    render(f'icon-{size}.png',size)
    render(f'icon-maskable-{size}.png',size,maskable=True)
