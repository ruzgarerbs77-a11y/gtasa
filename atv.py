# Çalıştırma: python atv.py   (pip install bpy, Python 3.11)
import bpy
from math import pi, sin, cos
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)

def M(name, hexc):
    m = bpy.data.materials.new(name); m.use_nodes = True
    lin = [((hexc >> s & 255) / 255) ** 2.2 for s in (16, 8, 0)]
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*lin, 1)
    return m
red, black, metal, skin, jacket, helmet = [M(n, c) for n, c in (
    ('boya', 0xd83a2e), ('lastik', 0x1c1c1c), ('metal', 0x9a9a9a),
    ('ten', 0xc98e6a), ('mont', 0x2f4a6b), ('kask', 0xf2efe6))]

def done(mat, bevel=0):
    o = bpy.context.object; o.data.materials.append(mat)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3
        bpy.ops.object.modifier_apply(modifier='b')
    return o
def box(p, s, mat, rx=0, bevel=.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, scale=s, rotation=(rx, 0, 0))
    return done(mat, bevel)
def rod(a, b, r, mat):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(a+b)/2,
        rotation=d.to_track_quat('Z', 'Y').to_euler())
    return done(mat)
def ball(p, r, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p); return done(mat)
def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join(); objs[0].name = name

body = [box((0, 0, .78), (.9, 1.9, .35), red, bevel=.14), box((0, .45, 1.05), (.75, .7, .3), red, bevel=.13),
        box((0, -.3, 1.08), (.5, .9, .18), black, bevel=.08), box((0, 0, .55), (.6, 1.5, .25), metal)]
# çamurluklar
for x in (-.9, .9):
    for y in (-.85, .85):
        body += [box((x, y, 1.09), (.6, .6, .08), red, bevel=.035),
                 box((x, y+.42, .97), (.6, .35, .08), red, -.6, .035),
                 box((x, y-.42, .97), (.6, .35, .08), red, .6, .035),
                 box((x*.6, y, 1.03), (.35, .5, .08), red)]
# amortisörler ve akslar
for x in (-1, 1):
    for y in (-.85, .85):
        a, b = Vector((x*.68, y, .5)), Vector((x*.38, y, 1.0))
        body += [rod(a, b, .035, metal), rod((0, y, .5), (x*.85, y, .5), .05, black)]
        for i in range(6):
            bpy.ops.mesh.primitive_torus_add(major_radius=.085, minor_radius=.022,
                location=a.lerp(b, .2 + i*.12), rotation=(b-a).to_track_quat('Z', 'Y').to_euler())
            body.append(done(metal))
# bagaj, gidon, far
for x in (-.45, -.15, .15, .45):
    body.append(rod((x, -.8, 1.3), (x, -1.35, 1.3), .025, black))
for y in (-.8, -1.35):
    body.append(rod((-.5, y, 1.3), (.5, y, 1.3), .03, black))
    for x in (-.4, .4): body.append(rod((x, y, .9), (x, y, 1.3), .025, black))
body += [rod((0, .55, 1.1), (0, .4, 1.55), .05, metal), rod((-.55, .4, 1.55), (.55, .4, 1.55), .04, black),
         ball((0, .96, .98), .13, helmet)]
# sürücü
body += [rod((0, -.38, 1.25), (0, -.12, 1.95), .24, jacket), ball((0, -.12, 1.95), .24, jacket),
         ball((0, -.03, 2.32), .25, helmet), box((0, .18, 2.32), (.3, .1, .12), black)]
for x in (-1, 1):
    body += [rod((x*.25, -.1, 1.9), (x*.42, .1, 1.6), .08, jacket), rod((x*.42, .1, 1.6), (x*.45, .4, 1.58), .07, jacket),
             ball((x*.45, .4, 1.57), .08, black),
             rod((x*.18, -.38, 1.22), (x*.45, .15, 1.18), .11, black), rod((x*.45, .15, 1.18), (x*.55, .2, .65), .09, black),
             box((x*.57, .27, .6), (.18, .34, .15), black)]
join(body, 'govde')

# dişli lastikler (dönsün diye ayrı nesneler)
for n, x, y in (('FL', -.95, .85), ('FR', .95, .85), ('RL', -.95, -.85), ('RR', .95, -.85)):
    w = [rod((x-.19, y, .5), (x+.19, y, .5), .44, black), rod((x-.21, y, .5), (x+.21, y, .5), .22, metal)]
    for i in range(16):
        a = i * pi / 8
        for s in (-.11, .11):
            w.append(box((x+s, y+.46*cos(a), .5+.46*sin(a)), (.2, .09, .1), black, a + (.0 if s < 0 else .12), 0))
    for i in range(5):
        a = i * 2*pi / 5
        w.append(rod((x, y, .5), (x + (.23 if x > 0 else -.23), y+.17*cos(a), .5+.17*sin(a)), .025, black))
    join(w, 'teker_' + n)

bpy.ops.export_scene.gltf(filepath='atv.glb', export_format='GLB')
