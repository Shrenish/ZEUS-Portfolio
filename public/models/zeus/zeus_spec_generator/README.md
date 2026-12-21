# ZEUS Architectural World Generator

This Blender Python script implements the supplied ZEUS asset specification and exports nine modular GLB files:

- `island-base.glb`
- `district-01-central.glb`
- `district-02-projects.glb`
- `district-03-workshop.glb`
- `district-04-career.glb`
- `district-05-achievements.glb`
- `district-06-observatory.glb`
- `district-07-contact.glb`
- `props-amenities.glb`

## Coordinate contract

The modeling helpers use the requested design-space convention: **X/Z are horizontal and Y is vertical**. Blender itself is Z-up, so the script maps design-space coordinates into Blender's native axes and uses `export_yup=True` to export Y-up glTF/GLB files.

All nine files are authored in shared world-space coordinates. District assets are not centered at their own local origin; they use the approximate positions supplied in the specification. Do not add a second position offset in the website loader unless you intentionally want to move them.

Outer pad tops are at Y=0.35 (Contact at Y=0.20) and ZEUS Central's pad top is at Y=1.40. District geometry is built to those elevations.

## Install / run on Windows

1. Back up the current assets:

   ```cmd
   xcopy public\models\zeus public\models\zeus_backup /E /I /H
   ```

2. Replace the existing file at:

   ```text
   scripts\blender\zeus_custom_models.py
   ```

   with this `zeus_custom_models.py`.

3. Open CMD at the ZEUS project root and run:

   ```cmd
   "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python "scripts\blender\zeus_custom_models.py" -- "C:\Users\shren\OneDrive\Desktop\Projects\ZEUS portfolio\public\models\zeus"
   ```

   Change the Blender executable or project path if yours differs.

4. Check the exports:

   ```cmd
   dir public\models\zeus
   ```

The script uses Blender's bundled Python and does not require pip packages. It clears the temporary Blender scene before generating models; this does not delete your saved `.blend` files. The target GLB files in the output directory are overwritten, so keep the backup until you have inspected the new assets.

## Visual inspection

Open Blender, then import the GLBs with **File → Import → glTF 2.0**. Start with `island-base.glb`, then import the district files into the same scene to inspect shared-world alignment. Check the central pad and the six outer pads before integrating into the website.

## Important validation note

The script has been Python syntax-checked in this environment, but it has not been executed in Blender here. Run it with the installed Blender 5.3.1 and visually inspect the generated GLBs. This script builds meshes procedurally from the supplied written specification; it is not a photogrammetric or reference-image reconstruction. Scene-level sky, ocean shader, fog, camera framing and bloom remain responsibilities of the existing R3F/Three.js scene.
