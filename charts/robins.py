"""Robins Island in detail: the pier in the cove on its north side, with its floats, and the boats moored along the beach. Traced, see traced.py.

Everything here: the photograph. Guesses: which docks float, and that a boat lies at the outer arm (something white and long does in the picture).
The island is private. Seafolk starts off the cove and BERTH is not used.
"""
from traced import Port
FIXED=[(2586,2400,2538,2264,2.2),(2533,2247,2538,2277,9),(2522,2258,2466,2279,2.2),(2540,2292,2464,2318,1.6)]
FLOAT=[(2466,2318,2473,2342,2.6),(2488,2311,2497,2329,2.4),(2514,2302,2520,2314,2)]
LIE=[(2474,2286,2497,2278,3.2,0)]
PORT=Port('robins',(-72.480,40.952,-72.440,40.986),FIXED=FIXED,FLOAT=FLOAT,LIE=LIE,NARROW=True,BOX=[(2440,2230,2620,2470)],MOOR=(1540,1880,2460,2420),BERTH=(2522,2258,2466,2279,2.2,.5,1,1))
