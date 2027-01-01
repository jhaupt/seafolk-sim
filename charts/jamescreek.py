"""James Creek on the north shore of Great Peconic Bay: the marina in its basin and the private docks. Traced, see traced.py.

Everything here: the photograph. 1.8 m in the channel and the basin: the chart's dredged channel and the Coast Pilot's 6 feet (2008), carried on to the marina. Too little for Seafolk, so she starts outside and BERTH is not used.
Guesses: that the private docks end in a float, which boats are sailboats.
"""
from traced import Port,piers,wide,near
FIXED,FLOAT=piers([(2320,239,2376,271),(2298,296,2356,308),(2302,319,2350,334),(2244,413,2327,399),(2405,115,2423,127),(2392,161,2408,165),(2534,210,2517,207),(2450,740,2486,760),(2490,881,2521,864),(2559,925,2559,907),(2660,914,2663,890),(2738,906,2738,890),(2392,640,2407,649),(2689,566,2676,585),(2784,590,2784,604),(2827,592,2827,606),(2910,625,2901,637),(2987,1070,3016,1056),(2983,1189,2993,1202)],t=12)
FIXED+=[(3114,1108,3100,1092,1.8)]
D=[(3023,812,3063,943),(3066,938,3118,930),(3390,575,3285,745)]
FLOAT+=[(*d,1.8) for d in D]+[(2976,805,2918,798,2)]
SLIPS=[(3023,812,3063,943,13,1),(3066,938,3118,930,8,1),(3390,575,3285,745,10,1)]
A=[(2937,794),(2960,796),(3093,1118),(2903,1247),(2866,1255),(2874,1291),(2885,1309),(2931,1275),(3035,1226),(3460,1294),(3056,595),(3085,616),(3233,297),(3106,435),(3063,464),(2980,613)]
LIE=[(*near(a,b,(7.5,6,7,6.5)[i%4]),(2.6,2.3,2.5,2.4)[i%4],10) for i,(a,b) in enumerate(A)]
DIG=[(wide([(3372,572),(3220,775),(3130,900),(3080,1000),(3062,1150),(3050,1290),(3090,1390)],44),1.8)]
# the yard beside the basin, where the chart has water: boats stand there on the gravel
YARD=[(3125,863),(3200,808),(3392,545),(3400,460),(3300,485),(3165,605),(3140,660),(3030,685),(3015,765),(3050,820),(3090,905),(3122,905)]
FILL=[([(3125,863),(3200,808),(3392,545),(3350,500),(3130,760),(3090,800)],1.6)]
PORT=Port('jamescreek',(-72.5450,40.9440,-72.5180,40.9850),FIXED=FIXED,FLOAT=FLOAT,SLIPS=SLIPS,LIE=LIE,DIG=DIG,BARE=[YARD],FILL=FILL,NARROW=True,DRY=True,BOX=[(2200,0,3480,1340)],MOOR=(0,0,1,1),BERTH=(3114,1108,3100,1092,1.8,.5,1,1))
