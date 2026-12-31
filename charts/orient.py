"""Orient Harbor in detail: the wharf at the foot of the village with the Orient Yacht Club on it, the small docks along the shore, the boats. Traced, see traced.py.

Everything here: the photograph. The docks' layout was checked against public pictures from the air.
Guesses: that the arm at the wharf's end stands on piles; which boats sail.
By the chart there is about 1.8 m at low water along the arm, less than the 2.05 m she needs, so Seafolk starts off the wharf (bay.starts in site/bay.js) and BERTH is not used.
"""
from traced import Port
ARM=(2088,1311,2104,1411,4.2)                                                              # the dock across the end of the wharf
FIXED=[(2444,1313,2330,1345,12),(2330,1345,2190,1374,12),(2192,1377,2100,1389,21),ARM,(2091,1310,2124,1304,.7),(2094,1333,2128,1327,.7),(2098,1357,2132,1351,.7),(2170,1284,2187,1362,1.8),(2223,1277,2232,1358,1.8),(2290,1287,2302,1346,1.8),(2335,1239,2351,1332,1.8),
 (2075,655,2040,700,1.4),(2232,900,2183,938,1.8),(2176,926,2190,949,2.2),(2240,915,2215,955,1.4),(2410,1085,2320,1099,1.8),(2415,1105,2358,1142,1.6),(2650,1562,2582,1602,1.8),(2572,1576,2586,1606,2.2),(2690,1645,2648,1675,1.6)]
FLOAT=[(2318,1090,2321,1108,5),(2350,1136,2362,1152,5),(2287,1030,2297,1040,4),(2140,1355,2176,1349,4)]
SLIPS=[(2088,1310,2096,1357,10,2),(2223,1277,2232,1354,9,2),(2290,1287,2299,1334,9,2),(2335,1239,2349,1321,9,2)]
ROCK=[(2425,1334,2310,1366,3),(2310,1366,2196,1389,3),(2098,752,2240,903,3),(2240,903,2335,1003,3),(2335,1003,2405,1085,3)]
BARE=[[(2444,1300),(2470,1290),(2475,1310),(2446,1330)]]
PORT=Port('orient',(-72.3180,41.1290,-72.2960,41.1420),FIXED=FIXED,FLOAT=FLOAT,SLIPS=SLIPS,ROCK=ROCK,BARE=BARE,NARROW=True,OVER=45,BOX=(2030,640,2700,1700),MOOR=(1400,640,2420,1560),
 BERTH=(*ARM,.5,-1,1))                                                                     # where she would lie if it were deeper
