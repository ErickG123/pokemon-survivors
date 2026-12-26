import bpy,sys
from mathutils import Vector
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0]);out.parent.mkdir(parents=True,exist_ok=True)
scene=bpy.context.scene
bpy.ops.object.camera_add(location=(17,-5,24))
cam=bpy.context.object;cam.rotation_euler=(Vector((1,14,0))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO';cam.data.ortho_scale=32;scene.camera=cam
scene.render.engine='BLENDER_WORKBENCH'
scene.display.shading.light='STUDIO'
scene.display.shading.color_type='MATERIAL'
scene.display.shading.show_cavity=True
scene.display.shading.cavity_type='BOTH'
scene.display.shading.show_shadows=True
scene.render.resolution_x=1000;scene.render.resolution_y=700;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.filepath=str(out.resolve())
bpy.ops.render.render(write_still=True)
