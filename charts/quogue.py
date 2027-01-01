"""Quogue: the yacht club's dock on Shinnecock Bay with the boats on moorings in front of it. Traced, see traced.py.

Everything here: the photograph, by eye to about 2 m; the boats on moorings are found in it. Guesses: which docks float (none here), which boats sail.
Too shallow for Seafolk. BERTH is not used. The docks along the Quogue Canal are the chart's.
"""
from traced import Port
FIXED=[(6960,452,7030,422,7),(7030,422,7122,362,3),(7112,340,7142,378,3),(7045,425,7052,436,1.6)]
SLIPS=[(7040,412,7108,368,7,2)]
LIE=[(7118,334,7134,352,2.6,1),(7146,368,7134,384,2.4,1)]
BARE=[[(6900,490),(6960,445),(7030,412),(7036,430),(6960,475),(6940,520),(6900,560)]]
PORT=Port('quogue',(-72.6250,40.7950,-72.5850,40.8200),FIXED=FIXED,SLIPS=SLIPS,LIE=LIE,BARE=BARE,NARROW=True,CLEAR=True,DRY=True,BOX=(6950,320,7160,480),MOOR=(6500,0,7421,480),BERTH=(7030,422,7122,362,3,.5,1,1))
