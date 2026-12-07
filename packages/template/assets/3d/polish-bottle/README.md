# Reusable polish bottle — preview asset

Original, unbranded geometric model authored for Webdesign in Blender 5.2 LTS through the connected 3D Jutsu Blender workspace. No downloaded base model, third-party textures, real salon product, or generated nail imagery was used. No third-party model attribution is required; do not represent this decorative object as merchandise sold by a salon.

Source project: https://higgsfield.ai/3d-jutsu/78513664-bb39-4894-ba6a-7a1af31f1299 (revision 1). `source.blend` retains editable geometry, materials, camera and lighting. `build-scene.py` is the original hosted Blender script and uses the service's `artifacts` helper. PNGs are Blender render masters; WebP files are delivery posters. Only explicitly imported GLB/WebP files enter the preview bundle.

## Model contract

- GLB 2.0, 130,932 bytes (127.9 KiB), no textures or decoder dependency. Small original geometry is exported directly without mesh compression; revisit compression if it grows. Source blend: 676,936 bytes.
- Material names: `Lacquer` (selected CSS hex color), `Cap` (cream), `Glass`, `Collar`. Shared runtime strips exported cameras/lights and uses its own soft room environment.
- Blender uses meter units and Z-up; glTF export supplies Y-up. Runtime centers the bounding box and normalizes its height.
- Source objects have applied unit scale. Generic beveled body, separate foot, neck, collar and cap. Inspected front/three-quarter and side renders, then the actual GLB in Three.js.
- One GLB serves every swatch/salon. Pass config colors and a correctly matched poster through the shared component. New palettes need corresponding posters or an explicitly labeled neutral fallback, never a mismatched color claim.

## Interaction specification

Choosing a swatch immediately updates its selected state, real reference photo and label; the counter background transitions for 550ms. Optional 3D loads on interaction, then lacquer transitions for 500ms from its current color with a small settling turn. Repeated selections interrupt rather than queue. The result rests with no continuous render loop. Horizontal drag or labeled left/right buttons rotate the same model; Reset view restores its starting angle. Vertical touch scrolling remains available.

Reduced motion and detectable Save-Data leave swatch selection in poster mode unless the visitor explicitly chooses Explore in 3D. Reduced-motion 3D color changes finish immediately. The renderer caps DPR at 2, cancels animation when offscreen/hidden, and releases resources on unmount. Model/WebGL failure leaves the selected WebP and real-photo content usable. Inline/offline website integration is not enabled; use poster-only output until that pipeline is separately implemented and verified.

See `previews/polish-bottle/README.md` for preview commands and validation limits.
