import bpy, sys, time, math, os
engine = sys.argv[sys.argv.index('--')+1]
out = sys.argv[sys.argv.index('--')+2]
samples = int(sys.argv[sys.argv.index('--')+3])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.resolution_x, sc.render.resolution_y = 1280, 720
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = 'PNG'
sc.render.film_transparent = False
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
w.node_tree.nodes['Background'].inputs[0].default_value = (0.96,0.94,0.91,1)
# 101-ish layered planes with ivory matte back (emulates Jan stack)
mat_front = bpy.data.materials.new('front'); mat_front.use_nodes = True
mat_front.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.95,0.92,0.85,1)
N=int(os.environ.get('NPL','101'))
for i in range(N):
    bpy.ops.mesh.primitive_plane_add(size=1)
    o = bpy.context.active_object
    o.scale = (3.0*0.75, 3.0, 1)
    o.location = (0, 0, i*0.02)
    o.rotation_euler = (math.radians(55), 0, math.radians(-30))
    o.data.materials.append(mat_front)
    # thickness
    m = o.modifiers.new('solid','SOLIDIFY'); m.thickness = 0.004
bpy.ops.object.light_add(type='AREA', location=(2,-3,5)); l = bpy.context.active_object; l.data.energy = 600; l.data.size = 4
bpy.ops.object.camera_add(location=(0,-9,3.5), rotation=(math.radians(75),0,0)); sc.camera = bpy.context.active_object
sc.render.engine = engine
if engine == 'CYCLES':
    sc.cycles.device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 4
else:
    try: sc.eevee.taa_render_samples = samples
    except Exception as e: print('eevee samples err', e)
sc.render.filepath = out
t = time.time()
bpy.ops.render.render(write_still=True)
print('ENGINE', engine, 'samples', samples, 'SECONDS %.2f' % (time.time()-t))
