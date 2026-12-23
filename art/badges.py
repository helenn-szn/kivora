# The nine 3D badges in public/badges, modelled for Kivora in Blender. To draw them again: pip install bpy, then
#   python art/badges.py all still OUT 480 64     one picture of each badge
#   python art/badges.py all spin OUT 300 24      24 frames of each badge turning to face you
import bpy,math,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scenes import *
COLORS=dict(first=('#4a7bff','#1a3fd6'),perfect=('#ffb400','#e07f00'),call=('#35c46f','#0f7a3b'),streak=('#ff6a3d','#cf2f10'),level=('#25bfc9','#08707f'),friend=('#ff5c93','#c0164f'),stack=('#8a6bff','#4b27c9'),boss=('#ff9a1f','#b34e00'),builder=('#555c70','#1b1e27'))
def hexa(r,c,cut=6):
    P=[]; k=r-c/math.cos(R(30))
    for i in range(6): a=90+60*i; P+=arc(k*math.cos(R(a)),k*math.sin(R(a)),c,a-30,a+30,cut*2)
    return P
def flat(p,d,m,y=0,bev=.05,holes=()): return poly(p,d,m,(0,y,0),bev=bev,holes=holes)
F=-.62  # how far forward the symbols stand
def sword(m,g,a):
    t=lambda x,y:(x*math.cos(R(a))-y*math.sin(R(a)),x*math.sin(R(a))+y*math.cos(R(a)))
    f=F-(.1 if a>0 else -.1)
    return [flat([t(*p) for p in((-.13,-.5),(.13,-.5),(.13,.98),(0,1.2),(-.13,.98))],.1,m,f,.05),flat([t(*p) for p in rrect(.78,.17,.08,0,-.55)],.2,g,f,.05),flat([t(*p) for p in rrect(.17,.5,.08,0,-.86)],.18,g,f,.05)]
def sym(k,w,g):
    if k=='first':
        o=[]
        for s in(-1,1):
            P=[(s*.07,-.6),(s*.45,-.46),(s*1.08,-.6),(s*1.08,.62),(s*.45,.76),(s*.07,.6)]
            o.append(flat(P,.18,w,F,.08)); o+=[box(s*.6,F-.21,z,.6,.06,.1,g,.03) for z in(.33,.03,-.27)]
        return o
    if k=='perfect': return [flat([( (1.12 if i%2==0 else .55)*math.sin(R(36*i)),(1.12 if i%2==0 else .55)*math.cos(R(36*i))) for i in range(10)],.2,w,F,.13)]
    if k=='call': return [flat([(0,.82),(1.2,.28),(0,-.26),(-1.2,.28)],.18,w,F-.12,.08),flat([(-.66,.05),(.66,.05),(.66,-.42)]+arc(0,-.42,.66,0,-180)[1:]and[(-.64,0),(.64,0),(.64,-.5),(.3,-.7),(-.3,-.7),(-.64,-.5)],.16,w,F+.1,.08),tube([(0,F-.32,.28),(.95,F-.32,.24),(1.0,F-.3,-.35)],.05,g),sph(1.0,F-.3,-.45,.13,g)]
    if k=='streak':
        # Smooth outlines, sampled from curves
        def bz(pts,n=14):
            o=[]
            for a,b,c,d in pts:
                for i in range(n): t=i/n; o.append(tuple((1-t)**3*a[j]+3*(1-t)**2*t*b[j]+3*(1-t)*t*t*c[j]+t**3*d[j] for j in(0,1)))
            return o
        fl=lambda s,x,y:[(x+s*p[0],y+s*p[1]) for p in bz([((0,1.2),(.15,.65),(.85,.35),(.85,-.3)),((.85,-.3),(.85,-.8),(.45,-1.1),(0,-1.1)),((0,-1.1),(-.45,-1.1),(-.85,-.8),(-.85,-.3)),((-.85,-.3),(-.85,.1),(-.65,.35),(-.42,.55)),((-.42,.55),(-.4,.25),(-.3,.15),(-.15,.1)),((-.15,.1),(-.3,.55),(-.25,.95),(0,1.2))])]
        return [flat(fl(1,0,0),.2,w,F,.1),flat(fl(.48,.02,-.42),.12,g,F-.25,.07)]
    if k=='level': return [cyl(-.7,F,0,.1,2.2,g,.03),sph(-.7,F,1.14,.16,g),flat([(-.55,1.0),(1.05,1.0),(.62,.45),(1.05,-.1),(-.55,-.1)],.16,w,F,.08)]
    if k=='friend': return sword(w,g,42)+sword(w,g,-42)
    if k=='stack':
        o=[]
        for i,(z,m) in enumerate(((-.62,w),(-.05,w),(.52,g))): o.append(group([box(0,0,0,1.25,1.25,.24,m,.1,(0,0,45))],(0,F-.28,z),(30,0,0)))
        return o
    if k=='boss': return [flat([(-.88,-.5),(.88,-.5),(1.1,.55),(.5,.12),(0,.9),(-.5,.12),(-1.1,.55)],.2,w,F,.09),flat(rrect(1.84,.24,.1,0,-.76),.24,g,F,.06)]+[sph(x,F,z,.15,g) for x,z in((-1.12,.72),(0,1.08),(1.12,.72))]
    if k=='builder': return [tube([(s*.52,F,.62),(s*1.12,F,0),(s*.52,F,-.62)],.15,w,smooth=False) for s in(-1,1)]+[sph(s*x,F,z,.15,w) for s in(-1,1) for x,z in((.52,.62),(1.12,0),(.52,-.62))]+[tube([(.2,F,.8),(-.2,F,-.8)],.12,g)]
def badge(k):
    hi,lo=COLORS[k]; w=mat('#ffffff',.2,coat=.8); g=mat('#ffd152',.2,.35,coat=.8); neon=mat(calm(hi,.55,0),.3,emit=2.6)
    body=mat(lo,.22,coat=1); face=mat(hi,.16,coat=1)
    o=[flat(hexa(2.0,.42),.42,body,0,.16),flat(hexa(1.98,.4),.12,g,-.36,.09,[hexa(1.8,.36)]),flat(hexa(1.78,.34),.1,face,-.3,.04),tube([(x,-.4,z) for x,z in hexa(1.56,.3)],.045,neon,True,False),flat(hexa(1.66,.3),.1,face,.36,.05)]
    return group(o+[group(sym(k,w,g),(0,-.08,0),(0,0,0),.86)])
def light():
    s=bpy.context.scene; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=hexc('#eef2ff'); b.inputs[1].default_value=.7
    area((-5,-6,7),(0,0,0),4,620); area((6,-5,2),(0,0,0),3,260,'#fff0dc'); area((0,-8,-4),(0,0,0),5,90); area((2,5,5),(0,0,0),4,300)
    c=bpy.data.cameras.new('c'); c.lens=85; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=(0,-11.6,.6); o.rotation_euler=(Vector((0,0,0))-Vector(o.location)).to_track_quat('-Z','Y').to_euler(); s.camera=o
    s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.04; s.cycles.use_denoising=True; s.cycles.max_bounces=5; s.cycles.caustics_reflective=s.cycles.caustics_refractive=False
    s.render.film_transparent=True; s.view_settings.view_transform='Khronos PBR Neutral'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.render.use_persistent_data=True
REST=-20; N=24
def angle(i):
    """Turns fast, then settles just past the resting pose and comes back."""
    t=(i+1)/N; return REST+360*(1-t)**2.4+(-13*math.sin(math.pi*(t-.6)/.4) if t>.6 else 0)
if __name__=='__main__':
    which,kind,out,px,n=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
    for k in COLORS if which=='all' else which.split(','):
        reset(); e=badge(k); light(); s=bpy.context.scene; s.render.resolution_x=s.render.resolution_y=px; s.cycles.samples=n
        for i in range(N) if kind=='spin' else [None]:
            e.rotation_euler=(R(5),0,R(REST if i is None else angle(i))); s.render.filepath=f'{out}/{k}'+('' if i is None else f'_{i:02d}')+'.png'; bpy.ops.render.render(write_still=True)
        print(k,'done',flush=True)
