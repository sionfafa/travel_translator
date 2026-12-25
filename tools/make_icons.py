#!/usr/bin/env python3
"""여행 번역기 앱 아이콘 생성 (PIL). icons/ 폴더에 PNG 4종을 만듭니다."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'icons')
os.makedirs(OUT, exist_ok=True)

FONT_KO = '/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf'
FONT_EN = '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'


def gradient(size, c1=(47, 91, 255), c2=(18, 181, 164)):
    y, x = np.ogrid[:size, :size]
    t = (x + y) / (2.0 * (size - 1))
    c1 = np.array(c1, dtype=float)
    c2 = np.array(c2, dtype=float)
    arr = c1[None, None, :] * (1 - t[..., None]) + c2[None, None, :] * t[..., None]
    # 위쪽 왼편에 은은한 하이라이트
    yy, xx = np.mgrid[0:size, 0:size]
    dist = np.sqrt((xx - size * 0.22) ** 2 + (yy - size * 0.14) ** 2) / (size * 0.8)
    glow = np.clip(1 - dist, 0, 1) ** 2 * 0.20
    arr = arr * (1 - glow[..., None]) + 255.0 * glow[..., None]
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGB')


def draw_art(img, size, scale=1.0):
    """512 기준 좌표 디자인을 size로 그립니다."""
    k = size / 512.0 * scale
    off = (size - 512 * k) / 2.0

    def P(x, y):
        return (off + x * k, off + y * k)

    draw = ImageDraw.Draw(img)

    # 1) 한국어 말풍선
    b1 = [P(60, 92), P(334, 292)]
    draw.rounded_rectangle(b1, radius=52 * k, fill=(255, 255, 255))
    draw.polygon([P(116, 280), P(196, 280), P(92, 362)], fill=(255, 255, 255))
    f_ko = ImageFont.truetype(FONT_KO, int(172 * k))
    ko_c = P(197, 186)
    draw.text(ko_c, '가', font=f_ko, fill=(30, 66, 214), anchor='mm', stroke_width=max(1, int(5 * k)), stroke_fill=(30, 66, 214))

    # 2) 영어 말풍선 (살짝 겹쳐 그림, 틸 테두리로 분리)
    draw.polygon([P(352, 392), P(428, 392), P(458, 456)], fill=(255, 255, 255), outline=None)
    b2 = [P(230, 232), P(452, 400)]
    draw.rounded_rectangle(b2, radius=44 * k, fill=(255, 255, 255), outline=(11, 143, 134), width=max(2, int(11 * k)))
    f_en = ImageFont.truetype(FONT_EN, int(150 * k))
    en_c = P(341, 314)
    draw.text(en_c, 'A', font=f_en, fill=(9, 118, 110), anchor='mm')

    # 작은 반짝임 점
    d = 9 * k
    cx, cy = P(428, 118)
    draw.ellipse([cx - d, cy - d, cx + d, cy + d], fill=(255, 255, 255))
    cx, cy = P(392, 86)
    d = 5 * k
    draw.ellipse([cx - d, cy - d, cx + d, cy + d], fill=(255, 255, 255))
    return img


def rounded_mask(size, radius):
    m = Image.new('L', (size, size), 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=255)
    return m


def make(size, *, rounded=True, scale=1.0, out_name='icon.png'):
    S = size * 2  # 2배로 그린 뒤 축소(안티에일리어싱)
    img = gradient(S)
    img = draw_art(img, S, scale)
    img = img.resize((size, size), Image.LANCZOS)
    if rounded:
        img = img.convert('RGBA')
        img.putalpha(rounded_mask(size, int(size * 0.225)))
    img.save(os.path.join(OUT, out_name), 'PNG', optimize=True)
    print('saved', out_name, img.size)


if __name__ == '__main__':
    make(512, rounded=True, scale=1.0, out_name='icon-512.png')
    make(192, rounded=True, scale=1.0, out_name='icon-192.png')
    make(512, rounded=False, scale=0.82, out_name='icon-maskable-512.png')
    make(180, rounded=False, scale=1.0, out_name='apple-touch-icon.png')
