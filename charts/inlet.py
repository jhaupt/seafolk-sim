"""The inlet of Mt. Sinai Harbor as it has been since the jetties were rebuilt and the channel dredged in 2020 and 2021.

The chart still has the shores, the jetties and the lights from before. Everything here was read off New York State's public aerial photograph of 2023
(orthos.its.ny.gov, a few centimeters to the pixel) by eye, to about 2 m. World coordinates, x west and z north, in meters. Not for navigation.
SHORE is the edge of the water in that photograph. The state of the tide then is not known: it is taken as .5 m above the chart's zero.
Estimates: every slope and depth close to the shores, heights of jetties and pier, and that the channel is 3.3 m deep up to the toe of the banks; the soundings in its middle are the chart's.
"""
import numpy as np
from shapely.geometry import Polygon,LineString
from shapely import points,contains,distance,prepare
BOX=(45505,2890,46175,3480)        # least x, least z, most x, most z
JW=[(45822.5,3329,11),(45822.5,3300,10),(45822,3275,10),(45824,3260,9),(45832,3243,9),(45843,3223,9),(45860,3204,9),(45872,3190,7)]      # west jetty from its head: x, z, width
JE=[(45643.5,3408,15),(45643.5,3380,14),(45644.5,3365,11),(45644.5,3246,10)]                                                      # east jetty
ROCK=[(46175,3255,5),(46130,3232,5),(46100,3215,5),(46070,3203,5),(46040,3199,5),(46020,3195,4)],[(45588,3187,3),(45570,3181,5),(45556,3177,6),(45541,3178,5)]      # rocks along the beach road in the west and below Harbor Beach Road
PIER=[(45655.7,3339,45655.7,3276,3.8),(45653.8,3281.5,45637,3281.5,2.4)]      # the fishing pier, on the channel side of the east jetty, and the walk over the rocks to it
LIGHTS=[((45650.7,3390.3),(45645,3452)),((45809.4,3455),(45815.4,3387))]      # charted, and where the two towers stand in the photographs of 2020 and 2023
W0=[(46230,3262),(46180,3252),(46150,3244),(46120,3240),(46080,3239),(46000,3239),(45960,3240),(45940,3242),(45910,3244),(45880,3249),(45860,3255),(45840,3262),(45827,3270)]
W1=[(45822,3268),(45824,3258),(45832,3241),(45843,3221),(45860,3202),(45873,3188)]
W2=[(45878,3180),(45879,3170),(45875,3158),(45864,3140),(45853,3120),(45840,3098),(45820,3073),(45800,3058),(45780,3049),(45760,3041),(45740,3034),(45720,3029),(45700,3026),(45680,3024),(45640,3024),(45600,3026),(45580,3025),(45560,3019),(45548,3008),(45547,3000),(45550,2985),(45560,2970),(45575,2957),(45590,2950),(45600,2954),(45612,2943),(45625,2925),(45633,2915),(45638,2900),(45636,2880)]
E0=[(45480,3345),(45500,3346),(45520,3348),(45560,3350),(45580,3353),(45600,3357),(45620,3363),(45637,3373)]
E1=[(45645,3373),(45645,3245)]
E2=[(45638,3245),(45630,3240),(45620,3225),(45613,3205),(45607,3185),(45602,3172),(45595,3166),(45585,3168),(45575,3175),(45560,3177),(45545,3176),(45535,3177),(45525,3171),(45510,3163),(45500,3157),(45480,3157)]
LAND=[Polygon(W0+W1+W2+[(46230,2880)]),Polygon(E0+E1+E2)]
IN=Polygon([(45822,3335),(45644,3412),*E1,*E2,(45480,2880),*W2[::-1],*W1[::-1]])      # the channel between the jetties and the bend inside it
BEACH,ROCKS=[LineString(q) for q in(W0,W2,E0,E2)],[LineString(q) for q in(W1,E1)]
for g in(*LAND,IN,*BEACH,*ROCKS): prepare(g)
inbox=lambda x,z:(x>BOX[0])&(x<BOX[2])&(z>BOX[1])&(z<BOX[3])
def look(x,z):
    """for points in the box: land above high water, height of the ground if it slopes away gently, and if it does so steeply"""
    p=points(x,z); on=contains(LAND[0],p)|contains(LAND[1],p); b=np.minimum.reduce([distance(g,p) for g in BEACH]); r=np.minimum.reduce([distance(g,p) for g in ROCKS]); i=contains(IN,p)
    up=.5+.19*b; land=on&((up>2.1)|(r<b)); gentle=np.maximum(np.where(i,.5-.12*b,.5-.03*b),.5-.3*r); gentle=np.maximum(gentle,np.where(i,-3.3,-.5))      # out in the Sound the chart is left alone
    return land,np.where(on,up,gentle),np.where(on,up,np.maximum(.5-.35*b,.5-.8*r)),on
def fade(x,z): return np.clip(np.minimum.reduce([x-BOX[0],BOX[2]-x,z-BOX[1],BOX[3]-z])/30,0,1)
def light(x,z): return next((b for a,b in LIGHTS if abs(a[0]-x)+abs(a[1]-z)<5),(x,z))
def lines(SEG,high):
    H=high(45740,3300); n=len(SEG); SEG[:]=[s for s in SEG if not(s[0] in(0,1,2,3) and inbox((s[1]+s[3])/2,(s[2]+s[4])/2))]; n-=len(SEG); r=lambda v:round(float(v),1)
    for q in(JW,JE,*ROCK):
        for a,b in zip(q,q[1:]): SEG.append([1,r(a[0]),r(a[1]),r(b[0]),r(b[1]),r((a[2]+b[2])/2),r(H+1.1),r(H+1.1)])
    for a,b,c,d,w in PIER: SEG.append([0,a,b,c,d,w,r(H+1.4),r(H+1.4)])
    print('Mt. Sinai inlet: took',n,'lines out')
