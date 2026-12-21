"""ZEUS architectural miniature world generator for Blender 5.x.

Builds nine modular GLB assets in one shared, world-space coordinate system.
The design coordinates in this script are Y-up. Blender is Z-up internally;
point/dimension helpers convert the design coordinates and the glTF exporter
writes Y-up GLB files (export_yup=True).

Run:
  blender --background --python zeus_world_generator.py -- "C:/path/to/public/models/zeus"

No external Python packages are required; this script uses Blender's bpy API.
"""

import math
import os
import sys
import random
import bmesh
import bpy
from mathutils import Vector

EXPECTED_ASSETS = [
    "island-base.glb",
    "district-01-central.glb",
    "district-02-projects.glb",
    "district-03-workshop.glb",
    "district-04-career.glb",
    "district-05-achievements.glb",
    "district-06-observatory.glb",
    "district-07-contact.glb",
    "props-amenities.glb",
]

# All design-space values below are (X, Y-up, Z). Blender's native coordinates
# are (X, Z-up, -Y); export_yup=True converts them back to glTF Y-up.
def BP(x, y, z):
    return (float(x), -float(z), float(y))


def resolve_output_dir():
    if "--" in sys.argv:
        idx = sys.argv.index("--")
        if idx + 1 < len(sys.argv) and sys.argv[idx + 1].strip():
            return os.path.abspath(os.path.expanduser(sys.argv[idx + 1]))
    # Default to the script's nearby public/models/zeus folder when possible.
    script_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.dirname(script_dir)
    return os.path.join(project_root, "public", "models", "zeus")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def get_collection(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def move_to_collection(obj, col):
    for old_col in list(obj.users_collection):
        old_col.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def hex_rgba(value, alpha=1.0):
    value = value.lstrip("#")
    rgb = [int(value[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    # Convert sRGB values to linear for Principled BSDF inputs.
    linear = []
    for c in rgb:
        linear.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (linear[0], linear[1], linear[2], alpha)


def make_material(name, color, roughness=0.8, metallic=0.0,
                  emission=None, emission_strength=0.0):
    mat = bpy.data.materials.get(name)
    if mat is None:
        mat = bpy.data.materials.new(name=name)
    mat.diffuse_color = hex_rgba(color)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = hex_rgba(color)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission:
        emission_socket = bsdf.inputs.get("Emission Color") or bsdf.inputs.get("Emission")
        if emission_socket is not None:
            emission_socket.default_value = hex_rgba(emission)
        strength_socket = bsdf.inputs.get("Emission Strength")
        if strength_socket is not None:
            strength_socket.default_value = emission_strength
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def build_materials():
    return {
        # Island / landscape
        "rock_dark": make_material("ZEUS_Rock_Dark", "#2A2F36", 0.93),
        "rock_mid": make_material("ZEUS_Rock_Mid", "#383F47", 0.90),
        "rock_light": make_material("ZEUS_Rock_Layer", "#484E54", 0.87),
        "grass": make_material("ZEUS_Grass_Sage", "#566746", 0.88),
        "grass_light": make_material("ZEUS_Grass_Light", "#62744B", 0.86),
        "dirt": make_material("ZEUS_Dirt", "#766B58", 0.90),
        "pad": make_material("ZEUS_Pad_Stone", "#A89E8E", 0.85),
        "pad_edge": make_material("ZEUS_Pad_Edge", "#8F887D", 0.82),
        "sand": make_material("ZEUS_Cove_Sand", "#BFA988", 0.92),
        "road": make_material("ZEUS_Road_Asphalt", "#2F3338", 0.77),
        "road_line": make_material("ZEUS_Road_Marking", "#A9A9A3", 0.82),
        "curb": make_material("ZEUS_Curb_Concrete", "#A2A4A5", 0.78),
        "bridge": make_material("ZEUS_Bridge_Stone", "#7A7D82", 0.68),
        "bridge_light": make_material("ZEUS_Bridge_Light", "#96999B", 0.72),
        "wet_rock": make_material("ZEUS_Wet_Rock", "#252C34", 0.56),
        # Architecture
        "arch_stone": make_material("ZEUS_Architecture_Stone", "#8E96A0", 0.72),
        "limestone": make_material("ZEUS_Limestone", "#A2A8B2", 0.74),
        "stone_warm": make_material("ZEUS_Warm_Stone", "#A89C88", 0.80),
        "dark_metal": make_material("ZEUS_Dark_Metal", "#1F2630", 0.58, 0.48),
        "steel": make_material("ZEUS_Steel", "#3A4653", 0.52, 0.55),
        "glass": make_material("ZEUS_Glass_SlateBlue", "#2A618F", 0.19, 0.35),
        "glass_dark": make_material("ZEUS_Glass_Dark", "#1D3449", 0.22, 0.24),
        "amber": make_material("ZEUS_Amber_Interior", "#F5B95B", 0.28,
                               emission="#F5B95B", emission_strength=1.65),
        "amber_soft": make_material("ZEUS_Amber_Soft", "#D99A49", 0.40,
                                    emission="#F5B95B", emission_strength=0.65),
        "cyan": make_material("ZEUS_Cyan_Beacon", "#38E0FF", 0.22,
                              emission="#38E0FF", emission_strength=2.1),
        "timber": make_material("ZEUS_Cedar_Timber", "#6E4A30", 0.86),
        "timber_light": make_material("ZEUS_Timber_Light", "#92704E", 0.82),
        "solar": make_material("ZEUS_Solar_Navy", "#122957", 0.24, 0.56),
        "lighthouse_red": make_material("ZEUS_Lighthouse_Red", "#A83F3B", 0.57),
        "foliage": make_material("ZEUS_Foliage_Olive", "#40583B", 0.9),
        "foliage_light": make_material("ZEUS_Foliage_Light", "#65764D", 0.9),
        "foliage_dark": make_material("ZEUS_Foliage_Dark", "#2E4637", 0.92),
        "water_dark": make_material("ZEUS_Waterfall_WetStone", "#202B35", 0.48),
    }


def finish_primitive(obj, col, mat=None, bevel=0.0, smooth=False):
    if mat is not None:
        obj.data.materials.append(mat)
    if smooth and hasattr(obj.data, "polygons"):
        for poly in obj.data.polygons:
            poly.use_smooth = True
    if bevel > 0:
        mod = obj.modifiers.new(name="SoftArchitecturalEdges", type="BEVEL")
        mod.width = bevel
        mod.segments = 3
        mod.limit_method = "ANGLE"
        normal = obj.modifiers.new(name="WeightedCornerNormals", type="WEIGHTED_NORMAL")
        normal.keep_sharp = True
    move_to_collection(obj, col)
    return obj


def create_box(name, col, center, dims, mat, yaw=0.0, bevel=0.0):
    # dims are design-space (width X, height Y, depth Z).
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=BP(*center))
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = (dims[0], dims[2], dims[1])
    obj.rotation_euler[2] = yaw
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish_primitive(obj, col, mat, bevel=bevel)


def create_cylinder(name, col, center, radius, height, mat, vertices=32,
                    bevel=0.0, smooth=False):
    # Blender's native cylinder axis is Z, which maps to design-space Y-up.
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius,
                                        depth=height, location=BP(*center))
    obj = bpy.context.object
    obj.name = name
    return finish_primitive(obj, col, mat, bevel=bevel, smooth=smooth)


def create_cone(name, col, center, radius1, radius2, height, mat,
                vertices=24, bevel=0.0):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius1,
                                    radius2=radius2, depth=height,
                                    location=BP(*center))
    obj = bpy.context.object
    obj.name = name
    return finish_primitive(obj, col, mat, bevel=bevel)


def create_uv_sphere(name, col, center, scale, mat, segments=20, rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings,
                                        radius=1.0, location=BP(*center))
    obj = bpy.context.object
    obj.name = name
    obj.scale = (scale[0], scale[2], scale[1])
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish_primitive(obj, col, mat, smooth=True)


def create_torus(name, col, center, major_radius, minor_radius, mat,
                 major_segments=48, minor_segments=10):
    bpy.ops.mesh.primitive_torus_add(major_segments=major_segments,
                                    minor_segments=minor_segments,
                                    location=BP(*center),
                                    major_radius=major_radius,
                                    minor_radius=minor_radius)
    obj = bpy.context.object
    obj.name = name
    return finish_primitive(obj, col, mat, smooth=True)


def add_mesh(name, col, verts_design, faces, mat, smooth=False):
    mesh = bpy.data.meshes.new(name + "_Mesh")
    verts_native = [BP(v[0], v[1], v[2]) for v in verts_design]
    mesh.from_pydata(verts_native, [], faces)
    mesh.validate(clean_customdata=False)
    mesh.update()
    # Recalculate normals for consistent exports.
    bm = bmesh.new()
    bm.from_mesh(mesh)
    if bm.faces:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    col.objects.link(obj)
    if mat is not None:
        mesh.materials.append(mat)
    if smooth:
        for poly in mesh.polygons:
            poly.use_smooth = True
    return obj


def create_empty(name, col, location):
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_type = "SPHERE"
    obj.empty_display_size = 0.35
    obj.location = BP(*location)
    col.objects.link(obj)
    return obj


def create_pyramid(name, col, center, width, height, mat):
    x, y, z = center
    half = width * 0.5
    verts = [
        (x - half, y, z - half), (x + half, y, z - half),
        (x + half, y, z + half), (x - half, y, z + half),
        (x, y + height, z),
    ]
    faces = [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 3, 2, 1)]
    return add_mesh(name, col, verts, faces, mat)


def create_dome(name, col, center, radius_x, radius_y, radius_z, mat,
                segments=32, rings=10):
    x, y, z = center
    verts = []
    for j in range(rings + 1):
        theta = (math.pi * 0.5) * (j / rings)
        for i in range(segments):
            phi = math.tau * i / segments
            verts.append((x + radius_x * math.sin(theta) * math.cos(phi),
                          y + radius_y * math.cos(theta),
                          z + radius_z * math.sin(theta) * math.sin(phi)))
    faces = []
    for j in range(rings):
        for i in range(segments):
            a = j * segments + i
            b = j * segments + (i + 1) % segments
            c = (j + 1) * segments + (i + 1) % segments
            d = (j + 1) * segments + i
            faces.append((a, d, c, b))
    return add_mesh(name, col, verts, faces, mat, smooth=True)


def add_ribbon(name, col, points, width, mat, offset=0.0, y_offset=0.0,
               closed=False):
    """Build a flat ribbon along design-space points [(x,y,z), ...]."""
    if len(points) < 2:
        return None
    verts = []
    n = len(points)
    for i, point in enumerate(points):
        prev = points[(i - 1) % n] if (closed or i > 0) else points[i]
        nxt = points[(i + 1) % n] if (closed or i < n - 1) else points[i]
        tx = nxt[0] - prev[0]
        tz = nxt[2] - prev[2]
        length = math.hypot(tx, tz) or 1.0
        px, pz = -tz / length, tx / length
        cx = point[0] + px * offset
        cz = point[2] + pz * offset
        cy = point[1] + y_offset
        half = width * 0.5
        verts.append((cx + px * half, cy, cz + pz * half))
        verts.append((cx - px * half, cy, cz - pz * half))
    faces = []
    segment_count = n if closed else n - 1
    for i in range(segment_count):
        j = (i + 1) % n
        faces.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
    return add_mesh(name, col, verts, faces, mat)


def create_arch_bridge(name, col, center, direction, span, width, deck_y, mats):
    """A stone bridge with a real open arch profile, deck, piers and parapets."""
    dx, dz = direction
    length = math.hypot(dx, dz) or 1.0
    dx, dz = dx / length, dz / length
    px, pz = -dz, dx
    cx, cz = center
    inner_r = span * 0.50
    outer_r = inner_r + 0.58
    base_y = -1.58
    steps = 18
    verts = []
    # Four vertices per sample: outer/inner arch points at near/far edges.
    for i in range(steps + 1):
        theta = math.pi * i / steps
        so = outer_r * math.cos(theta)
        yo = base_y + outer_r * math.sin(theta)
        si = inner_r * math.cos(theta)
        yi = base_y + inner_r * math.sin(theta)
        for u, yy, v in [(so, yo, -width * 0.5),
                         (si, yi, -width * 0.5),
                         (so, yo, width * 0.5),
                         (si, yi, width * 0.5)]:
            verts.append((cx + dx * u + px * v, yy, cz + dz * u + pz * v))
    faces = []
    for i in range(steps):
        a = i * 4
        b = (i + 1) * 4
        faces.extend([
            (a, b, b + 1, a + 1),       # near side arch ring
            (a + 2, a + 3, b + 3, b + 2),  # far side arch ring
            (a, a + 2, b + 2, b),       # outer curved face
            (a + 1, b + 1, b + 3, a + 3),  # inner soffit
        ])
    faces.append((0, 1, 3, 2))
    end = steps * 4
    faces.append((end, end + 2, end + 3, end + 1))
    add_mesh(name + "_Masonry_Arch", col, verts, faces, mats["bridge"])

    yaw = -math.atan2(dz, dx)
    create_box(name + "_Deck", col, (cx, deck_y - 0.13, cz),
               (span + 1.05, 0.34, width + 0.28), mats["bridge_light"],
               yaw=yaw, bevel=0.08)
    for side in (-1, 1):
        side_x = cx + px * side * (width * 0.5 + 0.06)
        side_z = cz + pz * side * (width * 0.5 + 0.06)
        create_box(name + "_Parapet_" + str(side), col,
                   (side_x, deck_y + 0.30, side_z),
                   (span + 0.95, 0.58, 0.18), mats["bridge"],
                   yaw=yaw, bevel=0.06)
        # Small stone cap course along parapet.
        create_box(name + "_Cap_" + str(side), col,
                   (side_x, deck_y + 0.61, side_z),
                   (span + 0.95, 0.09, 0.23), mats["bridge_light"],
                   yaw=yaw, bevel=0.035)
    # Stone piers seated beneath the spring points.
    for sign in (-1, 1):
        px0 = cx + dx * sign * (span * 0.47)
        pz0 = cz + dz * sign * (span * 0.47)
        create_box(name + "_Pier_" + str(sign), col,
                   (px0, -0.65, pz0), (0.78, 1.9, width + 0.3),
                   mats["bridge"], yaw=yaw, bevel=0.08)


def make_rock_lobe(col, name, center, rx, rz, pad_radius, pad_y,
                   top_y, phase=0.0, rotation=0.0, mats=None, segments=64):
    cx, cz = center
    outline = []
    for i in range(segments):
        a = math.tau * i / segments
        noise = (1.0 + 0.045 * math.sin(3 * a + phase)
                 + 0.027 * math.cos(5 * a - phase * 0.7)
                 + 0.018 * math.sin(9 * a + phase * 1.3))
        lx = rx * math.cos(a) * noise
        lz = rz * math.sin(a) * noise
        wx = lx * math.cos(rotation) - lz * math.sin(rotation)
        wz = lx * math.sin(rotation) + lz * math.cos(rotation)
        outline.append((cx + wx, cz + wz))

    # Stratified faceted cliff shell: upper lip, two weathered bands, sea base.
    shell_rings = [
        (top_y, 1.00),
        (0.02, 1.035),
        (-1.18, 0.93),
        (-2.50, 0.84),
    ]
    for layer in range(len(shell_rings) - 1):
        y1, s1 = shell_rings[layer]
        y2, s2 = shell_rings[layer + 1]
        verts = []
        for x, z in outline:
            verts.append((cx + (x - cx) * s1, y1, cz + (z - cz) * s1))
        for x, z in outline:
            verts.append((cx + (x - cx) * s2, y2, cz + (z - cz) * s2))
        faces = []
        for i in range(segments):
            j = (i + 1) % segments
            faces.append((i, j, segments + j, segments + i))
        mat = [mats["rock_light"], mats["rock_mid"], mats["rock_dark"]][layer]
        add_mesh(name + "_CliffBand_" + str(layer + 1), col, verts, faces, mat)

    # Grassy annular plateau climbs from the flat district pad to an irregular rim.
    verts = []
    inner_r = pad_radius + 0.18
    mid_factor = 0.58
    for i in range(segments):
        a = math.tau * i / segments
        verts.append((cx + inner_r * math.cos(a), pad_y + 0.08,
                      cz + inner_r * math.sin(a)))
    for i in range(segments):
        x, z = outline[i]
        verts.append((cx + (x - cx) * mid_factor,
                      pad_y + (top_y - pad_y) * 0.48 + 0.05 * math.sin(i * 0.8 + phase),
                      cz + (z - cz) * mid_factor))
    for i, (x, z) in enumerate(outline):
        verts.append((x, top_y + 0.08 * math.sin(i * 0.6 + phase), z))
    faces = []
    for ring in range(2):
        base_a = ring * segments
        base_b = (ring + 1) * segments
        for i in range(segments):
            j = (i + 1) % segments
            faces.append((base_a + i, base_a + j, base_b + j, base_b + i))
    add_mesh(name + "_Grass_Plateau", col, verts, faces, mats["grass"], smooth=True)

    # Cleared circular mounting pad, flat and free of vegetation.
    create_cylinder(name + "_District_Pad", col,
                    (cx, pad_y - 0.07, cz), pad_radius, 0.14,
                    mats["pad"], vertices=64, bevel=0.025)
    create_torus(name + "_Pad_Edge", col,
                 (cx, pad_y + 0.015, cz), pad_radius - 0.05, 0.055,
                 mats["pad_edge"], major_segments=64, minor_segments=8)


def make_central_plateau(col, mats):
    # Rocky central mound with a broad grass shoulder and a stepped plaza.
    segments = 72
    cx = cz = 0.0
    outline = []
    for i in range(segments):
        a = math.tau * i / segments
        r = 7.15 * (1.0 + 0.035 * math.sin(5 * a) + 0.02 * math.cos(9 * a))
        outline.append((r * math.cos(a), r * math.sin(a)))
    rings = [(1.05, 1.0), (0.0, 1.03), (-1.15, 0.94), (-2.5, 0.83)]
    for layer in range(len(rings) - 1):
        y1, s1 = rings[layer]
        y2, s2 = rings[layer + 1]
        verts = []
        for x, z in outline:
            verts.append((x * s1, y1, z * s1))
        for x, z in outline:
            verts.append((x * s2, y2, z * s2))
        faces = []
        for i in range(segments):
            j = (i + 1) % segments
            faces.append((i, j, segments + j, segments + i))
        mat = [mats["rock_light"], mats["rock_mid"], mats["rock_dark"]][layer]
        add_mesh("Central_Plateau_Cliff_" + str(layer), col, verts, faces, mat)

    create_cylinder("Central_Grass_Top", col, (0, 0.99, 0), 6.55, 0.16,
                    mats["grass"], vertices=72, bevel=0.04)
    # Three concentric courses rise to a 5.2 m radius district mounting pad.
    create_cylinder("Central_Plaza_Step_Outer", col, (0, 1.12, 0),
                    5.95, 0.34, mats["bridge"], vertices=72, bevel=0.055)
    create_cylinder("Central_Plaza_Step_Mid", col, (0, 1.26, 0),
                    5.55, 0.28, mats["pad_edge"], vertices=72, bevel=0.045)
    create_cylinder("Central_District_Pad", col, (0, 1.33, 0),
                    5.2, 0.14, mats["pad"], vertices=72, bevel=0.025)
    create_torus("Central_Pad_Rim", col, (0, 1.405, 0), 5.10, 0.065,
                 mats["bridge_light"], major_segments=72, minor_segments=10)


def create_beach_patch(name, col, center, width, depth, angle, mats, phase=0.0):
    cx, cz = center
    segments = 24
    verts = [(cx, 0.16, cz)]
    for i in range(segments):
        a = math.tau * i / segments
        noise = 1.0 + 0.10 * math.sin(3 * a + phase) + 0.06 * math.cos(5 * a)
        lx = width * 0.5 * math.cos(a) * noise
        lz = depth * 0.5 * math.sin(a) * noise
        x = cx + lx * math.cos(angle) - lz * math.sin(angle)
        z = cz + lx * math.sin(angle) + lz * math.cos(angle)
        y = 0.05 + 0.10 * (0.5 + 0.5 * math.sin(a * 2 + phase))
        verts.append((x, y, z))
    faces = []
    for i in range(segments):
        faces.append((0, i + 1, ((i + 1) % segments) + 1))
    add_mesh(name, col, verts, faces, mats["sand"], smooth=True)


def add_boulder(name, col, center, scale, mat):
    return create_uv_sphere(name, col, center, scale, mat, segments=12, rings=8)


def build_island_base(mats):
    col = get_collection("asset_island_base")
    make_central_plateau(col, mats)

    # Six outer land lobes use the exact default district cluster coordinates.
    lobes = [
        ("Lobe_Project", (-12.0, 4.0), 4.55, 4.55, 3.55, 0.35, 1.10, 0.4, 0.0),
        ("Lobe_Workshop", (-10.5, -10.5), 4.55, 4.55, 3.45, 0.35, 1.45, 1.8, -0.10),
        ("Lobe_Career", (1.5, 13.5), 4.15, 4.55, 3.65, 0.35, 0.95, 2.7, 0.05),
        ("Lobe_Achievements", (13.0, 2.0), 4.55, 4.35, 3.75, 0.35, 1.30, 3.8, 0.10),
        ("Lobe_Observatory", (10.0, -11.0), 4.55, 4.50, 3.45, 0.35, 1.85, 4.8, 0.0),
        ("Lobe_Contact", (10.5, 13.5), 4.15, 4.45, 3.55, 0.20, 0.85, 5.5, -0.08),
    ]
    for name, center, rx, rz, pad_r, pad_y, top_y, phase, rotation in lobes:
        make_rock_lobe(col, name, center, rx, rz, pad_r, pad_y,
                       top_y, phase=phase, rotation=rotation, mats=mats)

    # Two broad recessed sandy coves and a smaller eastern pocket beach.
    create_beach_patch("Cove_SouthWest_Sand", col, (-14.7, -15.0),
                       6.0, 3.5, -0.48, mats, 0.5)
    create_beach_patch("Cove_SouthEast_Sand", col, (14.7, -13.4),
                       5.6, 3.2, 0.55, mats, 1.7)
    create_beach_patch("Cove_NorthEast_Sand", col, (17.4, 10.1),
                       4.0, 2.5, -0.8, mats, 2.3)

    # Dark wet-rock chute and plunge basin for a runtime animated waterfall.
    # No water mesh/plane is included; waterfall_anchor is consumed by R3F.
    create_box("Waterfall_Chute_Back", col, (-14.0, -0.28, -12.1),
               (1.35, 2.4, 0.28), mats["wet_rock"], bevel=0.10)
    create_box("Waterfall_Chute_Left_Wall", col, (-14.85, -0.15, -12.1),
               (0.30, 2.6, 1.55), mats["rock_mid"], bevel=0.10)
    create_box("Waterfall_Chute_Right_Wall", col, (-13.15, -0.15, -12.1),
               (0.30, 2.6, 1.55), mats["rock_mid"], bevel=0.10)
    create_box("Waterfall_Ledge", col, (-14.0, 0.95, -12.1),
               (2.5, 0.35, 1.4), mats["bridge"], bevel=0.08)
    create_cylinder("Waterfall_Plunge_Rim", col, (-14.0, 0.12, -13.55),
                    1.55, 0.18, mats["wet_rock"], vertices=32, bevel=0.05)
    create_empty("waterfall_anchor", col, (-14.0, 0.25, -12.9))

    # Shoreline boulders / small sea stacks (no trees, lamps, buildings or boats).
    sea_stacks = [
        (-21.0, 0.15, -4.5, (1.05, 1.55, 0.9)),
        (-19.8, 0.12, 8.8, (0.9, 1.35, 0.85)),
        (-5.0, 0.15, -21.0, (1.2, 1.65, 1.0)),
        (6.0, 0.12, -20.8, (0.85, 1.25, 0.8)),
        (20.7, 0.15, -5.0, (1.0, 1.5, 0.85)),
        (20.0, 0.12, 8.5, (0.9, 1.3, 0.8)),
        (-3.5, 0.12, 20.5, (0.85, 1.3, 0.8)),
    ]
    for i, (x, y, z, scale) in enumerate(sea_stacks):
        add_boulder("Sea_Stack_%02d" % i, col, (x, y, z), scale,
                    mats["rock_mid"] if i % 2 else mats["rock_dark"])

    # Outer coastal ring road: a sinuous loop whose radius eases around all pads.
    pad_centers = [(-12.0, 4.0, 3.55), (-10.5, -10.5, 3.45),
                   (1.5, 13.5, 3.65), (13.0, 2.0, 3.75),
                   (10.0, -11.0, 3.45), (10.5, 13.5, 3.55)]
    road_points = []
    prev_r = 17.2
    samples = 180
    for i in range(samples):
        a = math.tau * i / samples
        best_r, best_cost = prev_r, 1e30
        for step in range(37):
            r = 11.0 + step * 0.25
            x, z = r * math.cos(a), r * math.sin(a)
            cost = 0.42 * (r - 17.2) ** 2 + 0.26 * (r - prev_r) ** 2
            for px, pz, pad_r in pad_centers:
                d = math.hypot(x - px, z - pz)
                clear = pad_r + 1.9
                if d < clear:
                    cost += 18.0 * (clear - d) ** 2
            if r > 20.3:
                cost += (r - 20.3) ** 2 * 80.0
            if cost < best_cost:
                best_cost, best_r = cost, r
        prev_r = best_r
        road_points.append((best_r * math.cos(a), 0.56, best_r * math.sin(a)))
    # Circular moving-average softens local avoidance changes while retaining clearance.
    smoothed = []
    for i, p in enumerate(road_points):
        rvals = [math.hypot(road_points[(i + k) % samples][0],
                            road_points[(i + k) % samples][2])
                 for k in (-2, -1, 0, 1, 2)]
        r = sum(rvals) / len(rvals)
        a = math.atan2(p[2], p[0])
        smoothed.append((r * math.cos(a), 0.56, r * math.sin(a)))
    add_ribbon("Outer_Coastal_Ring_Asphalt", col, smoothed, 1.72,
               mats["road"], closed=True)
    add_ribbon("Outer_Ring_Curb_Left", col, smoothed, 0.13,
               mats["curb"], offset=0.94, y_offset=0.08, closed=True)
    add_ribbon("Outer_Ring_Curb_Right", col, smoothed, 0.13,
               mats["curb"], offset=-0.94, y_offset=0.08, closed=True)

    # Faint dashed road markings.
    for i in range(0, samples, 9):
        p = smoothed[i]
        q = smoothed[(i + 2) % samples]
        yaw = -math.atan2(q[2] - p[2], q[0] - p[0])
        create_box("Ring_Road_Dash_%02d" % i, col,
                   (p[0], p[1] + 0.018, p[2]),
                   (0.75, 0.025, 0.055), mats["road_line"], yaw=yaw)

    # Six radial stone-curbed access roads, each leading from the plaza toward a pad.
    district_positions = [(-12.0, 4.0, 3.55), (-10.5, -10.5, 3.45),
                          (1.5, 13.5, 3.65), (13.0, 2.0, 3.75),
                          (10.0, -11.0, 3.45), (10.5, 13.5, 3.55)]
    for idx, (px, pz, pad_r) in enumerate(district_positions, start=2):
        dist = math.hypot(px, pz)
        ux, uz = px / dist, pz / dist
        start_r = 5.95
        end_r = dist - pad_r - 0.22
        pts = []
        for j in range(28):
            t = j / 27.0
            r = start_r + (end_r - start_r) * t
            y = 1.05 * (1.0 - t) + 0.49 * t + 0.08 * math.sin(math.pi * t)
            pts.append((ux * r, y, uz * r))
        add_ribbon("Radial_Spoke_%02d" % idx, col, pts, 1.18, mats["bridge"])
        add_ribbon("Radial_Spoke_Curb_L_%02d" % idx, col, pts, 0.12,
                   mats["curb"], offset=0.70, y_offset=0.07)
        add_ribbon("Radial_Spoke_Curb_R_%02d" % idx, col, pts, 0.12,
                   mats["curb"], offset=-0.70, y_offset=0.07)
        # A short masonry arch across the inner tidal channel.
        bridge_r = min(9.2, max(7.9, (start_r + end_r) * 0.52))
        create_arch_bridge("Radial_Arch_Bridge_%02d" % idx, col,
                           (ux * bridge_r, uz * bridge_r), (ux, uz),
                           3.45, 1.85, 0.80, mats)

    # Six scenic masonry bridges on the outer loop; these bridge the winding tidal cuts.
    for bridge_i in range(6):
        sample_i = int((bridge_i + 0.42) * samples / 6) % samples
        p = smoothed[sample_i]
        q = smoothed[(sample_i + 2) % samples]
        dx, dz = q[0] - p[0], q[2] - p[2]
        create_arch_bridge("Coastal_Arch_Bridge_%02d" % bridge_i, col,
                           (p[0], p[2]), (dx, dz), 3.2, 2.05, 0.78, mats)

    # Steps on the central approaches, kept as terrain infrastructure only.
    for spoke_i, (px, pz, _pad_r) in enumerate(district_positions):
        dist = math.hypot(px, pz)
        ux, uz = px / dist, pz / dist
        for step_i in range(3):
            r = 5.65 + step_i * 0.34
            create_box("Central_Approach_Step_%d_%d" % (spoke_i, step_i), col,
                       (ux * r, 1.16 - step_i * 0.10, uz * r),
                       (1.55, 0.18, 0.72), mats["bridge_light"],
                       yaw=-math.atan2(uz, ux), bevel=0.035)

    return col

# ---------------------------------------------------------------------------
# District 01 — ZEUS Central
# ---------------------------------------------------------------------------

def build_district_01(mats):
    col = get_collection("asset_district_01_central")
    y0 = 1.40
    # Foundation and tiered contemporary headquarters massing.
    create_box("Central_Foundation", col, (0, y0 + 0.10, 0),
               (6.35, 0.20, 6.35), mats["arch_stone"], bevel=0.12)
    create_box("HQ_Lower_Masonry_Core", col, (0, y0 + 0.83, 0),
               (6.05, 1.25, 6.05), mats["arch_stone"], bevel=0.11)
    create_box("HQ_Lower_CurtainWall_Front", col, (0, y0 + 0.82, 3.045),
               (4.85, 0.88, 0.055), mats["glass"], bevel=0.015)
    create_box("HQ_Lower_CurtainWall_Back", col, (0, y0 + 0.82, -3.045),
               (4.85, 0.88, 0.055), mats["glass"], bevel=0.015)
    for side in (-1, 1):
        create_box("HQ_Lower_CurtainWall_Side_%s" % side, col,
                   (side * 3.045, y0 + 0.82, 0),
                   (0.055, 0.88, 4.85), mats["glass"], bevel=0.015)
    # Warm horizontal interior panes on all four elevations.
    for side in (-1, 1):
        create_box("HQ_Amber_Facade_Front_%s" % side, col,
                   (side * 1.55, y0 + 0.82, 3.08),
                   (1.05, 0.46, 0.035), mats["amber"], bevel=0.02)
        create_box("HQ_Amber_Facade_Back_%s" % side, col,
                   (side * 1.55, y0 + 0.82, -3.08),
                   (1.05, 0.46, 0.035), mats["amber"], bevel=0.02)
        create_box("HQ_Amber_Facade_Left_%s" % side, col,
                   (-3.08, y0 + 0.82, side * 1.55),
                   (0.035, 0.46, 1.05), mats["amber"], bevel=0.02)
        create_box("HQ_Amber_Facade_Right_%s" % side, col,
                   (3.08, y0 + 0.82, side * 1.55),
                   (0.035, 0.46, 1.05), mats["amber"], bevel=0.02)
    # Second and third tiers.
    create_box("HQ_Tier2_Slab", col, (0, y0 + 1.55, 0),
               (4.85, 0.30, 4.85), mats["dark_metal"], bevel=0.10)
    create_box("HQ_Tier2_GlassVolume", col, (0, y0 + 2.18, 0),
               (4.45, 1.05, 4.45), mats["glass_dark"], bevel=0.12)
    create_box("HQ_Tier2_Amber_Front", col, (0, y0 + 2.15, 2.24),
               (3.25, 0.44, 0.045), mats["amber_soft"], bevel=0.02)
    create_box("HQ_Tier2_Amber_Back", col, (0, y0 + 2.15, -2.24),
               (3.25, 0.44, 0.045), mats["amber_soft"], bevel=0.02)
    create_box("HQ_Tier3_Slab", col, (0, y0 + 2.88, 0),
               (3.25, 0.25, 3.25), mats["arch_stone"], bevel=0.08)
    create_box("HQ_Tier3_Core", col, (0, y0 + 3.42, 0),
               (2.65, 0.85, 2.65), mats["glass"], bevel=0.09)
    # Recessed terraces: hedge strips and slim glass balustrades.
    for side in (-1, 1):
        create_box("HQ_Terrace_Hedge_X_%s" % side, col,
                   (side * 2.60, y0 + 1.83, 0),
                   (0.34, 0.42, 3.95), mats["foliage"], bevel=0.12)
        create_box("HQ_Terrace_Hedge_Z_%s" % side, col,
                   (0, y0 + 1.83, side * 2.60),
                   (3.95, 0.42, 0.34), mats["foliage"], bevel=0.12)
        create_box("HQ_Glass_Railing_X_%s" % side, col,
                   (side * 2.25, y0 + 2.06, 0),
                   (0.055, 0.48, 4.0), mats["glass"], bevel=0.015)
        create_box("HQ_Glass_Railing_Z_%s" % side, col,
                   (0, y0 + 2.06, side * 2.25),
                   (4.0, 0.48, 0.055), mats["glass"], bevel=0.015)
    # Rooftop solar panels and compact HVAC housings.
    for i in range(3):
        create_box("HQ_Roof_Solar_%d" % i, col,
                   (-0.95 + i * 0.95, y0 + 3.93, -1.55),
                   (0.78, 0.10, 1.15), mats["solar"], yaw=0.10, bevel=0.025)
    for i in range(2):
        create_box("HQ_HVAC_%d" % i, col,
                   (1.15, y0 + 3.90, 0.75 + i * 0.65),
                   (0.62, 0.42, 0.55), mats["steel"], bevel=0.06)
    # Angled glass pyramid crown with dark mullion ribs.
    create_pyramid("HQ_Glass_Pyramid_Skylight", col,
                   (0, y0 + 3.88, 0), 2.30, 1.12, mats["glass"])
    create_cylinder("HQ_Crown_Beacon", col, (0, y0 + 5.12, 0),
                    0.14, 0.26, mats["cyan"], vertices=16)
    # Front arrival steps and illuminated fountain (front is +Z).
    for i in range(3):
        create_box("HQ_Entry_Step_%d" % i, col,
                   (0, y0 + 0.08 + i * 0.12, 3.55 + i * 0.48),
                   (3.75 - i * 0.28, 0.16, 0.62), mats["pad"], bevel=0.055)
    create_cylinder("HQ_Fountain_Basin", col, (0, y0 + 0.22, 5.22),
                    1.05, 0.28, mats["bridge"], vertices=40, bevel=0.055)
    create_cylinder("HQ_Fountain_Inner", col, (0, y0 + 0.39, 5.22),
                    0.78, 0.10, mats["dark_metal"], vertices=40)
    create_cylinder("HQ_Fountain_Cyan_Core", col, (0, y0 + 0.66, 5.22),
                    0.22, 0.48, mats["cyan"], vertices=24)
    create_torus("HQ_Fountain_Light_Ring", col, (0, y0 + 0.48, 5.22),
                 0.72, 0.045, mats["cyan"])
    # Discreet flagpole accents.
    for side in (-1, 1):
        create_cylinder("HQ_Flagpole_%s" % side, col,
                        (side * 2.65, y0 + 1.45, 4.25),
                        0.035, 2.0, mats["dark_metal"], vertices=10)
    create_empty("hotspot_district_01", col, (0, y0 + 5.6, 0))
    return col

# ---------------------------------------------------------------------------
# District 02 — Project District
# ---------------------------------------------------------------------------

def build_district_02(mats):
    col = get_collection("asset_district_02_projects")
    ox, oy, oz = -12.0, 0.35, 4.0
    # Shared courtyard stone surface.
    create_cylinder("Projects_Courtyard", col, (ox, oy + 0.05, oz),
                    3.48, 0.10, mats["pad"], vertices=64, bevel=0.04)

    # CONVOX — acoustic studio with twin satellite dishes.
    x, z = ox - 1.72, oz - 1.72
    create_box("CONVOX_Foundation", col, (x, oy + 0.16, z),
               (2.55, 0.28, 2.42), mats["arch_stone"], bevel=0.07)
    create_box("CONVOX_Studio_Glass", col, (x, oy + 1.03, z),
               (2.22, 1.50, 2.12), mats["glass_dark"], bevel=0.10)
    create_box("CONVOX_Cyan_Acoustic_Band", col, (x, oy + 0.88, z + 1.08),
               (2.28, 0.30, 0.055), mats["cyan"], bevel=0.02)
    create_box("CONVOX_Warm_Control_Window", col, (x, oy + 1.03, z - 1.08),
               (1.45, 0.72, 0.045), mats["amber"], bevel=0.02)
    for i, dx in enumerate((-0.62, 0.62)):
        create_cylinder("CONVOX_Dish_Mast_%d" % i, col,
                        (x + dx, oy + 2.00, z - 0.32),
                        0.055, 0.75, mats["steel"], vertices=12)
        dish = create_uv_sphere("CONVOX_Parabolic_Dish_%d" % i, col,
                                (x + dx, oy + 2.40, z - 0.32),
                                (0.48, 0.16, 0.48), mats["steel"],
                                segments=20, rings=10)
        dish.rotation_euler[1] = math.radians(23)
    create_empty("hotspot_convox", col, (x, oy + 2.65, z))

    # AURA — curved glass lab, louvers and cyan diagnostic belt.
    x, z = ox + 1.80, oz - 1.65
    create_cylinder("AURA_Lab_Base", col, (x, oy + 0.20, z),
                    1.23, 0.35, mats["arch_stone"], vertices=40, bevel=0.06)
    create_cylinder("AURA_Curved_Glass_Pavilion", col, (x, oy + 1.24, z),
                    1.02, 1.78, mats["glass"], vertices=48, bevel=0.04, smooth=True)
    create_torus("AURA_Cyan_Diagnostic_Ring", col, (x, oy + 1.25, z),
                 1.09, 0.095, mats["cyan"], major_segments=48)
    create_torus("AURA_Upper_Louver_Ring", col, (x, oy + 2.05, z),
                 1.12, 0.045, mats["dark_metal"], major_segments=48)
    for i in range(12):
        a = math.tau * i / 12
        lx, lz = x + 1.12 * math.cos(a), z + 1.12 * math.sin(a)
        create_box("AURA_Louver_%02d" % i, col,
                   (lx, oy + 1.92, lz), (0.30, 0.075, 0.12),
                   mats["steel"], yaw=-a, bevel=0.025)
    create_empty("hotspot_aura", col, (x, oy + 2.65, z))

    # SPAM MANAGER — angular fortified security centre and mast.
    x, z = ox - 1.72, oz + 1.80
    create_box("Spam_Manager_Fortified_Base", col, (x, oy + 0.18, z),
               (2.45, 0.30, 2.35), mats["dark_metal"], bevel=0.08)
    create_box("Spam_Manager_Armored_Block", col, (x, oy + 1.05, z),
               (2.18, 1.42, 2.08), mats["steel"], bevel=0.11)
    create_box("Spam_Manager_Amber_Visor", col, (x, oy + 1.20, z + 1.06),
               (1.65, 0.38, 0.06), mats["amber"], bevel=0.035)
    create_box("Spam_Manager_Visor_Shield", col, (x, oy + 1.70, z + 1.08),
               (1.90, 0.16, 0.10), mats["dark_metal"], bevel=0.035)
    create_cylinder("Spam_Manager_Comms_Mast", col,
                    (x, oy + 2.45, z - 0.20), 0.055, 1.50,
                    mats["dark_metal"], vertices=10)
    create_cylinder("Spam_Manager_Cyan_Mast_Tip", col,
                    (x, oy + 3.23, z - 0.20), 0.105, 0.22,
                    mats["cyan"], vertices=16)
    create_empty("hotspot_spam_manager", col, (x, oy + 3.45, z))

    # SCIENTIFIC CALCULATOR — computation lab with faceted glass dome.
    x, z = ox + 1.80, oz + 1.82
    create_box("Calculator_Lab_Foundation", col, (x, oy + 0.20, z),
               (2.48, 0.36, 2.45), mats["stone_warm"], bevel=0.06)
    create_box("Calculator_Lab_Base", col, (x, oy + 0.76, z),
               (2.20, 0.78, 2.15), mats["arch_stone"], bevel=0.08)
    create_dome("Calculator_Faceted_Computation_Dome", col,
                (x, oy + 1.18, z), 1.08, 1.10, 1.05,
                mats["glass"], segments=24, rings=8)
    create_torus("Calculator_Dome_Rib_Base", col, (x, oy + 1.19, z),
                 1.04, 0.045, mats["dark_metal"], major_segments=32)
    create_cylinder("Calculator_Dome_Interior_Light", col,
                    (x, oy + 1.45, z), 0.28, 0.12,
                    mats["amber_soft"], vertices=20)
    create_empty("hotspot_scientific_calculator", col, (x, oy + 2.65, z))
    return col

# ---------------------------------------------------------------------------
# District 03 — Technology Workshop
# ---------------------------------------------------------------------------

def build_district_03(mats):
    col = get_collection("asset_district_03_workshop")
    ox, oy, oz = -10.5, 0.35, -10.5
    create_box("Workshop_Stone_Platform", col, (ox, oy + 0.10, oz),
               (5.75, 0.20, 4.05), mats["arch_stone"], bevel=0.10)
    create_box("Workshop_Glass_Makerspace", col, (ox, oy + 1.45, oz),
               (5.20, 2.55, 3.45), mats["glass_dark"], bevel=0.10)
    # Warm lit interior panels visible through the glazing.
    for i in range(5):
        x = ox - 2.02 + i * 1.01
        create_box("Workshop_Amber_Window_%d" % i, col,
                   (x, oy + 1.43, oz + 1.75),
                   (0.72, 1.55, 0.045), mats["amber_soft"], bevel=0.025)
    # Exposed timber frame: corner posts and top beams.
    for sx in (-1, 1):
        for sz in (-1, 1):
            create_box("Workshop_Timber_Post_%d_%d" % (sx, sz), col,
                       (ox + sx * 2.48, oy + 1.45, oz + sz * 1.66),
                       (0.20, 2.65, 0.20), mats["timber"], bevel=0.035)
    for sz in (-1, 1):
        create_box("Workshop_Timber_Beam_%d" % sz, col,
                   (ox, oy + 2.78, oz + sz * 1.66),
                   (5.20, 0.18, 0.20), mats["timber_light"], bevel=0.035)
    # Dual-pitch roof structure and angled solar panel arrays.
    roof_left = create_box("Workshop_Roof_Left_Solar_Array", col,
                           (ox - 1.30, oy + 3.18, oz),
                           (2.90, 0.18, 3.85), mats["solar"], bevel=0.045)
    roof_left.rotation_euler[1] = math.radians(-13)
    roof_right = create_box("Workshop_Roof_Right_Solar_Array", col,
                            (ox + 1.30, oy + 3.18, oz),
                            (2.90, 0.18, 3.85), mats["solar"], bevel=0.045)
    roof_right.rotation_euler[1] = math.radians(13)
    # Visible panel seams.
    for side in (-1, 1):
        for i in range(3):
            create_box("Workshop_Solar_Seam_%d_%d" % (side, i), col,
                       (ox + side * 1.30, oy + 3.285, oz - 1.35 + i * 0.90),
                       (2.55, 0.025, 0.035), mats["steel"], bevel=0.01)
    # Cantilevered equipment deck.
    create_box("Workshop_Outdoor_Equipment_Deck", col,
               (ox, oy + 0.38, oz + 2.55), (3.55, 0.18, 0.90),
               mats["timber"], bevel=0.045)
    for side in (-1, 1):
        create_box("Workshop_Deck_Support_%s" % side, col,
                   (ox + side * 1.42, oy + 0.18, oz + 2.65),
                   (0.14, 0.45, 0.14), mats["dark_metal"])
    create_empty("hotspot_district_03", col, (ox, oy + 3.85, oz))
    return col

# ---------------------------------------------------------------------------
# District 04 — Career Avenue
# ---------------------------------------------------------------------------

def build_district_04(mats):
    col = get_collection("asset_district_04_career")
    ox, oy, oz = 1.5, 0.35, 13.5
    create_box("Career_Promenade", col, (ox, oy + 0.07, oz),
               (7.55, 0.14, 4.70), mats["pad"], bevel=0.055)
    buildings = [
        ("Future_Interns", ox - 2.45, 2.25, 2.05, mats["stone_warm"], 2),
        ("Broadbil_Solutions", ox, 2.95, 2.25, mats["arch_stone"], 3),
        ("Agni_College", ox + 2.45, 3.30, 2.45, mats["limestone"], 3),
    ]
    for name, x, height, depth, facade_mat, floors in buildings:
        create_box(name + "_Foundation", col, (x, oy + 0.18, oz),
                   (2.25, 0.30, depth + 0.30), mats["dark_metal"], bevel=0.055)
        create_box(name + "_Masonry_Volume", col,
                   (x, oy + 0.30 + height * 0.5, oz),
                   (2.05, height, depth), facade_mat, bevel=0.075)
        # Front-facing rhythmic amber glazing and mullions.
        floor_h = height / floors
        for floor in range(floors):
            yy = oy + 0.30 + floor_h * (floor + 0.55)
            create_box(name + "_Window_Band_%d" % floor, col,
                       (x, yy, oz + depth * 0.5 + 0.025),
                       (1.62, 0.34, 0.045), mats["amber_soft"], bevel=0.02)
            for j in (-1, 0, 1):
                create_box(name + "_Mullion_%d_%d" % (floor, j), col,
                           (x + j * 0.54, yy, oz + depth * 0.5 + 0.055),
                           (0.045, 0.40, 0.035), mats["dark_metal"])
        # Roof parapet and restrained roof trim.
        create_box(name + "_Roof_Parapet", col,
                   (x, oy + 0.30 + height + 0.10, oz),
                   (2.18, 0.20, depth + 0.12), mats["dark_metal"], bevel=0.04)
    # Small low bollards along the promenade front edge.
    for i in range(7):
        x = ox - 3.1 + i * 1.03
        create_cylinder("Career_Promenade_Bollard_%d" % i, col,
                        (x, oy + 0.38, oz + 2.28),
                        0.075, 0.55, mats["dark_metal"], vertices=12)
        create_cylinder("Career_Bollard_Cap_%d" % i, col,
                        (x, oy + 0.68, oz + 2.28),
                        0.085, 0.08, mats["amber_soft"], vertices=12)
    create_empty("hotspot_district_04", col,
                 (ox, oy + 3.95, oz))
    return col

# ---------------------------------------------------------------------------
# District 05 — Achievement Hall
# ---------------------------------------------------------------------------

def build_district_05(mats):
    col = get_collection("asset_district_05_achievements")
    ox, oy, oz = 13.0, 0.35, 2.0
    create_box("Achievement_Stepped_Podium_Lower", col,
               (ox, oy + 0.20, oz), (6.25, 0.40, 4.45), mats["bridge"], bevel=0.075)
    create_box("Achievement_Stepped_Podium_Upper", col,
               (ox, oy + 0.48, oz - 0.12), (5.70, 0.20, 3.95), mats["limestone"], bevel=0.04)
    create_box("Achievement_Hall_Back_Volume", col,
               (ox, oy + 1.55, oz - 0.52), (5.10, 1.90, 2.85),
               mats["limestone"], bevel=0.075)
    create_box("Achievement_Atrium_Glass_Roof", col,
               (ox, oy + 2.56, oz - 0.50), (4.15, 0.12, 2.25),
               mats["glass"], bevel=0.025)
    # Grand front colonnade at +Z elevation.
    for i in range(7):
        x = ox - 2.45 + i * 0.815
        create_cylinder("Achievement_Column_%02d" % i, col,
                        (x, oy + 1.43, oz + 1.45),
                        0.17, 1.90, mats["limestone"], vertices=20, bevel=0.025)
        create_cylinder("Achievement_Column_Cap_%02d" % i, col,
                        (x, oy + 2.40, oz + 1.45),
                        0.235, 0.15, mats["bridge_light"], vertices=20)
        # Warm uplight recess at the foot of each column.
        create_cylinder("Achievement_Uplight_%02d" % i, col,
                        (x, oy + 0.67, oz + 1.46),
                        0.075, 0.075, mats["amber"], vertices=16)
    create_box("Achievement_Colonnade_Entablature", col,
               (ox, oy + 2.47, oz + 1.46), (5.85, 0.32, 0.42),
               mats["limestone"], bevel=0.045)
    # Triangular pediment.
    verts = [
        (ox - 3.0, oy + 2.63, oz + 1.52),
        (ox + 3.0, oy + 2.63, oz + 1.52),
        (ox, oy + 3.80, oz + 1.52),
        (ox - 3.0, oy + 2.63, oz + 1.90),
        (ox + 3.0, oy + 2.63, oz + 1.90),
        (ox, oy + 3.80, oz + 1.90),
    ]
    faces = [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1),
             (1, 4, 5, 2), (2, 5, 3, 0)]
    add_mesh("Achievement_Triangular_Pediment", col, verts, faces, mats["limestone"])
    # Entry steps and courtyard plinths.
    for i in range(3):
        create_box("Achievement_Entry_Step_%d" % i, col,
                   (ox, oy + 0.12 + i * 0.12, oz + 2.30 + i * 0.34),
                   (3.8 - i * 0.30, 0.16, 0.55), mats["bridge_light"], bevel=0.04)
    for side in (-1, 1):
        create_box("Achievement_Courtyard_Plinth_%s" % side, col,
                   (ox + side * 3.0, oy + 0.60, oz + 2.55),
                   (0.62, 0.60, 0.62), mats["arch_stone"], bevel=0.06)
        create_cylinder("Achievement_Plinth_Uplight_%s" % side, col,
                        (ox + side * 3.0, oy + 0.93, oz + 2.55),
                        0.14, 0.07, mats["amber"], vertices=16)
    create_empty("hotspot_district_05", col, (ox, oy + 4.05, oz + 0.35))
    return col

# ---------------------------------------------------------------------------
# District 06 — Research Observatory
# ---------------------------------------------------------------------------

def build_district_06(mats):
    col = get_collection("asset_district_06_observatory")
    ox, oy, oz = 10.0, 0.35, -11.0
    # Rocky bluff, with stepped stone ascent along the front (+Z).
    create_cone("Observatory_Rocky_Bluff", col,
                (ox, oy + 1.45, oz), 3.35, 2.05, 2.90,
                mats["rock_dark"], vertices=24)
    create_cylinder("Observatory_Bluff_Top", col,
                    (ox, oy + 2.80, oz), 2.20, 0.24,
                    mats["rock_mid"], vertices=32, bevel=0.06)
    for i in range(8):
        z = oz + 2.75 - i * 0.43
        y = oy + 0.48 + i * 0.30
        width = 2.00 - i * 0.07
        create_box("Observatory_Climb_Step_%02d" % i, col,
                   (ox, y, z), (width, 0.17, 0.58),
                   mats["bridge_light"], bevel=0.045)
    # Main cylindrical drum and hemispherical telescope housing.
    create_cylinder("Observatory_Masonry_Drum", col,
                    (ox, oy + 3.45, oz), 1.90, 1.25,
                    mats["limestone"], vertices=40, bevel=0.05)
    create_torus("Observatory_Drum_Trim", col,
                 (ox, oy + 4.06, oz), 1.88, 0.075, mats["dark_metal"])
    create_dome("Observatory_Telescope_Dome", col,
                (ox, oy + 4.05, oz), 1.98, 1.90, 1.98,
                mats["arch_stone"], segments=40, rings=12)
    # Narrow observation slit and dark frame.
    create_box("Observatory_Cyan_Observation_Slit", col,
               (ox, oy + 4.72, oz + 1.76), (0.48, 0.90, 0.075),
               mats["cyan"], bevel=0.035)
    create_box("Observatory_Slit_Frame", col,
               (ox, oy + 4.72, oz + 1.82), (0.68, 1.08, 0.08),
               mats["dark_metal"], bevel=0.045)
    # Small research wing and communications dish.
    create_box("Observatory_Research_Wing", col,
               (ox + 2.25, oy + 3.08, oz - 0.15),
               (1.65, 1.05, 1.75), mats["glass_dark"], bevel=0.08)
    create_box("Observatory_Research_Warm_Window", col,
               (ox + 2.25, oy + 3.10, oz + 0.75),
               (1.10, 0.48, 0.045), mats["amber"], bevel=0.02)
    create_cylinder("Observatory_Dish_Mast", col,
                    (ox - 2.10, oy + 3.65, oz - 0.35),
                    0.055, 0.85, mats["dark_metal"], vertices=10)
    create_uv_sphere("Observatory_Comms_Dish", col,
                     (ox - 2.10, oy + 4.10, oz - 0.35),
                     (0.55, 0.16, 0.55), mats["steel"], segments=18, rings=8)
    create_empty("hotspot_district_06", col, (ox, oy + 6.10, oz))
    return col

# ---------------------------------------------------------------------------
# District 07 — Contact Port
# ---------------------------------------------------------------------------

def build_district_07(mats):
    col = get_collection("asset_district_07_contact")
    ox, oy, oz = 10.5, 0.20, 13.5
    # Compact harbor approach apron.
    create_box("Contact_Port_Stone_Apron", col, (ox, oy + 0.10, oz),
               (5.70, 0.20, 4.20), mats["pad"], bevel=0.08)
    # Red/white banded lighthouse.
    lx, lz = ox - 1.35, oz - 0.45
    create_cylinder("Lighthouse_Foundation", col, (lx, oy + 0.22, lz),
                    1.05, 0.42, mats["bridge"], vertices=32, bevel=0.05)
    base_y = oy + 0.42
    for tier in range(5):
        h = 0.84
        y = base_y + h * (tier + 0.5)
        radius = 0.82 - tier * 0.075
        mat = mats["lighthouse_red"] if tier % 2 == 0 else mats["limestone"]
        create_cylinder("Lighthouse_Stripe_%d" % tier, col,
                        (lx, y, lz), radius, h, mat,
                        vertices=32, bevel=0.025)
    lantern_y = base_y + 5 * 0.84 + 0.36
    create_cylinder("Lighthouse_Lantern_Gallery", col,
                    (lx, lantern_y, lz), 0.58, 0.16,
                    mats["dark_metal"], vertices=32)
    create_cylinder("Lighthouse_Lantern_Glass", col,
                    (lx, lantern_y + 0.37, lz), 0.47, 0.60,
                    mats["amber"], vertices=32, bevel=0.025)
    create_torus("Lighthouse_Gallery_Rail", col,
                 (lx, lantern_y + 0.12, lz), 0.66, 0.045, mats["steel"])
    create_cone("Lighthouse_Red_Cap", col,
                (lx, lantern_y + 0.82, lz), 0.58, 0.04, 0.72,
                mats["lighthouse_red"], vertices=24)
    create_empty("hotspot_district_07", col, (lx, lantern_y + 1.28, lz))

    # Harbor control house and mast.
    hx, hz = ox + 1.70, oz + 0.15
    create_box("Harbor_House_Foundation", col, (hx, oy + 0.18, hz),
               (2.25, 0.30, 2.10), mats["timber"], bevel=0.06)
    create_box("Harbor_House_Masonry", col, (hx, oy + 0.99, hz),
               (2.05, 1.42, 1.90), mats["stone_warm"], bevel=0.08)
    create_box("Harbor_House_Front_Window", col,
               (hx, oy + 1.03, hz + 0.98), (1.42, 0.64, 0.05),
               mats["amber"], bevel=0.025)
    create_box("Harbor_House_Roof", col, (hx, oy + 1.78, hz),
               (2.28, 0.20, 2.12), mats["dark_metal"], bevel=0.06)
    create_cylinder("Harbor_House_Mast", col,
                    (hx + 0.65, oy + 2.42, hz - 0.55),
                    0.04, 1.25, mats["dark_metal"], vertices=10)
    create_cylinder("Harbor_House_Mast_Beacon", col,
                    (hx + 0.65, oy + 3.08, hz - 0.55),
                    0.10, 0.18, mats["cyan"], vertices=12)

    # Timber pier extends from the coast toward +Z; no water surface is included.
    create_box("Harbor_Timber_Pier", col, (ox, oy + 0.05, oz + 3.65),
               (4.40, 0.24, 3.10), mats["timber"], bevel=0.045)
    for side in (-1, 1):
        for i in range(4):
            z = oz + 2.55 + i * 0.76
            create_cylinder("Harbor_Pier_Pile_%d_%d" % (side, i), col,
                            (ox + side * 1.88, oy - 0.36, z),
                            0.12, 1.05, mats["timber"], vertices=10)
        create_cylinder("Harbor_Mooring_Bollard_%s" % side, col,
                        (ox + side * 1.48, oy + 0.28, oz + 4.70),
                        0.13, 0.42, mats["dark_metal"], vertices=12)

    # Two minimalist moored boats, intentionally without text or decals.
    for i, bx in enumerate((ox - 1.25, ox + 1.20)):
        bz = oz + 5.35 + (0.35 if i else -0.25)
        create_box("Harbor_Boat_Hull_%d" % i, col,
                   (bx, 0.08, bz), (1.45, 0.30, 2.15),
                   mats["dark_metal"], bevel=0.13)
        create_box("Harbor_Boat_Deck_%d" % i, col,
                   (bx, 0.26, bz), (1.02, 0.10, 1.58),
                   mats["timber_light"], bevel=0.08)
        create_box("Harbor_Boat_Cabin_%d" % i, col,
                   (bx, 0.52, bz - 0.18), (0.62, 0.48, 0.68),
                   mats["limestone"], bevel=0.06)
    return col

# ---------------------------------------------------------------------------
# Props & amenities
# ---------------------------------------------------------------------------

def create_pine_tree(col, name, x, y, z, scale, mats):
    create_cylinder(name + "_Trunk", col, (x, y + 0.48 * scale, z),
                    0.13 * scale, 0.96 * scale,
                    mats["timber"], vertices=10)
    for tier in range(3):
        radius = (0.92 - tier * 0.18) * scale
        height = (1.35 - tier * 0.12) * scale
        cy = y + (1.05 + tier * 0.65) * scale
        create_cone(name + "_Crown_%d" % tier, col,
                    (x, cy, z), radius, 0.08 * scale, height,
                    mats["foliage"] if tier % 2 == 0 else mats["foliage_dark"],
                    vertices=10)


def create_broadleaf_tree(col, name, x, y, z, scale, mats):
    create_cylinder(name + "_Trunk", col, (x, y + 0.55 * scale, z),
                    0.15 * scale, 1.10 * scale,
                    mats["timber"], vertices=10)
    create_uv_sphere(name + "_Canopy_A", col,
                     (x, y + 1.65 * scale, z),
                     (0.86 * scale, 0.68 * scale, 0.82 * scale),
                     mats["foliage_light"], segments=14, rings=8)
    create_uv_sphere(name + "_Canopy_B", col,
                     (x + 0.48 * scale, y + 1.43 * scale, z - 0.20 * scale),
                     (0.55 * scale, 0.52 * scale, 0.55 * scale),
                     mats["foliage"], segments=12, rings=7)


def build_props_amenities(mats):
    col = get_collection("asset_props_amenities")
    # Trees kept to outer shoulders / coastal pockets, away from building fronts.
    tree_data = [
        (-18.0, 0.35, -3.0, 0.95), (-18.2, 0.45, 8.3, 0.85),
        (-6.2, 0.45, -17.0, 0.90), (5.5, 0.48, -18.0, 0.92),
        (18.0, 0.48, -6.8, 0.85), (18.2, 0.40, 8.8, 0.82),
        (-2.2, 0.42, 18.1, 0.80), (5.5, 0.42, 17.8, 0.86),
    ]
    for i, (x, y, z, s) in enumerate(tree_data):
        if i % 2:
            create_broadleaf_tree(col, "Amenity_Broadleaf_%02d" % i,
                                  x, y, z, s, mats)
        else:
            create_pine_tree(col, "Amenity_Pine_%02d" % i,
                             x, y, z, s, mats)

    # Sparse road / bridge lamps with small, warm bulbs (not cyan neon).
    lamp_spots = [(-16.0, 0.45, 1.0), (-6.0, 0.48, 8.5),
                  (5.8, 0.50, 8.0), (16.5, 0.45, 1.0),
                  (7.0, 0.45, -16.5), (-7.2, 0.45, -15.5)]
    for i, (x, y, z) in enumerate(lamp_spots):
        create_cylinder("Amenity_Streetlamp_Post_%02d" % i, col,
                        (x, y + 1.18, z), 0.055, 2.36,
                        mats["dark_metal"], vertices=10)
        create_box("Amenity_Streetlamp_Arm_%02d" % i, col,
                   (x + 0.20, y + 2.24, z), (0.48, 0.07, 0.07),
                   mats["dark_metal"], bevel=0.025)
        create_uv_sphere("Amenity_Streetlamp_Bulb_%02d" % i, col,
                         (x + 0.42, y + 2.16, z),
                         (0.13, 0.11, 0.13), mats["amber"],
                         segments=12, rings=8)

    # Benches and low wooden seating in non-building pockets.
    bench_spots = [(-17.0, 0.43, -10.3), (16.2, 0.43, -14.2),
                   (17.8, 0.43, 12.2), (-3.8, 0.43, 18.8)]
    for i, (x, y, z) in enumerate(bench_spots):
        create_box("Amenity_Bench_Seat_%02d" % i, col,
                   (x, y + 0.42, z), (1.55, 0.14, 0.48),
                   mats["timber"], bevel=0.055)
        create_box("Amenity_Bench_Back_%02d" % i, col,
                   (x, y + 0.78, z - 0.20), (1.55, 0.58, 0.12),
                   mats["timber_light"], bevel=0.045)
        for side in (-1, 1):
            create_box("Amenity_Bench_Leg_%02d_%s" % (i, side), col,
                       (x + side * 0.58, y + 0.20, z),
                       (0.12, 0.44, 0.12), mats["dark_metal"])

    # Shore boulders and crates; these are separate from the terrain base.
    prop_boulders = [(-18.5, 0.25, -13.5), (-17.5, 0.25, 14.0),
                     (18.5, 0.25, -12.8), (19.0, 0.25, 13.0)]
    for i, (x, y, z) in enumerate(prop_boulders):
        add_boulder("Amenity_Shore_Boulder_%02d" % i, col,
                    (x, y, z), (0.70, 0.48, 0.58), mats["rock_mid"])
    for i, (x, z) in enumerate(((11.7, 17.8), (13.0, 18.0), (12.4, 19.0))):
        create_box("Amenity_Harbor_Crate_%02d" % i, col,
                   (x, 0.36, z), (0.62, 0.62, 0.62),
                   mats["timber"], bevel=0.045)

    # Minimal non-lettered directional marker geometry.
    for i, (x, z) in enumerate(((-5.8, 5.2), (6.2, -5.6), (15.2, 7.2))):
        create_cylinder("Amenity_Signpost_%02d" % i, col,
                        (x, 0.92, z), 0.045, 1.65,
                        mats["dark_metal"], vertices=10)
        create_box("Amenity_Sign_Blank_%02d" % i, col,
                   (x + 0.30, 1.48, z), (0.65, 0.22, 0.10),
                   mats["limestone"], bevel=0.025)
    return col


def export_collection_as_glb(col, out_path):
    bpy.ops.object.select_all(action="DESELECT")
    objects = list(col.objects)
    for obj in objects:
        obj.select_set(True)
    mesh_or_empty = next((obj for obj in objects if obj.type in {"MESH", "EMPTY"}), None)
    bpy.context.view_layer.objects.active = mesh_or_empty
    bpy.ops.export_scene.gltf(
        filepath=out_path,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_extras=True,
    )
    bpy.ops.object.select_all(action="DESELECT")


def main():
    out_dir = resolve_output_dir()
    os.makedirs(out_dir, exist_ok=True)
    clear_scene()
    mats = build_materials()

    builders = {
        "island-base.glb": build_island_base(mats),
        "district-01-central.glb": build_district_01(mats),
        "district-02-projects.glb": build_district_02(mats),
        "district-03-workshop.glb": build_district_03(mats),
        "district-04-career.glb": build_district_04(mats),
        "district-05-achievements.glb": build_district_05(mats),
        "district-06-observatory.glb": build_district_06(mats),
        "district-07-contact.glb": build_district_07(mats),
        "props-amenities.glb": build_props_amenities(mats),
    }

    for filename in EXPECTED_ASSETS:
        target = os.path.join(out_dir, filename)
        export_collection_as_glb(builders[filename], target)
        print("ZEUS_EXPORT_OK: " + target)

    print("ZEUS_GENERATION_COMPLETE: %d assets -> %s" % (len(EXPECTED_ASSETS), out_dir))


if __name__ == "__main__":
    main()
