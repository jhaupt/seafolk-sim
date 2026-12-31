"""Acabonack Harbor in detail: the small boats on their moorings behind Louse Point. Traced, see traced.py.

Everything here: the photograph. There are no docks to speak of. By the chart the harbor is far too shallow for Seafolk, so she starts outside, in Gardiners Bay, and BERTH is not used.
"""
from traced import Port
near=lambda a,b,L=6:(a-L/.9,b-4,a+L/.9,b+4)
LIE=[(*near(a,b),2.3,10) for a,b in((1682,2830),(1509,3353),(1482,3609),(1856,4388))]
PORT=Port('acabonack',(-72.1480,41.0080,-72.1080,41.0420),LIE=LIE,FIXED=[],BOX=[(1700,4300,2950,5700)],MOOR=(1840,5080,2560,5690),BERTH=(1900,5000,1950,5000,2,.5,1,1))
