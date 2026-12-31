"""Gardiners Island in detail: the small basin below the windmill with its way in, its docks and a boat. Traced, see traced.py.

Everything here: the photograph. Guesses: the basin's depth (1.8 m), which docks float.
"""
from traced import Port
q=lambda x,y:(round(2975+x/3,1),round(3413+y/3,1))      # read off an enlargement
BASIN=[q(*p) for p in((560,890),(690,900),(830,690),(960,540),(1080,520),(1200,420),(1330,320),(1380,250),(1440,130),(1330,20),(1230,30),(1060,200),(1010,240),(900,330),(930,480),(850,560))]
FIXED=[(*q(925,625),*q(695,905),1.0)]
FLOAT=[(*q(905,412),*q(1000,322),1.8),(*q(1400,150),*q(1438,182),2.4)]
ROCK=[(*q(515,850),*q(575,860),7),(*q(545,870),*q(840,570),2.2)]
BARE=[[q(*p) for p in((1380,0),(1560,0),(1540,160),(1450,170))]]
LIE=[(*q(1345,205),*q(1398,248),3.0,0)]
PORT=Port('gardiners',(-72.1250,41.0820,-72.0960,41.1040),FIXED=FIXED,FLOAT=FLOAT,ROCK=ROCK,BARE=BARE,LIE=LIE,NARROW=True,DIG=[(BASIN,1.8)],BOX=[(3100,3400,3480,3860)],MOOR=(0,0,1,1),BERTH=(*q(905,412),*q(1000,322),1.8,.5,1,1))
