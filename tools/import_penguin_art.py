"""Recorta a folha original 4×3 do pinguim, alinhando as 12 poses."""
import sys
from import_fauna_art import frames, scale_for, strip
raw = frames(sys.argv[1], 4, 3)
cell = (38, 34)
strip(raw, cell, scale_for(raw, cell), 'pinguim_magalhaes')
