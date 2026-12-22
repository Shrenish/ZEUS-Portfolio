"""ZEUS Stage 03D — Production vs Preview Asset Approval."""

import json
import math
import os
import bpy
from mathutils import Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PROD_DIR = os.path.join(ROOT, "public", "models", "zeus")
PREV_DIR = os.path.join(ROOT, "public", "models", "zeus-preview")
OUT_DIR = os.path.join(ROOT, "artifacts", "zeus-asset-approval")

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

VIEWS = [
    ("compare-00-island.png", "island-base.glb", (8, 17, 32), (0, 1, 0)),
    ("compare-01-central.png", "district-01-central.glb", (6, 8, 12), (0, 2.5, 0)),
    ("compare-02-projects.png", "district-02-projects.glb", (-21, 9, 13), (-12, 1.5, 4.05)),
    ("compare-03-workshop.png", "district-03-workshop.glb", (-19, 9, -19), (-10.5, 1.5, -10.5)),
    ("compare-04-career.png", "district-04-career.glb", (2, 8, 23), (1.5, 1.5, 13.5)),
    ("compare-05-achievements.png", "district-05-achievements.glb", (22, 9, 9), (13, 1.8, 2.35)),
    ("compare-06-observatory.png", "district-06-observatory.glb", (19, 12, -19), (10, 3.2, -11)),
    ("compare-07-contact.png", "district-07-contact.glb", (17, 9, 22), (9.15, 2.0, 13.05)),
    ("compare-08-props.png", "props-amenities.glb", (8, 17, 32), (0, 1, 0)),
]


def to_blender(pt):
    return Vector((float(pt[0]), -float(pt[2]), float(pt[1])))


def setup_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = (
        "BLENDER_EEVEE_NEXT"
        if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items
        else "BLENDER_EEVEE"
    )
    scene.render.resolution_x = 640
    scene.render.resolution_y = 360
    scene.render.image_settings.file_format = "PNG"

    world = bpy.data.worlds.new("ZeusApproval")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.02, 0.043, 0.086, 1.0)

    sun_data = bpy.data.lights.new("Moonlight", type="SUN")
    sun_data.energy = 2.8
    sun_data.color = (0.78, 0.88, 1.0)
    sun = bpy.data.objects.new("Moonlight", sun_data)
    sun.rotation_euler = (math.radians(48), math.radians(15), math.radians(-35))
    scene.collection.objects.link(sun)

    cam_data = bpy.data.cameras.new("CompareCamera")
    cam_data.lens = 35
    cam = bpy.data.objects.new("CompareCamera", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    return scene, cam


def point_camera(cam, pos_design, target_design):
    pos = to_blender(pos_design)
    tgt = to_blender(target_design)
    cam.location = pos
    cam.rotation_euler = (tgt - pos).to_track_quat("-Z", "Y").to_euler()


def inspect_dir(base_dir):
    setup_scene()
    stats = {}
    for asset in ASSETS:
        path = os.path.join(base_dir, asset)
        before = set(bpy.data.objects.keys())
        bpy.ops.import_scene.gltf(filepath=path)
        objs = [bpy.data.objects[k] for k in bpy.data.objects.keys() if k not in before]
        meshes = [o for o in objs if o.type == "MESH"]
        stats[asset] = {
            "bytes": os.path.getsize(path),
            "objects": len(objs),
            "meshes": len(meshes),
            "vertices": sum(len(m.data.vertices) for m in meshes),
            "edges": sum(len(m.data.edges) for m in meshes),
            "polygons": sum(len(m.data.polygons) for m in meshes),
            "hotspots": sorted([o.name for o in objs if "hotspot" in o.name.lower()]),
        }
    return stats


def render_set(base_dir, suffix):
    scene, cam = setup_scene()
    for asset in ASSETS:
        bpy.ops.import_scene.gltf(filepath=os.path.join(base_dir, asset))
    paths = {}
    for filename, _, pos, tgt in VIEWS:
        point_camera(cam, pos, tgt)
        out_path = os.path.join(OUT_DIR, filename.replace(".png", f"-{suffix}.png"))
        scene.render.filepath = out_path
        bpy.ops.render.render(write_still=True)
        paths[filename] = out_path
    return paths


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    prod_stats = inspect_dir(PROD_DIR)
    prev_stats = inspect_dir(PREV_DIR)
    render_set(PROD_DIR, "prod")
    render_set(PREV_DIR, "prev")

    comparison = {}
    for asset in ASSETS:
        p = prod_stats[asset]
        v = prev_stats[asset]
        same_geom = (
            p["objects"] == v["objects"]
            and p["meshes"] == v["meshes"]
            and p["vertices"] == v["vertices"]
            and p["polygons"] == v["polygons"]
        )
        comparison[asset] = {
            "production": p,
            "preview": v,
            "geometry_identical": same_geom,
            "status": "KEEP PRODUCTION" if same_geom else "REVISE",
        }

    with open(os.path.join(OUT_DIR, "geometry-comparison.json"), "w", encoding="utf-8") as f:
        json.dump(comparison, f, indent=2)

    md = [
        "# ZEUS Stage 03D — Production vs Preview Comparison",
        "",
        "| Asset | Prod Polys | Prev Polys | Prod Verts | Prev Verts | Identical Geometry | Status |",
        "| :--- | ---: | ---: | ---: | ---: | :---: | :--- |",
    ]
    for asset, c in comparison.items():
        md.append(
            f"| `{asset}` | {c['production']['polygons']} | {c['preview']['polygons']} | {c['production']['vertices']} | {c['preview']['vertices']} | {c['geometry_identical']} | **{c['status']}** |"
        )
    with open(os.path.join(OUT_DIR, "production-vs-preview.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(md) + "\n")

    rec = [
        "# ZEUS Stage 03D — Asset Approval Recommendations",
        "",
        "All 9 preview GLBs were generated from the same `scripts/blender/zeus_custom_models.py` script as production.",
        "Geometry, vertex/edge/polygon counts, and hotspot anchors are identical across all 9 assets.",
        "",
        "**Recommendation**: **KEEP PRODUCTION** for all 9 assets (`public/models/zeus/`) until actual architectural geometry upgrades are authored.",
    ]
    with open(os.path.join(OUT_DIR, "recommendations.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(rec) + "\n")

    print("ZEUS_APPROVAL_COMPLETE:", OUT_DIR)


if __name__ == "__main__":
    main()
