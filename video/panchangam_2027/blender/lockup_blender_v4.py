import bpy, json, math, sys, os
from mathutils import Vector, Euler
# usage: blender-python lockup_blender.py -- out_prefix W H samples frame_start frame_end [stills_only]
argv=sys.argv[sys.argv.index('--')+1:]
OUT=argv[0]; W=int(argv[1]); H=int(argv[2]); SAMPLES=int(argv[3]); F0=int(argv[4]); F1=int(argv[5])
D=json.load(open('/tmp/scratch/v4/lockup_v4_contours.json'))
S=0.00332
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

def metal(name,base,rough,coat=0.0,metallic=None):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*base,1); b.inputs['Metallic'].default_value=(float(os.environ.get('METAL','0.90')) if metallic is None else metallic)
    b.inputs['Roughness'].default_value=rough
    try:
        b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=0.12
    except KeyError: pass
    return m
BASE=(0.66,0.46,0.21)   # one brighter bronze-gold for the numerals AND the title (the v3 title read darker)
MAT=metal('bronze',BASE,0.26,0.35)
MAT2=metal('bronze_title',BASE,float(os.environ.get('TROUGH','0.30')),0.35,float(os.environ.get('TMETAL','0.55')))

root=bpy.data.objects.new('lockup_root',None); sc.collection.objects.link(root)
def bbox(group):
    xs=[];ys=[]
    for g in group:
        for c in g['contours']:
            for seg in c:
                v=seg[1:]
                for i in range(0,len(v),2): xs.append(g['x']+v[i]); ys.append(g['y']+v[i+1])
    return min(xs),max(xs),min(ys),max(ys)
# --- v4 lockup (units: numeral em = 1000, y down; numerals baseline 0, lining figures, Playfair Display Black)
YR=D['year']; TI=D['title']
YEAR_EXTR=0.200; YEAR_BEV=0.052
TIT_EXTR=0.040; TIT_BEV=0.008          # v3: 0.065 / 0.012  (about 40 % thinner)
TIT_BASE=float(os.environ.get('TBASE','262.0'))                           # title baseline below the numerals' baseline (cap top ~ +131)
for i,g in enumerate(YR):
    ob=build_curve('y%d'%i,g['contours'],g['x'],g['y'],MAT,YEAR_EXTR,YEAR_BEV); ob.parent=root; sc.collection.objects.link(ob)
for i,g in enumerate(TI):
    ob=build_curve('t%d'%i,g['contours'],g['x'],g['y']+TIT_BASE,MAT2,TIT_EXTR,TIT_BEV); ob.parent=root; sc.collection.objects.link(ob)
# symmetric tapered hairline dividers flanking the numerals at mid-height, a small diamond at each inner end
MID=-354.0; R_IN=1230.0; LEN=300.0; THK=float(os.environ.get('THK','22.0')); DIA=(13.0,17.0)
for sgn,name in ((-1,'dl'),(1,'dr')):
    xi=sgn*R_IN; xo=sgn*(R_IN+LEN)
    ob=build_curve(name,[[('M',xi,-THK/2),('L',xo,0),('L',xi,THK/2),('Z',)]],0,MID,MAT,0.030,0.006); ob.parent=root; sc.collection.objects.link(ob)
    cx=xi-sgn*4
    ob=build_curve(name+'d',[[('M',cx,-DIA[1]),('L',cx+DIA[0],0),('L',cx,DIA[1]),('L',cx-DIA[0],0),('Z',)]],0,MID,MAT,0.045,0.008); ob.parent=root; sc.collection.objects.link(ob)
TOP=-722.0; BOT=TIT_BASE+3.0
cdown=(TOP+BOT)/2
root.location=(0,cdown*S,0)

# pose parent
pose=bpy.data.objects.new('pose',None); sc.collection.objects.link(pose); root.parent=pose

# shadow catcher plane behind
bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,-1.25))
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
sweepT=area('sweepT',(-14,-2.0,6.0),(0,0,0),0.20,0,(1.0,0.96,0.86),sy=9.0)
# soft warm front-top softbox that lifts the thin title face to the numerals' brightness
face=area('face',(0.0,-4.5,10.0),(0,0,0),(9.0 if MODE!='shadow' else 2.0),(float(os.environ.get('FACE','500')) if MODE!='shadow' else 0),(1.0,0.93,0.82),sy=2.2)
def aimf(ob,target): aim(ob,target)
aimf(face,(0,-0.8,0))
rx=bpy.data.collections.new('title_rx'); sc.collection.children.link(rx)
for ob in bpy.data.objects:
    if ob.type=='CURVE' and ob.name.startswith('t') and ob.name[1:].isdigit(): rx.objects.link(ob)
face.light_linking.receiver_collection=rx      # the soft front softbox lights ONLY the title (numerals keep the v3-style rig)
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
def strip(light,p,energy,tilt):
    x=lerp(-13,13,p)
    light.location=(x,-x*math.tan(math.radians(28))*0.35,6.0)
    aim(light,(x*0.15,0,0)); light.rotation_euler.rotate_axis('Z',math.radians(tilt))
    light.data.energy=energy
for k,fr in enumerate(range(F0,F1+1)):
    if ONLY and k not in ONLY: continue
    t=0.0 if N==0 else k/N
    e=ease(min(1,t*1.15))
    pose.rotation_euler=(math.radians(lerp(13,9,e)),math.radians(lerp(-22,-16,e)),0)
    # pass A: strip light across the numerals, k=0..9 ; pass B: across TRADITIONAL CALENDAR, k=6..(past the end): still moving at 10.00 s
    pa=(k-0.0)/9.5; pb=(k-6.0)/14.0
    if MODE=='shadow':
        sweep.data.energy=0; sweepT.data.energy=0
    else:
        strip(sweep,min(1,max(0,pa)),(900*math.sin(math.pi*pa)**1.6 if 0<pa<1 else 0),-28)
        strip(sweepT,min(1,max(0,pb)),(float(os.environ.get('SWT','380'))*math.sin(math.pi*pb)**1.6 if 0<pb<1 else 0),-28)
        sweepT.location.y-=1.6
    sc.render.filepath=f"{OUT}{MODE}_{fr:03d}.png"
    bpy.ops.render.render(write_still=True)
    print("rendered",sc.render.filepath,flush=True)
