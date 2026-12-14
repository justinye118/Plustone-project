"""Blender 5: run in background to build the step 06 insert."""
import bpy as b, math, os
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
b.context.preferences.edit.keyframe_new_interpolation_type='LINEAR'
b.context.preferences.filepaths.save_version=0
s.render.engine='CYCLES'
s.cycles.samples=5
s.cycles.max_bounces=0
s.cycles.use_denoising=True
s.render.resolution_x=920
s.render.resolution_y=640
s.render.resolution_percentage=100
s.render.fps=24
s.frame_end=240
s.render.filepath=os.path.join(os.environ.get('CUT_FRAMES','/private/tmp/plcutframes'),'frame')
s.world=b.data.worlds.new('Studio')
s.world.color=(.42,.46,.5)
s.view_settings.view_transform='AgX'
def mat(name,color,metal=0):
 m=b.data.materials.new(name);m.use_nodes=True
 n=m.node_tree.nodes.get('Principled BSDF')
 n.inputs['Base Color'].default_value=(*color,1)
 n.inputs['Metallic'].default_value=metal
 return m
ivory=mat('Mineral face',(.75,.69,.57))
edge=mat('Blue core',(.19,.43,.5))
steel=mat('Brushed metal',(.5,.55,.57),.65)
dark=mat('Rubber',(.019,.028,.031))
teal=mat('Housing',(.025,.21,.185))
orange=mat('Guide',(.96,.22,.035))
floor=mat('Slate',(.046,.073,.08))
def box(name,p,dim,m,r=.01,parent=None):
 b.ops.mesh.primitive_cube_add(size=1,location=p)
 o=b.context.object;o.name=name;o.dimensions=dim;b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  mod=o.modifiers.new('Edge','BEVEL');mod.width=r;mod.segments=3
 o.data.materials.append(m);o.parent=parent
 return o
def cyl(name,p,r,h,m,axis,parent):
 b.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=h,location=p,rotation=axis)
 o=b.context.object;o.name=name;o.data.materials.append(m);o.parent=parent
 return o
def move(o,axis,keys):
 for f,x in keys:
  o.location[axis]=x;o.keyframe_insert('location',index=axis,frame=f)
box('Table',(0,0,-.37),(100,100,.1),floor)
for x in [-1.7,1.5]:
 box('Support',(x,0,-.23),(.42,5.3,.18),dark)
for x,w in [(-.85,3.1),(1.56,1.68)]:
 for z,h,m in [(-.085,.11,edge),(-.015,.03,ivory)]:
  o=box('Panel',(x,0,z),(w,5,h),m,.004)
  if x>0:move(o,0,[(1,x),(208,x),(235,x+.34)])
bridge=box('Uncut surface',(.71,0,-.016),(.024,1,.032),ivory,0)
for f,y in [(1,-2.05),(205,2.5)]:
 bridge.scale.y=2.5-y;bridge.keyframe_insert('scale',index=1,frame=f)
 bridge.location.y=(2.5+y)/2;bridge.keyframe_insert('location',index=1,frame=f)
for j in range(32):
 mark=box('Cut line',(.71,-2.42+j*.155,.003),(.023,.092,.005),orange,0)
 f=round(1+(j*.155-.37)*45)
 mark.hide_render=False;mark.keyframe_insert('hide_render',frame=f-1)
 mark.hide_render=True;mark.keyframe_insert('hide_render',frame=f)
box('Straightedge',(1.06,0,.049),(.21,5.32,.094),steel)
box('Guide channel',(1.08,0,.097),(.03,5.32,.006),dark)
b.ops.object.empty_add();tool=b.context.object;tool.name='Cutter'
move(tool,1,[(1,-2.05),(205,2.5),(240,3.68)])
tool.location.x=.71
box('Shoe',(0,0,.035),(.46,.98,.064),steel,.02,tool)
cyl('Wheel',(-.02,0,.15),.36,.024,steel,(0,math.pi/2,0),tool)
cyl('Guard',(-.02,0,.27),.39,.115,dark,(0,math.pi/2,0),tool)
box('Drive',(-.13,0,.435),(.35,.62,.46),teal,.075,tool)
cyl('Motor',(-.38,0,.39),.205,.6,teal,(0,math.pi/2,0),tool)
cyl('Cap',(-.7,0,.39),.2,.06,dark,(0,math.pi/2,0),tool)
for j in range(5):box('Vent',(-.6+j*.043,0,.593),(.02,.15,.015),dark,.006,tool)
for y in [-.24,.24]:box('Grip support',(-.14,y,.74),(.14,.12,.33),teal,.043,tool)
box('Handle',(-.14,0,.91),(.17,.62,.155),dark,.06,tool)
box('Switch',(-.14,-.16,.99),(.08,.125,.022),orange,.01,tool)
# Hose runs off the work surface toward the collector, as in figure E.
cyl('Extraction port',(.055,-.295,.37),.081,.34,(steel),(math.pi/2,0,0),tool)
cyl('Coupling',(.055,-.47,.37),.095,.14,dark,(math.pi/2,0,0),tool)
curve=b.data.curves.new('Dust extraction hose','CURVE')
curve.dimensions='3D';curve.bevel_depth=.072;curve.bevel_resolution=4
tube=b.data.objects.new('To dust collector',curve)
s.collection.objects.link(tube);tube.parent=tool;curve.materials.append(dark)
line=curve.splines.new('BEZIER')
points=[(.055,-.5,.37),(.06,-.9,.33),(.53,-1.55,.31),(.88,-2.2,.15),(1.23,-4.6,.09),(1.35,-9,.09)]
line.bezier_points.add(len(points)-1)
for point,co in zip(line.bezier_points,points):
 point.co=co;point.handle_left_type=point.handle_right_type='AUTO'
for i in range(14):
 cyl('Flex ring',(.056,-.54-.026*i,.37-.002*i),.078,.012,floor,(math.pi/2+.08,0,0),tool)
b.ops.object.light_add(type='AREA',location=(-3,-4,7))
light=b.context.object;light.data.energy=850;light.data.size=3
b.ops.object.camera_add(location=(5,-7,8.5))
cam=b.context.object;s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=8.2
cam.rotation_euler=(Vector((.25,0,0))-cam.location).to_track_quat('-Z','Y').to_euler()
move(cam,0,[(1,4.7),(240,5.35)])
for name in ['Straightedge','Guide channel']:
 o=b.data.objects[name];move(o,0,[(208,o.location.x),(235,o.location.x+.34)])
s.frame_set(1)
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('edit/panel_cut.blend'))
