"""Export the 9 modular ZEUS GLBs from Zeus_final_Updated.blend."""

import os
import bpy

OUT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "public", "models", "zeus")
)

GROUPS = {
    "district-01-central.glb": ("Central_", "HQ_", "hotspot_district_01"),
    "district-02-projects.glb": (
        "AURA_",
        "CONVOX_",
        "Convox_",
        "Spam_",
        "SPAM_",
        "Calc_",
        "Scientific_",
        "hotspot_aura",
        "hotspot_convox",
        "hotspot_spam_manager",
        "hotspot_scientific_calculator",
    ),
    "district-03-workshop.glb": ("Workshop_", "hotspot_district_03"),
    "district-04-career.glb": ("Career_", "Future_", "Broadbil_", "Agni_", "hotspot_district_04"),
    "district-05-achievements.glb": ("Achievement_", "hotspot_district_05"),
    "district-06-observatory.glb": ("Observatory_", "hotspot_district_06"),
    "district-07-contact.glb": ("Contact_", "Harbor_", "Lighthouse_", "hotspot_district_07"),
    "props-amenities.glb": ("Amenity_", "Tree_", "Lamp_", "Rock_", "Bench_", "Bollard_"),
}


def classify(name: str) -> str:
    for glb, prefixes in GROUPS.items():
        if name.startswith(prefixes):
            return glb
    return "island-base.glb"


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    buckets = {k: [] for k in [*GROUPS.keys(), "island-base.glb"]}
    for obj in bpy.data.objects:
        if obj.type in ("MESH", "EMPTY"):
            buckets[classify(obj.name)].append(obj)

    for glb, objs in buckets.items():
        if not objs:
            continue
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        out_path = os.path.join(OUT_DIR, glb)
        bpy.ops.export_scene.gltf(
            filepath=out_path,
            export_format="GLB",
            use_selection=True,
            export_yup=True,
            export_apply=True,
        )
        print(f"EXPORTED {glb}: {len(objs)} objects -> {out_path}")


if __name__ == "__main__":
    main()
