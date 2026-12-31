"""Plum Gut Harbor on Plum Island in detail: the two jetties, the bulkheads, the yard and the island's own ferry in its slip. Traced, see traced.py.

Everything here: the photograph. The depth of 4.3 m: the Coast Pilot's 14 feet in the entrance, taken for the harbor as well.
Guesses: the depth of the sandy corner in the southeast (.8 m), that the ferry lies there all day.
In reality the harbor belongs to the government and is closed without permission, so Seafolk starts outside it and BERTH is not used.
"""
from traced import Port
WATER=[(1855,3675),(1857,3780),(1849,3825),(1839,3860),(1834,3930),(1818,3990),(1797,4012),(1766,4100),(1746,4160),(1790,4200),(1850,4172),(1885,4110),(1930,4030),(1965,3985),(2028,3912),(2050,3942),(2100,3936),(2160,3900),(2225,3835),(2190,3800),(2152,3748),(2130,3732),(2088,3702),(2066,3696),(2045,3732),(1976,3773),(1961,3771),(1950,3740),(1935,3742),(1915,3680),(1936,3668),(1932,3648),(1915,3636),(1880,3642)]
SAND=[(2028,3912),(2045,3872),(2150,3865),(2225,3835),(2160,3900),(2100,3936),(2050,3942)]
WALL=[(1950,3738,1961,3771),(1961,3771,1976,3773),(1976,3773,2045,3732),(2045,3732,2066,3696)]
# the bulkhead on the west side is on the chart already
ROCK=[(1782,4005,1738,4150,4),(2027,3914,1965,3990,4.5),(1965,3990,1930,4030,4.5),(1930,4030,1855,4172,4.5),(1845,3672,1880,3641,3),(1880,3641,1916,3634,3),(2135,3738,2190,3800,3)]
BARE=[[(1700,3650),(1760,3600),(2000,3585),(2160,3575),(2190,3640),(2180,3700),(2100,3700),(2064,3692),(2043,3730),(1975,3770),(1960,3768),(1945,3700),(1990,3650),(1930,3610),(1850,3640),(1790,3720)]]
FERRY=(1948,3740,1921,3672)
LIE=[(*FERRY,7.6,9),(2138,3735,2127,3748,2.6,0)]
PORT=Port('plum',(-72.2160,41.1660,-72.1800,41.1880),ROCK=ROCK,WALL=WALL,BARE=BARE,LIE=LIE,DIG=[(WATER,4.3),(SAND,.8)],BOX=[(1690,3600,2240,4220)],MOOR=(0,0,1,1),BERTH=(1842,3675,1844,3780,1,.5,1,1))
