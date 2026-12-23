# The scenes behind public/art, modelled for Kivora in Blender. To draw them again: pip install bpy, then
#   python art/scenes.py zero,safe 1260 1080 44
import bpy,math,sys,random
from mathutils import Vector
R=math.radians
def hexc(h,a=1):
    h=h.lstrip('#'); h=h if len(h)==6 else ''.join(x*2 for x in h); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]; return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(a,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(col,rough=.3,metal=0,coat=0,glass=0,emit=0,ior=1.45):
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; I=b.inputs
    I['Base Color'].default_value=hexc(col); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.05; I['Transmission Weight'].default_value=glass; I['IOR'].default_value=ior
    if emit: I['Emission Color'].default_value=hexc(col); I['Emission Strength'].default_value=emit
    return m
def fin(o,m,bev=0,seg=5,smooth=True):
    o.data.materials.clear(); o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
        if bev:
            w=o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp=False
    return o
def box(x,y,z,sx,sy,sz,m,bev=.06,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=[R(a) for a in rot]); o=bpy.context.object; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return fin(o,m,bev)
def cyl(x,y,z,r,h,m,bev=.03,rot=(0,0,0),v=96,r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=v,location=(x,y,z),rotation=[R(a) for a in rot])
    else: bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,vertices=v,location=(x,y,z),rotation=[R(a) for a in rot])
    return fin(bpy.context.object,m,bev)
def sph(x,y,z,r,m,sc=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=64,ring_count=32,location=(x,y,z)); o=bpy.context.object; o.scale=sc; return fin(o,m)
def tor(x,y,z,r,t,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=96,minor_segments=32,location=(x,y,z),rotation=[R(a) for a in rot]); return fin(bpy.context.object,m)
def tube(pts,t,m,cyclic=False,smooth=True):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=t; c.bevel_resolution=8; c.use_fill_caps=True; c.resolution_u=24
    s=c.splines.new('BEZIER' if smooth else 'POLY')
    if smooth:
        s.bezier_points.add(len(pts)-1)
        for p,q in zip(s.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    else:
        s.points.add(len(pts)-1)
        for p,q in zip(s.points,pts): p.co=(*q,1)
    s.use_cyclic_u=cyclic; o=bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); c.materials.append(m)
    for p in pts if not cyclic else []: pass
    return o
def poly(pts,d,m,loc=(0,0,0),rot=(90,0,0),bev=.05,holes=()):
    """A flat shape pushed out into 3D, with rounded edges."""
    c=bpy.data.curves.new('p','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=d/2; c.bevel_depth=bev; c.bevel_resolution=6
    for q in (pts,*holes):
        s=c.splines.new('POLY'); s.points.add(len(q)-1); s.use_cyclic_u=True
        for p,(x,y) in zip(s.points,q): p.co=(x,y,0,1)
    o=bpy.data.objects.new('p',c); o.location=loc; o.rotation_euler=[R(a) for a in rot]; bpy.context.collection.objects.link(o); c.materials.append(m); return o
def arc(cx,cy,r,a,b,n=24): return [(cx+r*math.cos(R(a+(b-a)*i/n)),cy+r*math.sin(R(a+(b-a)*i/n))) for i in range(n+1)]
def rrect(w,h,r,cx=0,cy=0): return arc(cx+w/2-r,cy+h/2-r,r,0,90)+arc(cx-w/2+r,cy+h/2-r,r,90,180)+arc(cx-w/2+r,cy-h/2+r,r,180,270)+arc(cx+w/2-r,cy-h/2+r,r,270,360)
def group(objs,loc=(0,0,0),rot=(0,0,0),sc=1):
    e=bpy.data.objects.new('g',None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent=e
    e.location=loc; e.rotation_euler=[R(a) for a in rot]; e.scale=(sc,)*3; return e

def area(loc,to,size,power,col='#ffffff'):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=power; l.color=hexc(col)[:3]; o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def spot(loc,to,power,angle=50,blend=.9,col='#ffffff',size=.8):
    l=bpy.data.lights.new('l','SPOT'); l.energy=power; l.spot_size=R(angle); l.spot_blend=blend; l.shadow_soft_size=size; l.color=hexc(col)[:3]; o=bpy.data.objects.new('l',l); bpy.context.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def studio(wall,floor,world='#ffffff',cam=(0,-13.5,3.0),look=(0,0,1.75),lens=62,stripes=.13,key=1,wash=1,drop=-.13):
    """A dark stage: a polished floor, the app's four soft stripes as tall panels behind, and one pool of light.
    The picture is nearly square, with quiet floor at the bottom for a title."""
    lens*=.665
    s=bpy.context.scene; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[0].default_value=hexc(wall); bg.inputs[1].default_value=.10
    box(0,0,-.5,60,60,1,mat(floor,.16,coat=.6),0)
    c=hexc(wall)
    for i in range(12):
        m=mat(wall,.72); k=.75+(i%4)*stripes*2; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=tuple(min(1,x*k) for x in c[:3])+(1,)
        box(-15.4+i*2.8,5.2,6,2.8,.3+(i%4)*.34,16,m,.03)
    # The pool of light on the wall, the key from the front left, and two thin lights that draw the edges.
    spot((-1,-4.5,11.5),(.4,5,2.4),3600*wash,74,1); spot((-5.5,-9,9),(0,0,1.5),7600*key,40,.9)
    for x,p in ((7,620),(-7,420)):
        # Seen only by what it lights, so its square doesn't show in the floor.
        area((x,2.6,5),(0,0,1.6),2.4,p,'#dfe8ff').visible_glossy=False
    area((0,-13,5.5),(0,0,1.6),5,420)
    cd=bpy.data.cameras.new('c'); cd.lens=lens; cd.shift_y=drop; o=bpy.data.objects.new('c',cd); bpy.context.collection.objects.link(o); o.location=cam; o.rotation_euler=(Vector(look)-Vector(cam)).to_track_quat('-Z','Y').to_euler(); s.camera=o
GOLD=lambda:mat('#ffbd3d',.24,.72,coat=.5); WHITE=lambda:mat('#f7f8fc',.22,coat=.6)

def together(before,loc,sc):
    """Moves everything made since `before` as one piece."""
    e=group([o for o in bpy.context.scene.objects if o not in before and not o.parent],loc,(0,0,0),sc); return e

def link(x,y,z,m,flat,s=1):
    a=[(-.62,0),(-.36,.42),(.36,.42),(.62,0),(.36,-.42),(-.36,-.42)]
    P=[(x+p*s,y+(q*s if flat else 0),z+(0 if flat else q*s)) for p,q in a]; return tube(P,.15*s,m,True)
def zero():
    studio('#1c49f0','#0c2bb0')
    blue=mat('#5f8cff',.12,coat=1); pale=mat('#dfe8ff',.16,coat=.9)
    for i,(x,z,r) in enumerate(((-3.55,1.05,14),(-1.2,1.05,-9),(1.2,1.05,8),(3.6,1.28,-16))):
        s=1.55 if i<3 else 2.0
        o=box(x,0,s/2,s,s,s,[pale,blue,pale,GOLD()][i],.2,(0,0,r))
    c=mat('#ffffff',.12,1)
    for x in (-2.38,0,2.28): tube([(x-.55,-.05,.95),(x-.28,-.05,1.2),(x+.28,-.05,1.2),(x+.55,-.05,.95),(x+.28,-.05,.7),(x-.28,-.05,.7)],.1,c,True)
def shield(w,h):
    r=[(0,h*.5),(w*.24,h*.42),(w*.5,h*.36)]; n=20
    r+=[(w*.5*math.cos(R(90*i/n))**.75 if i<n else 0,h*.05-h*.55*math.sin(R(90*i/n))**1.15) for i in range(n+1)]
    return [(-x,y) for x,y in r[::-1]][1:]+r[1:-0 or None]
def safe():
    studio('#b3173f','#6d0c28')
    g=[poly(shield(3.3,3.9),.42,mat('#fff4f5',.18,coat=.9),(0,0,2.2),bev=.14),poly(shield(2.55,3.05),.2,mat('#e2506f',.12,coat=1),(0,-.38,2.2),bev=.08)]
    g.append(tube([(-.62,-.68,2.22),(-.14,-.68,1.72),(.72,-.68,2.72)],.15,GOLD(),smooth=False))
    for p in ((-.62,-.68,2.22),(-.14,-.68,1.72),(.72,-.68,2.72)): g.append(sph(*p,.15,GOLD()))
    group(g,(0,0,.22),(0,0,-16),.92)
    hook=mat('#5f1c30',.22,coat=.8)
    msg=mat('#ffc9d2',.3,coat=.4)
    a=[box(0,0,0,1.7,.22,1.15,msg,.1),box(-.2,-.15,.22,1,.06,.13,mat('#d9617a',.4),.03),box(-.05,-.15,-.06,1.3,.06,.13,mat('#fff',.4),.03)]
    group(a,(3.55,.4,1.05),(0,8,-22)); b=[box(0,0,0,1.5,.22,1,msg,.1),box(0,-.15,.1,1,.06,.13,mat('#fff',.4),.03),box(-.2,-.15,-.15,.6,.06,.13,mat('#fff',.4),.03)]; group(b,(-3.5,.5,.85),(0,-9,20))
def walrus():
    studio('#4d30c9','#2a1690')
    old=set(bpy.context.scene.objects)
    sh=[mat('#f1eeff',.2,coat=.8),mat('#a99bff',.14,coat=1),GOLD()]
    # An open grid of trays, with the pieces of one file spread through it.
    frame=mat('#3b2c93',.25,coat=.7)
    for z in (.12,1.42,2.72,4.02): box(0,0,z,6.1,1.5,.16,frame,.06)
    for x in (-3.0,3.0): box(x,0,2.07,.16,1.5,4.06,frame,.06)
    full={(0,0):0,(1,0):1,(3,0):2,(0,1):2,(2,1):0,(3,1):1,(1,2):0,(2,2):2,(0,2):1}
    for (c,r),k in full.items():
        x=-2.2+c*1.47; z=.72+r*1.3; o=box(x,-.12,z-.03,1.0,.95,.98,sh[k],.16,(0,0,(c*7+r*5)%11-5))
    # Off to one side: the app puts Walrus's own mascot in front.
    together(old,(2.75,.7,0),.86)
def lockbody(col,m2,s=1):
    b=[box(0,0,.95,2.5,1.05,1.95,col,.28)]
    pts=[(-.78,0,1.9),(-.78,0,2.55)]+[(-.78*math.cos(R(a)),0,2.55+.78*math.sin(R(a))) for a in range(20,180,20)]+[(.78,0,2.55),(.78,0,1.9)]
    b.append(tube(pts,.2,m2)); b+= [cyl(0,-.54,1.12,.27,.12,mat('#3a1c10',.3),.03,(90,0,0)),box(0,-.55,.75,.17,.1,.55,mat('#3a1c10',.3),.04)]
    return b
def seal():
    studio('#d0813c','#8a4a1a',wash=1.9)
    old=set(bpy.context.scene.objects)
    env=mat('#fff9ef',.35,coat=.3); fl=mat('#f3e3c9',.35,coat=.3)
    g=[box(0,0,0,4.6,.26,3.0,env,.12)]
    g.append(poly([(-2.2,1.42),(2.2,1.42),(.18,-.22),(-.18,-.22)],.06,fl,(0,-.18,0),bev=.04))
    g.append(cyl(0,-.32,-.2,.68,.24,mat('#c23a34',.22,coat=.8),.1,(90,0,0),64)); g.append(tor(0,-.46,-.2,.46,.05,mat('#a92c28',.25,coat=.6),(90,0,0)))
    g+= [box(0,-.48,-.3,.34,.1,.27,mat('#ffe2d8',.3),.05),tube([(-.1,-.48,-.16),(-.1,-.48,-.02),(0,-.48,.07),(.1,-.48,-.02),(.1,-.48,-.16)],.035,mat('#ffe2d8',.3))]
    group(g,(-.5,.2,1.72),(-7,-5,14))
    k=GOLD(); q=[tor(0,0,0,.5,.15,k,(90,0,0)),cyl(0,0,-1.25,.13,1.6,k,.03),box(.26,0,-1.72,.42,.2,.17,k,.04),box(.22,0,-1.38,.34,.2,.17,k,.04)]
    group(q,(3.35,-.3,2.15),(0,-12,-24))
    # Off to one side, like the shelves: Seal's own logo goes beside it.
    together(old,(3.05,.2,.1),.6)
def money():
    studio('#07736c','#04443f')
    g=GOLD(); e=mat('#f0a02a',.3,.7,coat=.4)
    def pile(x,y,n,r=.78):
        random.seed(n)
        for i in range(n): cyl(x+random.uniform(-.04,.04),y+random.uniform(-.04,.04),.1+i*.2,r,.18,g if i%2 else e,.045)
    for x,n in ((-3.2,4),(-1.45,8),(.3,12),(2.05,17)): pile(x,0,n)
    c=[cyl(0,0,0,1.0,.24,g,.07,(90,0,0)),tor(0,-.13,0,.74,.05,e,(90,0,0)),poly([(0,.44),(.36,0),(0,-.44),(-.36,0)],.08,mat('#fff4cf',.2,coat=.6),(0,-.16,0),bev=.03)]
    group(c,(3.75,-.9,1.03),(0,0,-22))
def nft():
    studio('#c47a08','#6e3f03')
    fr=mat('#fffaf0',.22,coat=.7)
    def pic(x,y,w,h,rot,art):
        o=[box(0,0,0,w,.24,h,fr,.08),box(0,-.1,0,w-.36,.12,h-.36,mat(art,.4),.02)]; return o
    a=pic(0,0,2.3,2.9,0,'#24348c')+[sph(.35,-.2,.55,.36,mat('#ffd98a',.3,coat=.6),(1,.35,1)),poly([(-.95,-1.2),(-.95,-.45),(-.35,.25),(.1,-.35),(.45,0),(.95,-.55),(.95,-1.2)],.06,mat('#6e8cff',.25,coat=.8),(0,-.2,0),bev=.02)]
    group(a,(-2.9,.5,1.62),(-4,0,20))
    b=pic(0,0,2.3,2.9,0,'#ef8b7a')+[tor(0,-.2,.1,.62,.17,mat('#fff3e0',.25,coat=.8),(90,0,0)),sph(0,-.2,.1,.27,mat('#24348c',.2,coat=1),(1,.5,1))]
    group(b,(2.9,.5,1.62),(-4,0,-20))
    # The piece somebody owns: a cut stone on a plinth.
    cyl(0,-.5,.4,1.05,.8,mat('#fffaf0',.2,coat=.7),.09)
    st=mat('#3f6bff',.02,0,coat=1); st.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.35
    n=8; V=[(0,0,-1.25)]+[(1.12*math.cos(R(45*i)),1.12*math.sin(R(45*i)),.25) for i in range(n)]+[(.66*math.cos(R(45*i+22.5)),.66*math.sin(R(45*i+22.5)),.72) for i in range(n)]
    F=[(0,1+(i+1)%n,1+i) for i in range(n)]+[(1+i,1+(i+1)%n,9+i) for i in range(n)]+[(1+(i+1)%n,9+(i+1)%n,9+i) for i in range(n)]+[tuple(range(9,17))]
    me=bpy.data.meshes.new('gem'); me.from_pydata(V,[],F); o=bpy.data.objects.new('gem',me); bpy.context.collection.objects.link(o); me.materials.append(st); o.location=(0,-.5,2.2); o.rotation_euler=(R(6),R(-7),R(12))
def agents():
    studio('#0a7a45','#054726')
    w=WHITE(); d=mat('#0f3323',.08,coat=1); gl=mat('#7dffb0',.3,emit=3.2); g=mat('#3f9464',.18,coat=.9)
    h=[box(0,0,0,2.9,2.0,2.2,w,.62),box(0,-.86,.02,2.2,.42,1.35,d,.3)]
    h+=[sph(x,-1.07,.12,.2,gl,(1,.35,1.25)) for x in(-.5,.5)]+[tube([(-.26,-1.09,-.32),(0,-1.1,-.42),(.26,-1.09,-.32)],.045,gl)]
    h+=[cyl(x,0,0,.42,.32,g,.1,(0,90,0)) for x in(-1.52,1.52)]+[cyl(0,0,1.3,.07,.5,g,.01),sph(0,0,1.65,.19,GOLD())]
    group(h,(-.5,0,2.55),(4,0,14)); box(-.5,.1,.62,2.1,1.3,1.25,w,.45,(0,0,10)); cyl(-.42,-.6,.7,.22,.12,gl,.03,(90,0,10))
    c=[box(0,0,0,2.5,.12,1.55,mat('#123d2a',.16,coat=1),.1),box(0,-.05,.42,2.5,.06,.26,mat('#0a2418',.3),.0),box(-.72,-.08,-.02,.46,.05,.34,GOLD(),.03),box(-.35,-.08,-.48,1.3,.05,.12,mat('#8be0ac',.3),.03)]
    group(c,(2.6,-.5,1.45),(0,-14,-22))
def move():
    studio('#16268f','#0b1452',stripes=.2)
    y=GOLD(); 
    def br(s,x):
        P=[(x+s*.5,0,3.6),(x-s*.05,0,3.45),(x-s*.18,0,2.75),(x-s*.32,0,2.15),(x-s*.75,0,1.9),(x-s*.32,0,1.65),(x-s*.18,0,1.05),(x-s*.05,0,.35),(x+s*.5,0,.22)]
        tube(P,.21,y); [sph(p[0],p[1],p[2],.21,y) for p in(P[0],P[-1])]
    br(1,-3.1); br(-1,3.1)
    C={'b':mat('#7f9dff',.14,coat=1),'w':WHITE(),'p':mat('#ff8fa6',.14,coat=1),'g':mat('#6fdc9c',.14,coat=1)}
    for z,row in ((3.3,(('b',-1.9,1.2),('w',-.45,1.9))),(2.5,(('p',-1.35,1.1),('w',0,2.0))),(1.7,(('g',-1.35,1.7),('b',.6,1.0))),(.9,(('w',-1.9,1.0),))):
        for k,x,w in row: box(x+w/2,0,z-.2,w,.46,.42,C[k],.2)
def render(name,out,w,h,samples):
    reset(); globals()[name](); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.cycles.use_denoising=True; s.cycles.max_bounces=6; s.cycles.caustics_reflective=False; s.cycles.caustics_refractive=False
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100; s.view_settings.view_transform='Khronos PBR Neutral'; s.render.image_settings.file_format='PNG'; s.render.filepath=out; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    names,w,h,n=sys.argv[1].split(','),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
    import time
    for x in names:
        t=time.time()
        try: render(x,f'{x}.png',w,h,n); print(x,round(time.time()-t,1),flush=True)
        except Exception as e: import traceback; print(x,'FAIL'); traceback.print_exc()
