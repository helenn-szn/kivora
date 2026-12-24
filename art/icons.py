# The 3D icons in public/icons, modelled for Kivora in Blender. To draw them again: pip install bpy, then
#   python art/icons.py all OUT 192 64
import bpy,sys,os,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scenes import *
from badges import flat,light,sym
def g_(c,r=.14): return mat(c,r,coat=1)
W=lambda:mat('#ffffff',.18,coat=.9)
G=lambda:mat('#ffc02e',.2,.35,coat=.9)
def home():
    b=W(); r=g_('#ff5470')
    return [flat([(-1.15,-1.35),(1.15,-1.35),(1.15,.25),(0,1.15),(-1.15,.25)],.9,b,0,.14),tube([(-1.62,-.1,.22),(0,-.1,1.5),(1.62,-.1,.22)],.27,r,smooth=False),sph(-1.62,-.1,.22,.27,r),sph(1.62,-.1,.22,.27,r),sph(0,-.1,1.5,.27,r),flat(rrect(.74,1.2,.3,0,-.78),.3,G(),-.55,.07)]
def cap():
    d=g_('#6a3df0'); l=g_('#8d68ff'); o=[]
    o.append(cyl(0,0,-.45,1.0,1.1,d,.16,v=64)); s=box(0,0,.32,2.7,2.7,.26,l,.1,(0,0,45)); o.append(s)
    o+=[sph(0,0,.52,.15,G()),tube([(0,0,.52),(.8,-.6,.5),(1.28,-.95,.42),(1.32,-1.0,-.5)],.07,G()),cyl(1.32,-1.0,-.78,.2,.55,G(),.05,r2=.1)]
    return o
def bolt(): return [flat([(.35,1.75),(-1.15,-.22),(-.12,-.22),(-.42,-1.75),(1.15,.38),(.12,.38)],.62,G(),0,.17)]
def bars(): return [box(x,0,-1.45+h/2,.82,.9,h,g_(c),.2) for x,h,c in((-1.08,1.25,'#8df0b8'),(0,2.1,'#2fd27c'),(1.08,3.0,'#0f9d55'))]
def wallet():
    a=g_('#ff7a2f'); b=g_('#e2540f')
    return [box(0,.12,-.1,3.1,.95,2.2,b,.32),box(.0,-.3,-.2,3.2,.5,2.0,a,.3),box(-.25,.1,1.0,2.2,.18,.7,mat('#3fcf86',.3,coat=.5),.07),box(1.22,-.55,-.15,1.05,.36,.74,g_('#ffa366'),.17),cyl(1.0,-.76,-.15,.17,.14,G(),.04,(90,0,0),48)]
def flame(): return sym('streak',g_('#ff5a1f'),mat('#ffd152',.2,.1,coat=.8))
def lock():
    k=g_('#2f62ff'); m=mat('#e8eeff',.12,.55,coat=1)
    P=[(-.72,0,.2),(-.72,0,.85)]+[(-.72*math.cos(R(a)),0,.85+.72*math.sin(R(a))) for a in range(20,180,20)]+[(.72,0,.85),(.72,0,.2)]
    return [box(0,0,-.6,2.5,1.0,2.0,k,.34),tube(P,.22,m),cyl(0,-.52,-.45,.27,.16,G(),.04,(90,0,0),48),box(0,-.54,-.85,.19,.12,.62,G(),.05)]
def bell():
    k=g_('#ff4d84'); o=[cyl(0,0,-.1,1.2,1.7,k,.2,v=96,r2=.72),sph(0,0,.72,.76,k),cyl(0,0,-1.0,1.5,.34,k,.15,v=96),sph(0,-.05,-1.3,.36,G()),tor(0,0,1.55,.22,.09,G(),(90,0,0))]
    return o
def mic():
    k=g_('#19b866'); d=mat('#e9fff3',.2,coat=.8)
    return [cyl(0,0,.55,.72,1.1,k,.0),sph(0,0,1.1,.72,k),sph(0,0,0.0,.72,k),tube([(1.12,0,.35)]+[(1.12*math.cos(R(a)),0,.0+1.12*math.sin(R(a))) for a in range(-10,-180,-17)]+[(-1.12,0,.35)],.16,d),cyl(0,0,-1.35,.16,.6,d,.02),box(0,0,-1.65,1.4,.8,.24,d,.11)]+[box(0,-.68,z,.7,.14,.09,d,.04) for z in(.35,.62,.89)]
# The big ones on the contest flyers, in public/flyers: python art/icons.py cup,pile,bolt OUT 1000 96
def cup():
    g=mat('#ffbe28',.16,.5,coat=1); b=g_('#2f62ff'); o=[]
    o+=[cyl(0,0,.75,.55,1.5,g,.16,v=128,r2=1.12),tor(0,0,1.5,1.08,.1,g),cyl(0,0,-.2,.19,.6,g,.03,v=64),sph(0,0,-.02,.3,g),cyl(0,0,-.58,.74,.26,g,.09,v=96),box(0,0,-1.1,1.95,1.95,.8,b,.16)]
    for q in(-1,1): o.append(tube([(q*(.92+.62*math.sin(R(a))),0,.78+.5*math.cos(R(a))) for a in range(0,181,15)],.13,g))
    st=[((.42 if i%2==0 else .19)*math.sin(R(36*i)),(.42 if i%2==0 else .19)*math.cos(R(36*i))+.86) for i in range(10)]
    o+=[flat(st,.16,W(),-.98,.03),box(0,-1.0,-1.1,1.1,.08,.34,G(),.04)]
    return o
def pile():
    g=mat('#ffbe28',.18,.45,coat=1); e=mat('#ff9d14',.22,.4,coat=1); o=[]
    for x,y,n,w in((-1.25,.15,4,0),(0,.35,8,1),(1.25,.05,6,2)):
        for i in range(n):
            a=.05*math.sin(i*2.1+w); o+=[cyl(x+a,y+a,-1.6+i*.31,.66,.27,g if (i+w)%2 else e,.06,v=96)]
    o+=[cyl(-.95,-1.0,-1.12,.62,.2,g,.06,(90,0,-18),96),cyl(-.97,-1.12,-1.12,.42,.06,e,.02,(90,0,-18),96)]
    o+=[cyl(.75,-1.1,-1.62,.6,.2,g,.06,(0,0,0),96)]
    return o
SET=dict(cup=(cup,(8,-16)),pile=(pile,(14,-10)),home=(home,(8,-26)),cap=(cap,(20,-14)),bolt=(bolt,(6,-28)),bars=(bars,(10,-30)),wallet=(wallet,(9,-24)),flame=(flame,(4,-18)),lock=(lock,(8,-26)),bell=(bell,(8,-16)),mic=(mic,(8,-22)))
if __name__=='__main__':
    which,out,px,n=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
    for k in SET if which=='all' else which.split(','):
        reset(); f,(rx,rz)=SET[k]; e=group(f(),(0,0,0),(0,0,0),1.05 if k!='flame' else 1.45); e.rotation_euler=(R(rx),0,R(rz)); light(); s=bpy.context.scene; s.camera.location=(0,-13.4,1.6); s.camera.rotation_euler=(Vector((0,0,0))-Vector(s.camera.location)).to_track_quat('-Z','Y').to_euler()
        s.render.resolution_x=s.render.resolution_y=px; s.cycles.samples=n; s.render.filepath=f'{out}/{k}.png'; bpy.ops.render.render(write_still=True); print(k,'done',flush=True)
