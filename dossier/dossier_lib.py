# -*- coding: utf-8 -*-
"""Motore di impaginazione del dossier "Euro Digitale — Il Dossier Completo" (ReportLab).
Il testo sta in contenuto.py; qui ci sono stili, riquadri, tabelle e pagine."""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_JUSTIFY, TA_LEFT, TA_CENTER
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table,
                                TableStyle, PageBreak, KeepTogether, CondPageBreak, NextPageTemplate,
                                HRFlowable, Flowable)

BG = HexColor('#0D0D0D'); TEXT = HexColor('#F0F0F0'); MUTED = HexColor('#A9A9A9')
ORANGE = HexColor('#F7931A'); GREEN = HexColor('#22D3A0'); RED = HexColor('#E74C3C')
PANEL = HexColor('#171717'); PANEL2 = HexColor('#121212'); GRID = HexColor('#2C2C2C')
RED_BG = HexColor('#241211')
W, H = A4
MX = 18 * mm

FONT_DIRS = [
    os.path.dirname(os.path.abspath(__file__)),
    '/usr/share/fonts/truetype/dejavu', '/Library/Fonts', os.path.expanduser('~/Library/Fonts'),
    '/Users/michelebottai/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/libreoffice-headless/libreoffice/LibreOfficeDev.app/Contents/Resources/fonts/truetype',
    '/System/Library/Fonts/Supplemental',
]
def _font(name):
    for d in FONT_DIRS:
        p = os.path.join(d, name)
        if os.path.exists(p):
            return p
    raise SystemExit('Font non trovato: %s (copia i DejaVu accanto allo script)' % name)

pdfmetrics.registerFont(TTFont('DV', _font('DejaVuSans.ttf')))
pdfmetrics.registerFont(TTFont('DV-B', _font('DejaVuSans-Bold.ttf')))
pdfmetrics.registerFont(TTFont('DV-I', _font('DejaVuSans-Oblique.ttf')))
pdfmetrics.registerFont(TTFont('DV-BI', _font('DejaVuSans-BoldOblique.ttf')))
pdfmetrics.registerFontFamily('DV', normal='DV', bold='DV-B', italic='DV-I', boldItalic='DV-BI')

def S(name, **kw):
    base = dict(fontName='DV', fontSize=8.6, leading=13.2, textColor=TEXT, alignment=TA_JUSTIFY)
    base.update(kw)
    return ParagraphStyle(name, **base)

ST = {
    'p': S('p', spaceAfter=6),
    'pl': S('pl', alignment=TA_LEFT, spaceAfter=6),
    'h2': S('h2', fontName='DV-B', fontSize=10.6, leading=14, textColor=ORANGE, alignment=TA_LEFT,
            spaceBefore=9, spaceAfter=5, keepWithNext=1),
    'h3': S('h3', fontName='DV-B', fontSize=9.2, leading=13, textColor=TEXT, alignment=TA_LEFT,
            spaceBefore=6, spaceAfter=3, keepWithNext=1),
    'chnum': S('chnum', fontName='DV-B', fontSize=24, leading=28, textColor=ORANGE, alignment=TA_LEFT, keepWithNext=1),
    'chtitle': S('chtitle', fontName='DV-B', fontSize=13.2, leading=17, textColor=TEXT, alignment=TA_LEFT,
                 spaceAfter=7, keepWithNext=1),
    'bul': S('bul', leftIndent=13, bulletIndent=0, spaceAfter=3.2, alignment=TA_LEFT, bulletFontName='DV', bulletFontSize=7, bulletColor=ORANGE),
    'act_t': S('act_t', fontName='DV-B', fontSize=9, leading=13, textColor=GREEN, alignment=TA_LEFT,
               spaceBefore=5, spaceAfter=1, keepWithNext=1),
    'act': S('act', leftIndent=13, spaceAfter=3, alignment=TA_LEFT),
    'cell': S('cell', fontSize=7.7, leading=10.6, alignment=TA_LEFT),
    'cellh': S('cellh', fontName='DV-B', fontSize=7.8, leading=10.6, textColor=ORANGE, alignment=TA_LEFT),
    'cellb': S('cellb', fontName='DV-B', fontSize=7.7, leading=10.6, alignment=TA_LEFT),
    'cellg': S('cellg', fontSize=7.7, leading=10.6, textColor=GREEN, alignment=TA_LEFT),
    'boxt': S('boxt', fontName='DV-B', fontSize=9, leading=12.5, textColor=RED, alignment=TA_LEFT, spaceAfter=0),
    'boxp': S('boxp', fontSize=8.3, leading=12.6, spaceAfter=0),
    'note': S('note', fontSize=7.2, leading=10.4, textColor=MUTED, alignment=TA_LEFT, spaceAfter=5),
    'quote': S('quote', fontName='DV-I', fontSize=9.4, leading=14, textColor=TEXT, alignment=TA_LEFT,
               leftIndent=10, spaceBefore=4, spaceAfter=8),
    'toc1': S('toc1', fontName='DV-B', fontSize=9.4, leading=14, textColor=TEXT, alignment=TA_LEFT, spaceBefore=4),
    'toc2': S('toc2', fontSize=8.2, leading=12, textColor=MUTED, alignment=TA_LEFT, leftIndent=14),
    'tag': S('tag', fontName='DV-B', fontSize=7.4, leading=10, textColor=GREEN, alignment=TA_LEFT, spaceAfter=2, keepWithNext=1),
}

# ---------- flowable helpers ----------
def p(t): return Paragraph(t, ST['p'])
def h2(t): return Paragraph(t, ST['h2'])
def h3(t): return Paragraph(t, ST['h3'])
def note(t): return Paragraph(t, ST['note'])
def tag(t): return Paragraph(t, ST['tag'])
def sp(n=4): return Spacer(1, n)
def bullets(items, sym='▶'):
    return [Paragraph(i, ST['bul'], bulletText=sym) for i in items]
def actions(items):
    out = []
    for title, body in items:
        out.append(Paragraph('➤ ' + title, ST['act_t']))
        out.append(Paragraph(body, ST['act']))
    return out
def quote(t):
    return Table([[Paragraph(t, ST['quote'])]], colWidths=[W - 2 * MX], style=TableStyle([
        ('LINEBEFORE', (0, 0), (0, -1), 2.2, ORANGE), ('LEFTPADDING', (0, 0), (-1, -1), 8),
        ('TOPPADDING', (0, 0), (-1, -1), 2), ('BOTTOMPADDING', (0, 0), (-1, -1), 2)]))

def chapter(num, title):
    return [CondPageBreak(62 * mm), Paragraph(num, ST['chnum']),
            HRFlowable(width='100%', thickness=1.1, color=ORANGE, spaceBefore=1, spaceAfter=6),
            Paragraph(title, ST['chtitle'])]

def box(title, paras, kind='risk'):
    col = RED if kind == 'risk' else ORANGE
    bgc = RED_BG if kind == 'risk' else PANEL
    rows = [[Paragraph('⚠ ' + title, ParagraphStyle('bt', parent=ST['boxt'], textColor=col))]]
    for t in paras:
        rows.append([Paragraph(t, ST['boxp'])])
    n = len(rows)
    t = Table(rows, colWidths=[W - 2 * MX])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), bgc), ('BOX', (0, 0), (-1, -1), 0.7, col),
        ('LINEBEFORE', (0, 0), (0, -1), 3.4, col),
        ('LEFTPADDING', (0, 0), (-1, -1), 11), ('RIGHTPADDING', (0, 0), (-1, -1), 10),
        ('TOPPADDING', (0, 0), (-1, -1), 2.5), ('BOTTOMPADDING', (0, 0), (-1, -1), 2.5),
        ('TOPPADDING', (0, 0), (-1, 0), 8), ('BOTTOMPADDING', (0, 0), (-1, 0), 4),
        ('BOTTOMPADDING', (0, n - 1), (-1, n - 1), 9),
    ]))
    est = sum(len(x) for x in paras) / 112.0 * 12.6 + 40
    out = [Spacer(1, 5), t, Spacer(1, 8)]
    return [KeepTogether(out)] if est < 330 else out

def table(header, rows, widths, title=None, first_bold=False, green_col=None):
    """Tabella intera (mai spezzata se sta in pagina); testo sempre dentro le celle."""
    data = [[Paragraph(h, ST['cellh']) for h in header]]
    for r in rows:
        line = []
        for i, c in enumerate(r):
            stl = 'cellb' if (first_bold and i == 0) else ('cellg' if green_col is not None and i == green_col else 'cell')
            line.append(Paragraph(c, ST[stl]))
        data.append(line)
    tw = W - 2 * MX
    cw = [tw * w for w in widths]
    t = Table(data, colWidths=cw, repeatRows=1)
    style = [('BACKGROUND', (0, 0), (-1, 0), HexColor('#1E1E1E')), ('LINEBELOW', (0, 0), (-1, 0), 1, ORANGE),
             ('GRID', (0, 1), (-1, -1), 0.4, GRID), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
             ('LEFTPADDING', (0, 0), (-1, -1), 5), ('RIGHTPADDING', (0, 0), (-1, -1), 5),
             ('TOPPADDING', (0, 0), (-1, -1), 4), ('BOTTOMPADDING', (0, 0), (-1, -1), 4)]
    for i in range(1, len(data)):
        style.append(('BACKGROUND', (0, i), (-1, i), PANEL if i % 2 else PANEL2))
    t.setStyle(TableStyle(style))
    items = ([Paragraph(title, ST['h3'])] if title else []) + [t, Spacer(1, 8)]
    return [KeepTogether(items)]

# ---------- pagine ----------
class Doc(BaseDocTemplate):
    def __init__(self, fn, **kw):
        BaseDocTemplate.__init__(self, fn, pagesize=A4, leftMargin=MX, rightMargin=MX,
                                 topMargin=20 * mm, bottomMargin=17 * mm, **kw)
        body = Frame(MX, 17 * mm, W - 2 * MX, H - 37 * mm, id='body', leftPadding=0, rightPadding=0,
                     topPadding=0, bottomPadding=0)
        cover = Frame(MX, 30 * mm, W - 2 * MX, H - 60 * mm, id='cover', leftPadding=0, rightPadding=0,
                      topPadding=0, bottomPadding=0)
        self.addPageTemplates([PageTemplate(id='cover', frames=[cover], onPage=self.draw_cover),
                               PageTemplate(id='body', frames=[body], onPage=self.draw_page)])
    @staticmethod
    def _bg(c):
        c.setFillColor(BG); c.rect(0, 0, W, H, stroke=0, fill=1)
    def draw_cover(self, c, doc):
        self._bg(c)
        c.setFillColor(ORANGE); c.rect(0, H - 5 * mm, W, 5 * mm, stroke=0, fill=1)
        c.setFillColor(HexColor('#080808')); c.rect(0, 0, W, 14 * mm, stroke=0, fill=1)
        c.setFont('DV', 7.2); c.setFillColor(MUTED)
        c.drawCentredString(W / 2, 5.5 * mm, 'bitcoinreportschool.com  ·  @bitcoin_report_italia')
    def draw_page(self, c, doc):
        self._bg(c)
        c.setFont('DV-B', 7.4); c.setFillColor(ORANGE); c.drawString(MX, H - 11 * mm, 'Bitcoin Report Italia')
        c.setFont('DV', 7.2); c.setFillColor(MUTED)
        c.drawCentredString(W / 2, H - 11 * mm, 'EURO DIGITALE — IL DOSSIER COMPLETO')
        c.drawRightString(W - MX, H - 11 * mm, 'Pag. %d' % doc.page)
        c.setStrokeColor(ORANGE); c.setLineWidth(0.8); c.line(MX, H - 13 * mm, W - MX, H - 13 * mm)
        c.setStrokeColor(GRID); c.setLineWidth(0.5); c.line(MX, 12.5 * mm, W - MX, 12.5 * mm)
        c.setFont('DV', 6.8); c.setFillColor(MUTED)
        c.drawString(MX, 8.5 * mm, 'bitcoinreportschool.com — @bitcoin_report_italia')
