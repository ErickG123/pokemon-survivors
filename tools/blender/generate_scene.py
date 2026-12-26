import bpy, math, random, json, os, sys, hashlib, argparse
from mathutils import Vector
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('--config',required=True)
p.add_argument('--output',required=True)
p.add_argument('--seed',type=int,required=True)
p.add_argument('--category',default='scene')
args=p.parse_args(sys.argv[sys.argv.index('--')+1:])
cfg=json.loads(Path(args.config).read_text(encoding='utf8'))
assert cfg['biome'] in ('forest','coast','base','caldera','observatory') and cfg['dimensions']=={'width':80,'depth':80}
coast=cfg['biome']=='coast'
caldera=cfg['biome']=='caldera'
observatory=cfg['biome']=='observatory'
base_hub=cfg['biome']=='base'
rng=random.Random(args.seed)
out=Path(args.output);out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True
 b=m.node_tree.nodes.get('Principled BSDF');b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=.85
 return m
soil=mat('Meadow',(.56,.44,.24) if coast else (.17,.14,.14) if caldera else (.22,.24,.29) if observatory else (.19,.32,.13));pathmat=mat('Ochre trail',(.69,.55,.33) if coast else (.32,.25,.22) if caldera else (.48,.46,.42) if observatory else (.47,.35,.19))
bark=mat('Cedar bark',(.21,.105,.055));leaf=[mat('Canopy '+str(i),c) for i,c in enumerate([(.055,.22,.12),(.10,.32,.16),(.20,.39,.13)])]
mat_shadow=mat('Contact shade',(.095,.17,.075))
stone=mat('Slate',(.18,.16,.17) if caldera else (.34,.36,.40) if observatory else (.24,.29,.28));moss=mat('Moss',(.45,.20,.08) if caldera else (.26,.34,.38) if observatory else (.25,.39,.17));water=mat('Lagoon',(.86,.28,.06) if caldera else (.025,.39,.51) if coast else (.045,.32,.34));gold=mat('Amber signal',(.9,.52,.12))
def finish(o,n,m):
 o.name=n;o.data.materials.append(m);return o
def ico(n,loc,scale,m):
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1,location=loc)
 o=bpy.context.object
 for v in o.data.vertices: v.co*=rng.uniform(.88,1.12)
 o.scale=scale
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return finish(o,n,m)
def cone(n,loc,r1,r2,depth,m,verts=8):
 bpy.ops.mesh.primitive_cone_add(vertices=verts,radius1=r1,radius2=r2,depth=depth,location=loc)
 return finish(bpy.context.object,n,m)
def box(n,loc,scale,m):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
 o=bpy.context.object;o.scale=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return finish(o,n,m)
def tree(x,y,s,idx):
 cone('Trunk_'+str(idx),(x,y,1.15*s),.42*s,.23*s,2.3*s,bark,7)

 # Flat contact shadows and two distinct crown silhouettes.
 cone('Tree shadow',(x+.28*s,y,.008),1.48*s,1.48*s,.012,mat_shadow,10)
 if coast:
  for j in range(6):
   ang=j*math.tau/6
   o=ico('Leaf cluster',(x+math.cos(ang)*.85*s,y+math.sin(ang)*.85*s,3.2*s),(1.3*s,.38*s,.34*s),leaf[j%3]);o.rotation_euler.z=ang
 elif idx%3==0:
  for j in range(3):
   z=(2.25+j*.95)*s
   o=cone('Crown '+str(idx)+' '+str(j),(x+(.17 if j%2 else -.12)*s,y,z),(1.75-j*.35)*s,.10*s,2.05*s,leaf[(idx+j)%3],7)
   o.rotation_euler.z=rng.random()
 else:
  for j in range(5):
   ang=j*math.tau/5
   ico('Leaf cluster',(x+math.cos(ang)*.85*s,y+math.sin(ang)*.85*s,(2.55+rng.random()*.45)*s),(1.12*s,1.05*s,1.2*s),leaf[(idx+j)%3])
  ico('Crown tip',(x,y,3.55*s),(1.05*s,1.05*s,1.15*s),leaf[2])

def rock(x,y,s,idx):
 ico('Rock_'+str(idx),(x,y,.42*s),(s,.77*s,.78*s),stone)
 ico('Lichen_'+str(idx),(x-.18*s,y,.95*s),(.65*s,.55*s,.20*s),moss)
box('Ground',(0,0,-.55),(80,80,1),soil)
# Flat walking surface at z=-0.05. Paths are thin surface overlays.
def trail(n,cx,cy,length,width,along_y):
 verts=[];faces=[]
 for j in range(41):
  t=(j/40-.5)*length;drift=math.sin(j*.37)*.18
  for side in [-1,1]:
   edge=side*width/2+rng.uniform(-.18,.18)+drift
   x,y=(cx+edge,cy+t) if along_y else (cx+t,cy+edge)
   verts.append((x,y,-.025))
 for j in range(40):faces.append((j*2,j*2+1,j*2+3,j*2+2) if along_y else (j*2+2,j*2+3,j*2+1,j*2))
 mesh=bpy.data.meshes.new(n);mesh.from_pydata(verts,[],faces);mesh.update()
 obj=bpy.data.objects.new(n,mesh);bpy.context.collection.objects.link(obj);finish(obj,n,pathmat)
trail('Main trail',-3,0,69,5,True)
trail('Cross trail',-1,12,36,3.2,False)
trail('Alternative trail',-13,-2,31,2.6,True)
box('Lake surface',(31,0,-.015),(17,77,.04),water)
for i in range(24):
 y=-36+i*3.1
 rock(22+rng.uniform(-.45,.45),y,rng.uniform(.35,.7),1000+i)
colliders=[]
# Ground color patches and small ripples add scale to the landscape.
for i in range(170):
 x=rng.uniform(-38,20);y=rng.uniform(-38,38)
 if abs(x+3)<3 or abs(y-12)<2 or abs(x+13)<2:continue
 o=cone('Meadow patch',(x,y,-.034),rng.uniform(.22,.75),rng.uniform(.22,.75),.008,moss,7)
for i in range(45):
 x=rng.uniform(24,38);y=rng.uniform(-37,37)
 box('Water glint',(x,y,.016),(rng.uniform(.45,1.6),.035,.008),leaf[2])
# Clustered vegetation outside the main corridors and clearings.
for i in range(110):
 x=rng.uniform(-37,20);y=rng.uniform(-37,37)
 if abs(x+3)<5 or abs(y-12)<4 or abs(x+13)<3 or (x*x+(y-13)**2)<75: continue
 s=rng.uniform(.65,1.25);tree(x,y,s,i)
 colliders.append({'x':x,'z':-y,'r':.48*s,'kind':'tree'})
for i in range(24):
 x=rng.uniform(-35,20);y=rng.uniform(-35,35)
 if abs(x+3)<4 or abs(y-12)<3 or abs(x+13)<2:continue
 s=rng.uniform(.6,1.25);rock(x,y,s,i)
 colliders.append({'x':x,'z':-y,'r':s*.8,'kind':'rock'})
for i in range(100):
 x=rng.uniform(-37,20);y=rng.uniform(-37,37)
 if abs(x+3)<3 or abs(y-12)<2 or abs(x+13)<2:continue
 if i%4==0:
  cone('Mushroom stem',(x,y,.22),.12,.09,.44,pathmat,6)
  ico('Mushroom cap',(x,y,.48),(.34,.34,.19),gold)
 else:
  for j in range(3):
   o=cone('Grass',(x+j*.12,y,.16),.09,.005,.35,leaf[2],4)
   o.rotation_euler.y=(j-1)*.22
# Batched, hand-shaped grass blades and trail gravel.
verts=[];faces=[]
for i in range(3800):
 x=rng.uniform(-39,21);y=rng.uniform(-39,39)
 ontrail=abs(x+3)<2.8 or abs(y-12)<1.8 or abs(x+13)<1.5
 if ontrail:continue
 h=rng.uniform(.12,.38)
 for j in range(3):
  a=rng.random()*math.tau;dx=math.cos(a)*.075;dy=math.sin(a)*.075
  n=len(verts);verts.extend([(x-dx,y-dy,-.035),(x+dx,y+dy,-.035),(x+dx*2,y+dy*2,h)])
  faces.append((n,n+1,n+2))
mesh=bpy.data.meshes.new('Meadow blades');mesh.from_pydata(verts,[],faces);mesh.update()
obj=bpy.data.objects.new('Meadow blades',mesh);bpy.context.collection.objects.link(obj);finish(obj,'Meadow blades',leaf[2])
for i in range(115):
 x=-3+rng.uniform(-2.5,2.5);y=rng.uniform(-34,34)
 ico('Trail gravel',(x,y,-.012),(rng.uniform(.04,.14),rng.uniform(.04,.13),.035),stone)
for i in range(65):
 x=rng.uniform(-36,19);y=rng.uniform(-36,36)
 if abs(x+3)<4 or abs(y-12)<3 or abs(x+13)<2:continue
 ico('Shrub',(x,y,.22),(.7,.58,.43),leaf[i%3])
# Ruin portal at objective, open center.
for x in [-.3,4.3]:
 for j in range(3):
  box('Ruin masonry',(x,17,j*.85+.4),(1.15,1.25,.8),stone)
box('Ruin lintel',(2,17,2.8),(6,1.4,.75),stone)
if base_hub:
 for bx,by,w,d,h in [(-14,-4,5,4,3),(12,-4,5,4,3),(-14,12,4,4,2.6)]:
  box('Hub wall',(bx,by,h/2),(w,d,h),stone)
  box('Hub roof',(bx,by,h+.35),(w+.6,d+.6,.7),gold)
  colliders.append({'x':bx,'z':-by,'r':max(w,d)*.55,'kind':'building'})
elif observatory:
 for ox,oy in [(-2,20),(6,20),(-2,12),(6,12)]:
  cone('Obs pillar',(ox,oy,2.2),.55,.42,4.4,stone,8)
ico('Relic',(2,16,.7),(.45,.45,.7),gold)
cone('Extraction ring',(-3,-30,.01),2,2,.04,gold,32)
for x in [-6,0]: cone('Beacon',(x,-30,.65),.22,.08,1.3,gold)
# Unit exports keep only the requested category.
if args.category!='scene':
 prefixes={'trees':('Trunk','Crown','Leaf cluster','Tree shadow'),'rocks':('Rock','Lichen'),'terrain':('Ground','Main trail','Cross trail','Alternative trail'),'water':('Lake surface','Water glint'),'ruins':('Ruin','Relic','Beacon','Extraction ring')}
 if args.category not in prefixes: raise ValueError('Categoria desconhecida')
 for o in list(bpy.context.scene.objects):
  if not o.name.startswith(prefixes[args.category]):bpy.data.objects.remove(o,do_unlink=True)
# Batch static geometry by material to reduce draw calls.
for material in list(bpy.data.materials):
 group=[o for o in bpy.context.scene.objects if o.type=='MESH' and len(o.data.materials)>0 and o.data.materials[0]==material]
 if not group: continue
 bpy.ops.object.select_all(action='DESELECT')
 for o in group: o.select_set(True)
 bpy.context.view_layer.objects.active=group[0]
 bpy.ops.object.join()
 bpy.context.object.name='Environment_'+material.name
# Export scene coordinates are glTF Y-up; Blender (x,y,z) maps to (x,z,-y).
bpy.ops.object.select_all(action='SELECT')
bpy.ops.wm.save_as_mainfile(filepath=str((out/'forest.blend').resolve()))
bpy.ops.export_scene.gltf(filepath=str((out/'forest.glb').resolve()),export_format='GLB',export_yup=True)
manifest={'schemaVersion':1,'id':cfg['id'],'seed':args.seed,'generator':'world-v2','biome':'forest' if base_hub else cfg['biome'],'category':args.category,'blender':bpy.app.version_string,'units':'meters','axes':'glTF Y-up; world x=Blender x, world z=-Blender y','license':'Original procedural geometry','visualStatus':'review-pending','colliders':colliders,'bounds':[-39,21,-39,39],'spawn':{'x':-3,'z':26},'objective':{'x':2,'z':-15},'exit':{'x':-3,'z':30},'water':{'minX':22,'maxX':40}}
manifest['sha256']=hashlib.sha256((out/'forest.glb').read_bytes()).hexdigest()
(out/'manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf8')
print('GENERATED',out,len(colliders))
