import bpy, json, math, sys, os
from mathutils import Vector, Euler
# usage: blender-python lockup_blender.py -- out_prefix W H samples frame_start frame_end [stills_only]
argv=sys.argv[sys.argv.index('--')+1:]
OUT=argv[0]; W=int(argv[1]); H=int(argv[2]); SAMPLES=int(argv[3]); F0=int(argv[4]); F1=int(argv[5])
D=json.load(open('/tmp/scratch/v3/lockup_contours.json'))
S=0.01
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene

def build_curve(name,contours,ox,oy,mat,extrude,bevel):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='2D'; cu.resolution_u=20
    cu.fill_mode='BOTH'; cu.extrude=extrude; cu.bevel_depth=bevel; cu.bevel_resolution=5
    for c in contours:
        pts=[];
        sp=cu.splines.new('BEZIER'); sp.use_cyclic_u=True
        nodes=[]  # [co, hl, hr]
        cur=None
        for seg in c:
            if seg[0]=='M':
                cur=Vector((seg[1],seg[2])); nodes.append([cur.copy(),cur.copy(),cur.copy()])
            elif seg[0]=='L':
                p=Vector((seg[1],seg[2])); nodes[-1][2]=nodes[-1][0].copy(); nodes.append([p,p.copy(),p.copy()])
            elif seg[0]=='C':
                c1=Vector((seg[1],seg[2])); c2=Vector((seg[3],seg[4])); p=Vector((seg[5],seg[6]))
                nodes[-1][2]=c1; nodes.append([p,c2,p.copy()])
        # close: merge last into first if coincident
        if (nodes[-1][0]-nodes[0][0]).length<1e-4 and len(nodes)>1:
            nodes[0][1]=nodes[-1][1]; nodes.pop()
        sp.bezier_points.add(len(nodes)-1)
        for bp,(co,hl,hr) in zip(sp.bezier_points,nodes):
            f=lambda v: Vector(((v.x+ox)*S,-(v.y+oy)*S,0))
            bp.co=f(co); bp.handle_left=f(hl); bp.handle_right=f(hr)
            bp.handle_left_type='FREE'; bp.handle_right_type='FREE'
    ob=bpy.data.objects.new(name,cu); ob.data.materials.append(mat)
    return ob

def metal(name,base,rough,coat=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*base,1); b.inputs['Metallic'].default_value=1.0
    b.inputs['Roughness'].default_value=rough
    try:
        b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=0.12
    except KeyError: pass
    return m
MAT=metal('bronze',(0.47,0.29,0.13),0.32,0.35)
MAT2=metal('bronze_title',(0.46,0.28,0.12),0.27,0.35)

root=bpy.data.objects.new('lockup_root',None); sc.collection.objects.link(root)
def bbox(group):
    xs=[];ys=[]
    for g in group:
        for c in g['contours']:
            for seg in c:
                v=seg[1:]
                for i in range(0,len(v),2): xs.append(g['x']+v[i]); ys.append(g['y']+v[i+1])
    return min(xs),max(xs),min(ys),max(ys)
# year
yb=bbox(D['year']); ycx=(yb[0]+yb[1])/2; ybase=D['year'][0]['y']
# title (tighten tracking by K about its own centre)
K=0.84
tb0=bbox(D['title']); tcx0=(tb0[0]+tb0[1])/2
for g in D['title']: g['x']=tcx0+(g['x']-tcx0)*K
tb=bbox(D['title']); tcx=(tb[0]+tb[1])/2; tbase=D['title'][0]['y']
yw=yb[1]-yb[0]; tw=tb[1]-tb[0]
print('year width pt',round(yw),'title width pt',round(tw))
YEAR_EXTR=0.26; YEAR_BEV=0.07
TIT_EXTR=0.065; TIT_BEV=0.012
# layout in 'pt' offsets: year baseline at 0; title baseline below
Y_TITLE=-(ybase) # placeholder
for i,g in enumerate(D['year']):
    ob=build_curve('y%d'%i,g['contours'],g['x']-ycx,g['y']-ybase,MAT,YEAR_EXTR,YEAR_BEV); ob.parent=root; sc.collection.objects.link(ob)
TITLE_DROP=172   # pt below year baseline to title baseline
for i,g in enumerate(D['title']):
    ob=build_curve('t%d'%i,g['contours'],g['x']-tcx,g['y']-tbase+TITLE_DROP,MAT2,TIT_EXTR,TIT_BEV); ob.parent=root; sc.collection.objects.link(ob)
# ornament row: rules + diamond between year and title
ROW_Y=TITLE_DROP-92   # pt (centre of ornament row, in pt below year baseline, positive down)
def rect_contour(x0,y0,x1,y1): return [[('M',x0,y0),('L',x1,y0),('L',x1,y1),('L',x0,y1),('Z',)]]
half=tw/2*0.80; gapw=40; th=1.5
for name,(a,b) in {'rl':(-half,-gapw),'rr':(gapw,half)}.items():
    ob=build_curve(name,rect_contour(a,-th,b,th),0,ROW_Y,MAT,0.05,0.008); ob.parent=root; sc.collection.objects.link(ob)
d=11.0
ob=build_curve('dia',[[('M',0,-d),('L',d,0),('L',0,d),('L',-d,0),('Z',)]],0,ROW_Y,MAT,0.07,0.012); ob.parent=root; sc.collection.objects.link(ob)
# centre vertically about the lockup: year top ~ -265, title bottom ~ TITLE_DROP
cy=(-(ybase-yb[2])*-1)  # unused
mid_pt=(-(ybase-yb[2]) + TITLE_DROP)/2   # vertical centre in svg-down pt relative to year baseline
root.location=(0,mid_pt*S,0)  # shift so centre at origin (svg-down => blender -y; we negate in f, so +mid)

# pose parent
pose=bpy.data.objects.new('pose',None); sc.collection.objects.link(pose); root.parent=pose

# shadow catcher plane behind
bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,-1.7))
pl=bpy.context.active_object; MODE=os.environ.get('MODE','text'); pl.is_shadow_catcher=True; pl.hide_render=(MODE=='text')
if MODE=='shadow':
    for ob in bpy.data.objects:
        if ob.type=='CURVE': ob.visible_camera=False
pl.data.materials.append(bpy.data.materials.new('catch'))

# world: warm studio gradient
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; nt.nodes.clear()
tc=nt.nodes.new('ShaderNodeTexCoord'); sep=nt.nodes.new('ShaderNodeSeparateXYZ'); mp=nt.nodes.new('ShaderNodeMapRange')
cr=nt.nodes.new('ShaderNodeValToRGB'); bg=nt.nodes.new('ShaderNodeBackground'); out=nt.nodes.new('ShaderNodeOutputWorld')
nt.links.new(tc.outputs['Generated'],sep.inputs[0]); nt.links.new(sep.outputs['Y'],mp.inputs['Value'])
mp.inputs['From Min'].default_value=0.2; mp.inputs['From Max'].default_value=0.9
nt.links.new(mp.outputs['Result'],cr.inputs['Fac']); nt.links.new(cr.outputs['Color'],bg.inputs['Color']); nt.links.new(bg.outputs['Background'],out.inputs['Surface'])
cr.color_ramp.elements[0].color=(0.05,0.03,0.02,1); cr.color_ramp.elements[1].color=(1.0,0.93,0.80,1)
cr.color_ramp.elements.new(0.5).color=(0.28,0.18,0.10,1)
bg.inputs['Strength'].default_value=(0.9 if MODE!='shadow' else 0.0)

def area(name,loc,rot,size,power,color=(1.0,0.94,0.84),shape='RECTANGLE',sy=None):
    l=bpy.data.lights.new(name,'AREA'); l.shape=shape; l.size=size
    if sy: l.size_y=sy
    l.energy=power; l.color=color
    ob=bpy.data.objects.new(name,l); ob.visible_camera=False; ob.visible_glossy=True; ob.location=loc; ob.rotation_euler=[math.radians(a) for a in rot]; sc.collection.objects.link(ob); return ob
key=area('key',(-7.5,4.0,7.5),(0,0,0),(7.0 if MODE!='shadow' else 2.4),1500,(1.0,0.92,0.80),sy=(5.0 if MODE!='shadow' else 2.0))
rim=area('rim',(8.5,-1.0,4.0),(0,0,0),2.0,700,(1.0,0.85,0.65),sy=9.0)
fill=area('fill',(2.0,-7.5,5.0),(0,0,0),9.0,260,(0.95,0.88,0.80),sy=3.0)
def aim(ob,target=(0,0,0)):
    d=Vector(target)-ob.location; ob.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
for o in (key,rim,fill): aim(o)
if MODE=='shadow':
    for o in (rim,fill): o.hide_render=True
sweep=area('sweep',(-14,0,6.0),(0,0,0),0.28,0,(1.0,0.97,0.9),sy=18.0)
sweep_target=Vector((0,0,0))

cam=bpy.data.cameras.new('cam'); cam.lens=96; cam.sensor_width=36
co=bpy.data.objects.new('cam',cam); co.location=(0,0,34); sc.collection.objects.link(co); sc.camera=co
co.rotation_euler=(0,0,0)

sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SAMPLES
sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'
sc.cycles.max_bounces=6; sc.cycles.glossy_bounces=4
sc.cycles.film_exposure=1.0
sc.render.film_transparent=True
sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.color_depth='8'
sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
sc.render.threads=4

def lerp(a,b,t): return a+(b-a)*t
def ease(t): return t*t*(3-2*t)
N=F1-F0
ONLY=[int(x) for x in os.environ.get('ONLY','').split(',') if x]
for k,fr in enumerate(range(F0,F1+1)):
    if ONLY and k not in ONLY: continue
    t=0.0 if N==0 else k/N
    # pose settle 13/-22 -> 9/-16 (kfpreset entry pose to a calmer rest)
    e=ease(min(1,t*1.15))
    pose.rotation_euler=(math.radians(lerp(13,9,e)),math.radians(lerp(-22,-16,e)),0)
    # glint sweep: strip light travels left->right on a -28 deg diagonal, one pass
    p=min(1.0,max(0.0,(t-0.04)/0.92))
    x=lerp(-13,13,p)
    sweep.location=(x,-x*math.tan(math.radians(28))*0.35,6.0)
    aim(sweep,(x*0.15,0,0))
    sweep.rotation_euler.rotate_axis('Z',math.radians(-28))
    sweep.data.energy=(900*math.sin(math.pi*p)**1.6 if (0.0<p<1.0 and MODE!='shadow') else 0)
    sc.render.filepath=f"{OUT}{MODE}_{fr:03d}.png"
    bpy.ops.render.render(write_still=True)
    print("rendered",sc.render.filepath,flush=True)
