"""ZEUS Refinement 03B — Preview Render and Asset Comparison for Blender 5.3.1."""

import json
import math
import os
import sys
import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PROD_DIR = os.path.join(ROOT, "public", "models", "zeus")
PREV_DIR = os.path.join(ROOT, "public", "models", "zeus-preview")
OUT_DIR = os.path.join(ROOT, "artifacts", "zeus-preview-review")

ASSETS = [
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

# Design-space (X, Y-up, Z) camera targets and positions -> converted to Blender (X, -Z, Y)
VIEWS = [
    ("overview-three-quarter.png", (8, 17, 32), (0, 1, 0)),
    ("overview-top.png", (0, 44, 0.01), (0, 0, 0)),
    ("overview-low-angle.png", (16, 6.5, 26), (0, 2.2, 0)),
    ("district-01-central.png", (6, 8, 12), (0, 2.5, 0)),
    ("district-02-projects.png", (-21, 9, 13), (-12, 1.5, 4.05)),
    ("district-03-workshop.png", (-19, 9, -19), (-10.5, 1.5, -10.5)),
    ("district-04-career.png", (2, 8, 23), (1.5, 1.5, 13.5)),
    ("district-05-achievements.png", (22, 9, 9), (13, 1.8, 2.35)),
    ("district-06-observatory.png", (19, 12, -19), (10, 3.2, -11)),
    ("district-07-contact.png", (17, 9, 22), (9.15, 2.0, 13.05)),
]


def to_blender(pt):
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def setup_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items else "BLENDER_EEVEE"
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("ZeusTwilight")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.02, 0.043, 0.086, 1.0)
        bg.inputs[1].default_value = 1.0

    # Cool moonlight sun
    sun_data = bpy.data.lights.new("Moonlight", type="SUN")
    sun_data.energy = 2.8
    sun_data.color = (0.78, 0.88, 1.0)
    sun = bpy.data.objects.new("Moonlight", sun_data)
    sun.rotation_euler = (math.radians(48), math.radians(15), math.radians(-35))
    scene.collection.objects.link(sun)

    # Soft fill
    fill_data = bpy.data.lights.new("TwilightFill", type="SUN")
    fill_data.energy = 0.85
    fill_data.color = (0.45, 0.62, 0.85)
    fill = bpy.data.objects.new("TwilightFill", fill_data)
    fill.rotation_euler = (math.radians(65), 0.0, math.radians(140))
    scene.collection.objects.link(fill)

    cam_data = bpy.data.cameras.new("ReviewCamera")
    cam_data.lens = 35
    cam = bpy.data.objects.new("ReviewCamera", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def point_camera(cam, pos_design, target_design):
    pos = to_blender(pos_design)
    tgt = to_blender(target_design)
    cam.location = pos
    direction = tgt - pos
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    scene, cam = setup_scene()

    validation = {}
    for asset in ASSETS:
        prev_path = os.path.join(PREV_DIR, asset)
        prod_path = os.path.join(PROD_DIR, asset)
        before_objs = set(bpy.data.objects.keys())
        bpy.ops.import_scene.gltf(filepath=prev_path)
        new_objs = [bpy.data.objects[k] for k in bpy.data.objects.keys() if k not in before_objs]
        meshes = [o for o in new_objs if o.type == "MESH"]
        hotspots = [o.name for o in new_objs if "hotspot" in o.name.lower()]
        poly_count = sum(len(m.data.polygons) for m in meshes)
        validation[asset] = {
            "preview_bytes": os.path.getsize(prev_path),
            "production_bytes": os.path.getsize(prod_path) if os.path.exists(prod_path) else 0,
            "objects": len(new_objs),
            "meshes": len(meshes),
            "polygons": poly_count,
            "hotspots": sorted(hotspots),
        }

    blend_path = os.path.join(OUT_DIR, "ZEUS-preview-review.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)

    for filename, pos, tgt in VIEWS:
        point_camera(cam, pos, tgt)
        scene.render.filepath = os.path.join(OUT_DIR, filename)
        bpy.ops.render.render(write_still=True)

    with open(os.path.join(OUT_DIR, "asset-validation.json"), "w", encoding="utf-8") as f:
        json.dump(validation, f, indent=2)

    lines = [
        "# ZEUS Preview Asset Comparison",
        "",
        "| Asset | Preview Size (B) | Production Size (B) | Meshes | Polygons | Hotspots |",
        "| :--- | ---: | ---: | ---: | ---: | :--- |",
    ]
    for asset, info in validation.items():
        lines.append(
            f"| `{asset}` | {info['preview_bytes']} | {info['production_bytes']} | {info['meshes']} | {info['polygons']} | {', '.join(info['hotspots']) or 'none'} |"
        )
    with open(os.path.join(OUT_DIR, "asset-comparison.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")

    print("ZEUS_REVIEW_COMPLETE:", OUT_DIR)


if __name__ == "__main__":
    main()
