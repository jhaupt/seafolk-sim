"""Greenport in detail: wharves, floats, slips, boats. Traced, see traced.py. Places and sizes of docks and boats are what the photograph shows, within a meter or two."""
import numpy as np
from scipy import ndimage as ND
from traced import Port
# in pixels of the photograph: from, to, width in meters
FIXED=[(1690,1999,1912,2117,6.5),(1916,2110,1888,2168,7),                                  # the railroad dock
 (1703,1911,1721,1917,5),(1703,1946,1721,1952,6),                                          # ramps of the North Ferry
 (1793,1717,1922,1927,3.6),(1920,1927,2098,1935,4),                                        # Mitchell Park: the walkway around the marina
 (2085,1612,2130,1725,6),(2130,1722,2200,2026,6.6),                                        # the long commercial wharf
 (2176,1655,2222,1846,16),(2275,1585,2310,1826,21),                                        # the two wharves with restaurants
 (2335,1578,2362,1692,4),(2378,1558,2410,1688,3.4),(2455,1497,2550,1668,5.4),(2550,1664,2527,1700,5),   # piers east of them, the shipyard's long pier
 (2594,1198,2594,1252,16),(2687,1196,2687,1250,28),(2742,1222,2742,1262,20),(2765,1248,2765,1332,17),(2600,1360,2645,1372,9),(2652,1388,2726,1386,14),(2632,1117,2684,1124,9),   # the shipyard's quays
 (2572,1000,2655,1024,1.8),(2766,528,2902,540,2.6),(2728,812,2768,835,1.8),(1566,2078,1650,2101,1.8),(1551,2147,1640,2168,1.8),(1546,2275,1625,2275,2.4)]
FLOAT=[(1846,1768,1930,1912,2.6),(1840,1772,1941,1707,2.4),(1883,1836,1991,1766,2.4),(1979,1746,2006,1786,2.4),(1930,1913,2048,1841,2.4),(2033,1816,2069,1878,2.4),(2025,1856,2045,1890,1.6),(2904,488,2899,588,4.4),(1650,2101,1690,2112,3)]
FING=[(x,535+(x-2832)*.09,x,535+(x-2832)*.09+s*20) for x in(2795,2811,2832,2855,2873) for s in(-1,1)]+[(2888,505,2902,505)]
ROCK=[(2712,1090,2750,1104,2.6)]
PILES=[(1735,1904,1790,1907),(1724,1923,1776,1948),(1724,1961,1780,1993)]                   # the ferry's slips
SLIPS=[(1846,1769,1941,1707,11,2),(1890,1832,1991,1766,11,2),(1938,1908,2048,1841,11,2),(2785,531,2895,540,11,2)]
# alongside: from, to, beam in meters, kind: 0 motor yacht, 1 sailboat, 6 dragger, 4 barge. The boat the photograph shows on the north side of the railroad dock is left out: Seafolk lies there
LIE=[(1935,1698,1964,1687,4.6,0),(1996,1756,2012,1786,4.6,0),(2042,1806,2055,1830,4.2,0),(2067,1848,2081,1872,5,0),(2023,1866,2037,1890,4,0),
 (1769.5,2059,1821.5,2087,6.4,6),(1838,2098,1888,2122,5.8,6),(2116,1664,2130,1700,5,0),(2110,1734,2117,1762,5.2,0),(2118,1766,2126,1796,5.2,0),(2152,1762,2161,1800,4.6,0),(2189,1888,2195,1916,4.8,0),(2196,1920,2203,1948,4.8,0),(2161,1934,2172,1978,6.4,6),(2173,1984,2182,2020,5.2,0),
 (2223,1690,2224,1722,4.2,0),(2225,1600,2226,1626,4,0),(2251,1614,2252,1646,4.2,0),(2257,1692,2258,1728,4.4,6),(2262,1730,2266,1762,4.6,0),(2341,1600,2355,1640,3.6,0),
 (2514,1383,2514,1430,9,4),(2527,1702,2582,1668,9,4),(2508,1470,2545,1503,7,4),(2716,1408,2718,1462,8,4),(2624,1226,2624,1246,3.4,0),(2636,1226,2636,1246,3.4,0),(2894,490,2894,530,4.6,0)]
BARE=[[(1300,2075),(1500,2005),(1500,1905),(1600,1855),(1682,1855),(1700,1905),(1706,2000),(1580,2035),(1420,2080),(1300,2110)],   # the railroad yard and the ferry's waiting lanes
 [(1612,1545),(1690,1530),(1722,1650),(1655,1670)],[(1900,1500),(1945,1500),(1960,1595),(1915,1605),(1850,1605),(1812,1650),(1795,1712),(1775,1700),(1795,1630),(1860,1585),(1895,1570)],      # parking and paths in Mitchell Park
 [(2090,1600),(2060,1500),(2110,1440),(2250,1440),(2330,1500),(2370,1570),(2310,1600),(2300,1640),(2240,1650),(2150,1660),(2125,1550)],      # behind the wharves
 [(2370,1195),(2500,1170),(2560,1235),(2790,1230),(2790,1330),(2735,1400),(2500,1330),(2500,1440),(2480,1500),(2380,1480),(2350,1350)],      # the shipyard
 [(2420,1110),(2540,1035),(2700,1070),(2690,1130),(2540,1105),(2470,1170)]]
BARE+=[[(2135,1513),(2205,1513),(2205,1579),(2223,1713),(2170,1713),(2144,1579)],[(2327,1353),(2453,1353),(2453,1480),(2371,1540),(2327,1513)],[(1994,1480),(2089,1480),(2084,1546),(1998,1533)]]      # the lot on the first wharf, the shipyard's ground, the lot behind the park
AWAY=[(2824,2119),(2133,2091)]                                                           # under way when the photograph was taken
CAROUSEL=(1826,1561)
DIG=[([(1780,1698),(1826,1725),(1944,1666),(1926,1608),(1955,1598),(1975,1656),(2092,1609),(2102,1630),(1974,1686),(1956,1670),(1950,1686),(1826,1750),(1769,1719)],2.6)]      # deep right up to the quay of Mitchell Park, whose face site/waterside.js draws: the depth is a guess
PORT=Port('greenport',(-72.3710,41.0940,-72.3440,41.1080),FIXED=FIXED,FLOAT=FLOAT,FING=FING,ROCK=ROCK,PILES=PILES,SLIPS=SLIPS,LIE=LIE,BARE=BARE,AWAY=AWAY,DIG=DIG,BOX=(1480,440,2950,2300),
 BERTH=(1690,1999,1912,2117,6.5,.671,-1,1))                                                    # on the north side of the railroad dock
def red(p,where):      # does the photograph show a red roof there? The shipyard's sheds have them
    im=PORT.photo(); c=p.representative_point(); u,v=PORT.uv(*where(c.x,c.y))
    if not(12<u<im.shape[1]-12 and 12<v<im.shape[0]-12): return False
    q=np.median(im[int(v)-8:int(v)+9,int(u)-8:int(u)+9].reshape(-1,3),0); return q[0]-q[1]>24 and q[0]-q[2]>18
def greenport(SEG,xy,M,FN,high):
    r1=lambda v:round(float(v),1); boats=PORT.trace(SEG,xy,M,FN,high); x,z=[float(q) for q in xy(*PORT.lonlat(*CAROUSEL))]
    g=float(ND.map_coordinates(FN['ground'],[[(float(FN['z0'])-z)/5],[(float(FN['x0'])-x)/5]],order=1)[0])      # round, glass all around, a gray cone on top; 17 m across is from the photograph, the heights are guesses
    return boats,[[r1(x),r1(z),r1(g),8.6,4.2,2],[r1(x),r1(z),r1(g+5.5),9.6,1.6,3]]
