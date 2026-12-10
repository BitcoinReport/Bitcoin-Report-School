# -*- coding: utf-8 -*-
"""Genera Euro_Digitale_Dossier_Bitcoin_Report_Italia.pdf.
Uso: python3 dossier/genera_dossier_pdf.py [percorso_output]
Richiede reportlab e i font DejaVu (vedi FONT_DIRS in dossier_lib.py)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dossier_lib import *
import contenuto_a as A, contenuto_b as B

out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'Euro_Digitale_Dossier_Bitcoin_Report_Italia.pdf')
doc = Doc(out, title='Euro Digitale — Il Dossier Completo (Dicembre 2026)', author='Bitcoin Report Italia',
          subject='CBDC Euro Digitale — Caratteristiche, Rischi, Analisi')
story = A.cover() + A.toc()
for f in (A.ch1, A.ch2, A.ch3, A.ch4, A.ch5, A.ch6, B.ch7, B.ch8, B.ch9, B.ch10, B.ch11, B.ch12):
    story += f()
doc.build(story)
print('creato', os.path.abspath(out))
