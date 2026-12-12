"""Importa folha original de 12 poses (4x3), sem desenhar sprites artificiais."""
import sys
from import_fauna_art import frames, scale_for, strip
raw = frames(sys.argv[1], 4, 3)
cell = (46, 28)
strip(raw, cell, scale_for(raw, cell), 'graxaim_do_campo')
