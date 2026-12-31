"""Northwest Harbor in detail: the town landing on Northwest Creek and the boats moored in the creek and off the beach. Traced, see traced.py.

Everything here: the photograph. Guesses: that the small dock floats.
"""
from traced import Port
FIXED=[(3820,8706,3812,8690,1.2)]
FLOAT=[(3812,8690,3804,8674,1.8)]
BARE=[[(3516,8878),(3790,8713),(3842,8698),(4062,8693),(4062,8708),(3940,8726),(3840,8760),(3596,8886),(3556,8921),(3524,8912)]]
PORT=Port('northwest',(-72.268,41.005,-72.225,41.0455),FIXED=FIXED,FLOAT=FLOAT,BARE=BARE,BOX=[(3480,8640,3860,8940)],MOOR=(3000,8380,3860,8900),AWAY=[],BERTH=(3820,8706,3804,8674,1.8,.5,-1,1))
