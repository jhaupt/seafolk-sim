"""Napeague Harbor in detail: Lazy Point with its small boats on moorings, and two rafts of the shellfish growers. Traced, see traced.py.

Everything here: the photograph. The moored boats were found by eye, their length is a guess; that the two square rafts belong to shellfish growers is one, too.
The entrance shifts and the harbor is shallow. Seafolk starts outside, in Napeague Bay, and BERTH is not used.
"""
from traced import Port
near=lambda a,b,L=6:(a-L/.9,b-4,a+L/.9,b+4)
LIE=[(*near(a,b),2.3,10) for a,b in((1961,3180),(1901,3214),(1847,3252),(2107,2953),(2080,2977),(2220,2897),(2364,2855),(2064,5309),(1990,5362),(2064,5392),(1917,5464))]
FLOAT=[(2032,5560,2048,5560,5),(2114,5536,2131,5536,5)]
PORT=Port('napeague',(-72.0700,40.9900,-72.0200,41.0250),LIE=LIE,FLOAT=FLOAT,FIXED=[],BOX=[(1200,2600,2650,5650)],MOOR=(0,0,1,1),BERTH=(1900,5000,1950,5000,2,.5,1,1))
