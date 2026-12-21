import bpy, time, math
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 32
sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 1280, 720
sc.render.filepath = '/tmp/scratch/probe/bpy_bench.png'
bpy.ops.mesh.primitive_grid_add(x_subdivisions=64, y_subdivisions=96, size=1)
sheet = bpy.context.active_object; sheet.scale = (3, 4, 1); sheet.rotation_euler = (math.pi/2, 0, 0)
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0.6, 0)); wall = bpy.context.active_object; wall.rotation_euler = (math.pi/2, 0, 0)
for o, col in ((sheet, (0.95, 0.92, 0.85, 1)), (wall, (0.42, 0.29, 0.17, 1))):
    m = bpy.data.materials.new('m'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = col; o.data.materials.append(m)
bpy.ops.object.light_add(type='AREA', location=(-4, -6, 3)); L = bpy.context.active_object; L.data.energy = 900; L.data.size = 4
L.rotation_euler = (math.radians(70), 0, math.radians(-30))
bpy.ops.object.camera_add(location=(0, -9, 0), rotation=(math.pi/2, 0, 0)); sc.camera = bpy.context.active_object; sc.camera.data.angle = math.radians(33)
t = time.time(); bpy.ops.render.render(write_still=True); print("CYCLES_CPU_1280x720_32spp_denoised_seconds", round(time.time() - t, 1))
