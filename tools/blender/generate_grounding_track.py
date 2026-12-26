import bpy, pathlib, json
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
out=pathlib.Path('assets/generated/grounding-track')
out.mkdir(parents=True,exist_ok=True)
def material(name,color):
 m=bpy.data.materials.new(name)
 m.diffuse_color=(*color,1)
 m.use_nodes=True
 m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*color,1)
 return m
floor=material('Floor',(.23,.39,.17))
stone=material('Ramp and steps',(.48,.45,.33))
water=material('Water',(.06,.34,.41))
rock=material('Obstacle',(.29,.31,.27))
def box(name,x,z,y,sx,sz,sy,mat):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
 o=bpy.context.object
 o.name=name
 o.dimensions=(sx,sz,sy)
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.append(mat)
box('Ground',0,0,-.55,24,12,1,floor)
verts=[(-5,2,-.05),(-5,-2,-.05),(1,2,-.05),(1,-2,-.05),(1,2,.75),(1,-2,.75)]
mesh=bpy.data.meshes.new('Ramp')
mesh.from_pydata(verts,[],[(0,1,5,4),(0,4,2),(1,3,5),(2,4,5,3)])
mesh.update()
o=bpy.data.objects.new('Ramp',mesh)
bpy.context.collection.objects.link(o)
o.data.materials.append(stone)
box('Platform',3,0,.35,4,4,.8,stone)
for x,top in [(5.5,.55),(6.5,.35),(7.5,.15)]:
 box('Step',x,0,(top-.05)/2,1,4,top+.05,stone)
box('Water',10.5,0,-.04,3,12,.02,water)
box('Obstacle',0,4,.45,1,1,1,rock)
bpy.ops.wm.save_as_mainfile(filepath=str((out/'track.blend').resolve()))
bpy.ops.export_scene.gltf(filepath=str((out/'track.glb').resolve()),export_format='GLB',export_yup=True)
