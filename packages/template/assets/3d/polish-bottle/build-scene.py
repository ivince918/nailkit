import bpy, math
from mathutils import Vector
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
def mat(name,color,rough=.3,metal=0,trans=0):
 m=bpy.data.materials.new(name);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough
 p.inputs['Metallic'].default_value=metal;p.inputs['Transmission Weight'].default_value=trans
 p.inputs['Coat Weight'].default_value=.35;p.inputs['Coat Roughness'].default_value=.12
 m.diffuse_color=(*color,1);return m
lacquer=mat('Lacquer',(.287,.521,.658),.18)
cap=mat('Cap',(.88,.82,.69),.25)
glass=mat('Glass',(.92,.95,.96),.09,0,1)
collar=mat('Collar',(.65,.46,.25),.22,.7)
def box(name,dims,loc,material,bevel):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
 o=bpy.context.object;o.name=name;o.dimensions=dims
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 b=o.modifiers.new('Soft molded edges','BEVEL');b.width=bevel;b.segments=6
 o.modifiers.new('Weighted face normals','WEIGHTED_NORMAL')
 o.data.materials.append(material)
 return o
body=box('Bottle_Lacquer',(.041,.028,.045),(0,0,.028),lacquer,.006)
base=box('Bottle_GlassFoot',(.045,.032,.008),(0,0,.007),glass,.003)
def cylinder(name,radius,depth,z,material):
 bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=radius,depth=depth,location=(0,0,z))
 o=bpy.context.object;o.name=name;o.data.materials.append(material)
 b=o.modifiers.new('Soft rim','BEVEL');b.width=.0013;b.segments=3
 o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 for p in o.data.polygons:p.use_smooth=True
 return o
cylinder('Bottle_Neck',.009,.009,.053,glass)
cylinder('Bottle_Collar',.0126,.003,.056,collar)
cylinder('Bottle_Cap',.0128,.038,.076,cap)
world=bpy.data.worlds.new('Warm studio');world.use_nodes=True
world.node_tree.nodes.get('Background').inputs[0].default_value=(.8,.84,.9,1)
world.node_tree.nodes.get('Background').inputs[1].default_value=.5;scene.world=world
def point(name,loc,power,radius):
 d=bpy.data.lights.new(name,'POINT');d.energy=power;d.shadow_soft_size=radius
 o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc
point('LGT_key',(-.11,-.13,.17),9,.065)
point('LGT_fill',(.13,-.04,.09),3,.07)
point('LGT_rim',(.04,.12,.16),7,.04)
d=bpy.data.cameras.new('CAM_delivery');cam=bpy.data.objects.new('CAM_delivery',d)
scene.collection.objects.link(cam);cam.location=(.10,-.19,.105)
cam.rotation_euler=(Vector((0,0,.047))-cam.location).to_track_quat('-Z','Y').to_euler()
d.type='ORTHO';d.ortho_scale=.13;scene.camera=cam
scene.render.engine='BLENDER_EEVEE'
scene.render.resolution_x=480;scene.render.resolution_y=600;scene.render.resolution_percentage=100
scene.render.film_transparent=True
scene.render.image_settings.media_type='IMAGE';scene.render.image_settings.file_format='PNG'
out=artifacts.file(name='bottle-blockout.png',media_type='image/png');scene.render.filepath=str(out.path)
bpy.ops.render.render(write_still=True);out.publish()
result={'objects':[(o.name,[round(v,4) for v in o.dimensions]) for o in scene.objects if o.type=='MESH'],'materialNames':[m.name for m in bpy.data.materials]}

