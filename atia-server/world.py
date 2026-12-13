"""World test geometry. Source tile IDs are visual only; obstacles are synthetic."""
import math, heapq
TILE_SIZE=32
SOURCE_TILES=256
WORLD_TILES=512
SIZE=WORLD_TILES*TILE_SIZE
OFFSET=1024
NPC=(OFFSET+90,OFFSET+280)
# Closed AABBs expanded by actor radius for collision; fixture only.
WALLS=[(1376,1120,1440,1248),(1376,1328,1440,1536),(1600,1472,1824,1536),(1920,1056,1984,1440)]
# Expansion fixtures, not recovered source geography.
REGIONS=[dict(id=k,name=n,x=x,y=y,radius=r) for k,n,x,y,r in [
 ('start','시작 마을',1114,1304,550),('near','확장 초원',2700,1700,650),
 ('west','서부 사냥터',5200,4200,850),('east','동부 사냥터',9600,3800,950),
 ('northeast','동북 고원',13300,1800,1000),('southwest','남서 평원',4400,10800,1050),
 ('southeast','남동 황야',12600,12500,1200)]]
EXTRA_MONSTERS=[(f'{r["id"]}-{i+1}', '훈련 늑대', r['x']+dx,r['y']+dy,60,False)
 for r in REGIONS[1:] for i,(dx,dy) in enumerate([(-270,-170),(220,-260),(-180,260),(300,240)])]
PAD=12
BOXES=[(x-PAD,y-PAD,X+PAD,Y+PAD) for x,y,X,Y in WALLS]

def valid(x,y):
    return 20<=x<=SIZE-20 and 20<=y<=SIZE-20 and not any(a<=x<=c and b<=y<=d for a,b,c,d in BOXES)

def clear(p,q):
    if not valid(*p) or not valid(*q): return False
    for a,b,c,d in BOXES:
        lo,hi=0.,1.
        for u,v,L,H in [(p[0],q[0],a,c),(p[1],q[1],b,d)]:
            delta=v-u
            if abs(delta)<1e-9:
                if not L<=u<=H: lo,hi=1,0;break
            else:
                t1,t2=sorted(((L-u)/delta,(H-u)/delta));lo=max(lo,t1);hi=min(hi,t2)
                if lo>hi:break
        if lo<=hi:return False
    return True

def route(p,q):
    if not valid(*p) or not valid(*q):return None
    if clear(p,q):return [q]
    nodes=[p,q]+[(x,y) for a,b,c,d in BOXES for x in (a-1,c+1) for y in (b-1,d+1) if valid(x,y)]
    best={0:0.}; prev={}; queue=[(0.,0)]
    while queue:
        cost,i=heapq.heappop(queue)
        if cost!=best.get(i):continue
        if i==1:
            path=[]
            while i: path.append(nodes[i]);i=prev[i]
            return path[::-1]
        for j,n in enumerate(nodes):
            if j==i or not clear(nodes[i],n):continue
            v=cost+math.dist(nodes[i],n)
            if v<best.get(j,math.inf):best[j]=v;prev[j]=i;heapq.heappush(queue,(v,j))
    return None

def step(p,path,distance):
    p=tuple(p)
    while path and distance>0:
        q=path[0];d=math.dist(p,q)
        if d<=distance:p=q;path.pop(0);distance-=d
        else:p=(p[0]+(q[0]-p[0])*distance/d,p[1]+(q[1]-p[1])*distance/d);break
    return p
