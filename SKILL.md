---
name: incursion-space-explorer
description: Extend the Incursion 3D observatory with responsive, research-linked spatial views.
---

# Incursion space exploration

## Navigation and visual design

Keep the 3D scene dominant. Put scale choices in the translucent left rail and keep camera shots at the top. Use the lower timeline for time, the right edge for the lens, and the speaker for sound. Use pale amber for the active chapter and selected scale. Retain accessible control names and visible focus. Make the selected object easy to leave. Hide decorative motion for reduced-motion users.

Provide a default composition, a close study, a moving camera and a context view. Project labels through the same camera as the rendered frame. Place labels away from the menu, scene title, lens, object card and timeline. Test phone portrait and landscape, a typical laptop and a large landscape view. Adapt the framing to aspect ratio and device safe areas.

## Adding an encounter

1. Add a deterministic scene in the dynamics module. Give it distinct object IDs, a default phase, camera names, an end state and event times. Keep coordinates, model units and assumptions explicit.
2. Render through the same projection in the worker and the main-thread fallback. Seed particles so seeking back to an earlier phase reproduces the same event. Profile lightweight detail and avoid per-frame DOM nodes.
3. Add short phase and object notes in the evidence module. Cite a primary observation or study. Label speculative mechanisms. Define which quantities are calculated and which are illustrative.
4. Preserve opt-in audio and tactile feedback. Use a licensed, credited measurement or sonification. Trigger impact feedback on forward crossings and direct phase choices. Leave ordinary scrubbing quiet.
5. Connect a named destination and a direct view URL. Include any new assets in the portable packer and keep the standalone file independent of the network except when a reader opens an external reference.
   The dark matter halo keeps its physics in `docs/halo.js` and its drawing in `docs/halo-view.js`. Change the shader and the software version together, and keep the phase times equal to the turning points of the default orbit.
6. Keep the browser and Apple cues in sync. Rebuild the hosted and downloadable HTML documents with `python3 tools/apple-package.py`. Run the seven Node checks in the README. Review the camera at each contact, the remnant, zoom extremes and both portrait and landscape sizes. Check tactile playback on compatible physical hardware.
7. Keep camera coordinates in scene pixels. Use the full dimensions of the photograph for projection and the current strip for clipping. Compare tiled and single-pass images for joins. Check 4K and 8K targets, TV remote navigation, adaptive playback, recovery after rotation and controls on small screens.
