"""Run inside Blender with Field.blend loaded. Only outputs, never saves/modifies source.
Usage: blender -b <Field.blend> --python-exit-code 1 --python render_portraits.py -- <source_dir> <output_dir>
Nine neutral close-up samples using existing RC3 rig. Not new faces or expressions.
"""
import bpy, sys, json, math, hashlib, zipfile
from pathlib import Path
from mathutils import Matrix as M, Vector as V
args=sys.argv[sys.argv.index('--')+1:]
if len(args)!=2: raise ValueError('Expected AS3 source directory and output directory')
source,out=map(lambda x:Path(x).resolve(),args);out.mkdir(parents=True,exist_ok=True)
sys.path.insert(0,str(source))
from pose import pose, I, spec, people, zeds, npcs, coat
S=bpy.context.scene;rig=bpy.data.objects['Courier • controls'];cam=S.camera
if not cam:raise RuntimeError('AS3 scene camera missing')
J=json.loads(S['joints']);refs=json.loads(S['refs'])
rig.animation_data_clear()
lights=[o for o in S.objects if o.type=='LIGHT'];initial=[o.location.copy() for o in lights]
# Existing RC3 scene materials; no external addon needed for baked Field.blend.
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=24
if hasattr(S.cycles,'use_denoising'):S.cycles.use_denoising=True
S.render.resolution_x=640;S.render.resolution_y=720;S.render.resolution_percentage=100
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
S.render.film_transparent=True;S.render.use_file_extension=True
cam.data.type='ORTHO';cam.data.ortho_scale=.79
ids=['courier_unarmed','elder','guest','kid','injured','clerk','clinic','resident','technician']
def set_coat(id):
    if id in people:return
    color=coat[(zeds+npcs).index(id)]
    for k in ('coat','hood','stripe'):
        mat=bpy.data.materials.get(k)
        if not mat or not mat.use_nodes:continue
        node=mat.node_tree.nodes.get('Principled BSDF')
        if not node:continue
        s=node.inputs['Base Color']
        for link in list(s.links):mat.node_tree.links.remove(link)
        s.default_value=[(int(color[j:j+2],16)/255)**2.2 for j in (0,2,4)]+[1]
records=[]
for id in ids:
    d,sockets=pose(id,'Idle',0,J,refs,{})
    for k,bone in rig.pose.bones.items():bone.matrix_basis=d.get(k,I)
    for o in S.objects:
        if 'bone' in o:o.hide_render=o['bone'] not in d
    set_coat(id)
    angle=math.pi/2+.24;el=math.radians(8)
    rot=M.Rotation(angle,3,'Z')@M.Rotation(math.pi/2-el,3,'X')
    target=sockets['skull']+V((0,0,-.13))
    cam.rotation_euler=rot.to_euler();cam.location=target+rot@V((0,0,20))
    for o,pos in zip(lights,initial):
        o.location=M.Rotation(angle-math.pi/4,3,'Z')@pos
        o.rotation_euler=(V((0,0,1.40))-o.location).to_track_quat('-Z','Y').to_euler()
    bpy.context.view_layer.update()
    dest=out/(id+'_neutral.png')
    S.render.filepath=str(dest);bpy.ops.render.render(write_still=True)
    if not dest.is_file() or dest.stat().st_size<1000:raise RuntimeError('Missing render '+str(dest))
    records.append({'actor':id,'file':dest.name,'bytes':dest.stat().st_size,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest()})
    print('YAR56_OK',id,flush=True)
manifest=out/'RENDER_MANIFEST.json'
manifest.write_text(json.dumps({'schema':1,'blender':bpy.app.version_string,'rig':'AS3 RC3 Field.blend','kind':'neutral reference only','renders':records},indent=2,ensure_ascii=False),encoding='utf-8')
with zipfile.ZipFile(out/'YAR56_BLENDER_PORTRAITS_RETURN.zip','w',zipfile.ZIP_DEFLATED) as z:
    for item in [manifest]+[out/r['file'] for r in records]:z.write(item,item.name)
print('YAR56_RETURN',out/'YAR56_BLENDER_PORTRAITS_RETURN.zip',flush=True)
