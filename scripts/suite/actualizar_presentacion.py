"""Actualiza la presentacion SuitePDF: logo, imagen Monomeros y slide offline."""

from __future__ import annotations

import shutil
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN
from pptx.util import Emu, Pt

SRC = Path(r"D:\MOSTWANTED\Escritorio\SuitePDF – Herramienta PDF interna.pptx")
BACKUP = Path(r"D:\MOSTWANTED\Escritorio\SuitePDF – Herramienta PDF interna_bkp.pptx")
LOGO = Path(r"D:\Proyectos_UE5\SuitePDF\.mcv\Logo_MCV.png")
BRAND = Path(r"D:\Proyectos_UE5\SuitePDF\.mcv\WhatsApp Image 2026-11-05 at 3.59.32 PM.jpeg")
FONDO = Path(r"D:\Proyectos_UE5\SuitePDF\.mcv\Fondo1.jpeg")

GREEN = RGBColor(0x80, 0xBC, 0x00)
CREAM = RGBColor(0xF6, 0xF4, 0xF0)
DARK = RGBColor(0x19, 0x34, 0x1A)
MUTED = RGBColor(0xD6, 0xD1, 0xCA)
CARD_BG = RGBColor(0x24, 0x42, 0x28)
CARD_LINE = RGBColor(0x3A, 0x5A, 0x3C)


def send_to_back(shape) -> None:
    tree = shape._element.getparent()
    tree.remove(shape._element)
    tree.insert(2, shape._element)


def add_text(
    slide,
    left,
    top,
    width,
    height,
    text: str,
    *,
    size: int = 18,
    bold: bool = False,
    color=CREAM,
    align=PP_ALIGN.LEFT,
):
    box = slide.shapes.add_textbox(left, top, width, height)
    tf = box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    run.font.name = "Open Sans"
    return box


def main() -> None:
    if not BACKUP.exists():
        shutil.copy2(SRC, BACKUP)

    prs = Presentation(str(SRC))
    sw, sh = prs.slide_width, prs.slide_height

    # --- Portada: logo + imagen SuitePDF MONOMEROS ---
    s1 = prs.slides[0]
    brand_pic = s1.shapes.add_picture(
        str(BRAND), Emu(6400000), Emu(850000), width=Emu(5200000), height=Emu(5200000)
    )
    logo_pic = s1.shapes.add_picture(str(LOGO), Emu(812800), Emu(420000), width=Emu(2600000))
    send_to_back(brand_pic)
    send_to_back(logo_pic)

    for shape in s1.shapes:
        if not shape.has_text_frame:
            continue
        text = shape.text_frame.text.strip()
        if text.startswith("Herramienta interna"):
            shape.width = Emu(5200000)
            shape.left = Emu(812800)
        if text == "SuitePDF":
            shape.width = Emu(5200000)
        if text.startswith("MONÓMEROS"):
            shape.width = Emu(5200000)

    # --- Nueva diapositiva: componentes offline ---
    blank = prs.slide_layouts[6] if len(prs.slide_layouts) > 6 else prs.slide_layouts[-1]
    offline = prs.slides.add_slide(blank)

    bg = offline.shapes.add_shape(MSO_SHAPE.RECTANGLE, Emu(0), Emu(0), sw, sh)
    bg.fill.solid()
    bg.fill.fore_color.rgb = DARK
    bg.line.fill.background()
    send_to_back(bg)

    add_text(
        offline,
        Emu(812800),
        Emu(650000),
        Emu(9000000),
        Emu(500000),
        "Componentes offline",
        size=32,
        bold=True,
        color=GREEN,
    )
    add_text(
        offline,
        Emu(812800),
        Emu(1250000),
        Emu(10500000),
        Emu(500000),
        "Van empaquetados en la imagen. El navegador los descarga del servidor interno "
        "y procesa el PDF en el equipo del usuario, sin internet.",
        size=15,
        color=CREAM,
    )

    # Mini imagen de marca SuitePDF (fondo institucional de la app)
    offline.shapes.add_picture(str(FONDO), Emu(9800000), Emu(550000), width=Emu(1800000))

    cards = [
        ("PyMuPDF", "Unir, dividir, editar, firmar y metadatos."),
        ("Ghostscript", "Comprimir y rasterizar PDF."),
        ("CoherentPDF", "Operaciones PDF avanzadas (cpdf)."),
        ("OCR", "Reconocer texto en español e inglés."),
        ("LibreOffice", "Convertir Word, Excel e imágenes."),
        ("PDF.js", "Visualizar el documento en el navegador."),
    ]
    card_w, card_h = Emu(3400000), Emu(1450000)
    gap_x, gap_y = Emu(200000), Emu(180000)
    start_x, start_y = Emu(812800), Emu(1950000)

    for i, (title, desc) in enumerate(cards):
        row, col = divmod(i, 3)
        x = start_x + col * (card_w + gap_x)
        y = start_y + row * (card_h + gap_y)
        card = offline.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, card_w, card_h)
        card.fill.solid()
        card.fill.fore_color.rgb = CARD_BG
        card.line.color.rgb = CARD_LINE
        add_text(
            offline,
            x + Emu(180000),
            y + Emu(220000),
            card_w - Emu(360000),
            Emu(350000),
            title,
            size=18,
            bold=True,
            color=GREEN,
        )
        add_text(
            offline,
            x + Emu(180000),
            y + Emu(620000),
            card_w - Emu(360000),
            Emu(650000),
            desc,
            size=14,
            color=MUTED,
        )

    # Mover la nueva diapositiva justo despues de "Como funciona" (indice 3)
    sld_id_lst = prs.slides._sldIdLst
    sld_id = sld_id_lst[-1]
    sld_id_lst.remove(sld_id)
    sld_id_lst.insert(3, sld_id)

    # Logo pequeño en el resto de diapositivas (excepto portada)
    for idx, slide in enumerate(prs.slides):
        if idx == 0:
            continue
        slide.shapes.add_picture(str(LOGO), Emu(10350000), Emu(260000), width=Emu(1400000))

    prs.save(str(SRC))
    print(f"OK {SRC}")
    print(f"slides={len(prs.slides)}")
    for i, slide in enumerate(prs.slides, 1):
        titles = []
        for shape in slide.shapes:
            if shape.has_text_frame and shape.text_frame.text.strip():
                titles.append(shape.text_frame.text.strip().split("\n")[0][:50])
        print(f"{i}: {' / '.join(titles[:3])}")


if __name__ == "__main__":
    main()
