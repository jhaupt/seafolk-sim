"""Great Gull Island in detail: the ring of stone around it, the dock of 2015 and the last piles of the Army's wharf. Traced, see traced.py.

Everything here: the photograph, the piles after a public picture. Guesses: how many piles are left.
Boats can only lie here for a short time and the island is closed while the terns nest. BERTH is not used.
"""
from traced import Port
q=lambda x,y:(round(x*1.2985),round(y*1.2985))      # read off a picture of the whole island 2000 pixels wide
RING=[q(*p) for p in((485,950),(520,915),(570,885),(640,840),(700,805),(750,775),(790,735),(820,695),(860,655),(895,610),(905,570),(890,545),(915,520),(960,522),(1010,500),(1080,470),(1120,445),(1165,420),(1195,385),(1215,352),(1245,340),(1310,347),(1370,345),(1400,330),(1460,328),(1520,335),(1570,350),(1600,375),(1600,405),(1570,440),(1545,465),(1490,462),(1430,475),(1370,492),(1300,500),(1240,510),(1205,540),(1180,580),(1160,625),(1155,680),(1140,705),(1100,740),(1050,765),(980,795),(920,803),(870,805),(820,835),(750,880),(700,910),(640,945),(580,962),(520,962),(485,950))]
from shapely.geometry import Polygon
RING=[(round(u),round(v)) for u,v in Polygon(RING).buffer(13,join_style=2).exterior.coords]      # the stones lie at the water's edge
ROCK=[(*a,*b,9) for a,b in zip(RING,RING[1:])]
FLAT=[([(1899,460),(1952,462),(1975,470),(1986,495),(1979,519),(1944,547),(1899,536)],3.2),([(1370,745),(1412,745),(1412,900),(1376,914)],8.6)]      # the court of the big gun and the two smaller guns
PORT=Port('ggull',(-72.1260,41.1985,-72.1120,41.2055),FIXED=[(1229,670,1191,602,2.0)],ROCK=ROCK,PILES=[(1166,652,1161,643),(1150,622,1144,612),(1130,588,1127,583),(1112,560,1106,550)],FLAT=FLAT,HIGH=1.1,NARROW=True,BOX=[(960,440,1260,712)],MOOR=(0,0,1,1),BERTH=(1229,670,1191,602,2.0,.5,1,1))
