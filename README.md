# Incursion 3D

**[Play Incursion in your browser](https://belugawhale309.github.io/Incursion-3D/index.html)** · **[Test impact feedback](https://belugawhale309.github.io/Incursion-3D/index.html?view=haptics)** · [Download the offline HTML](https://github.com/belugawhale309/Incursion-3D/raw/refs/heads/main/Incursion-Glass-Cinema.html) · [Glass HTML Studio on the App Store](https://apps.apple.com/in/app/glass-html-studio/id6843589107)

**If the universe is expanding, how can two galaxies collide?** Watch the blue and amber spirals below. Their centers draw closer even as some of their stars travel farther apart. The key is which distance you measure.

[![Animated simulation of three planets striking, spiral galaxies stretching into tidal tails, speculative bubble universes overlapping and two black holes merging](previews/incursion.gif)](previews/incursion.gif)

These silent loops come from the Incursion renderer. Each panel compresses a different timescale. Open an interactive scene and press **Play** for camera controls, optional sound and impact feedback.

| Interactive scene | What to watch | Larger preview |
| --- | --- | --- |
| [Planets](https://belugawhale309.github.io/Incursion-3D/index.html?view=planets) | The first impact leaves a molten world in the path of a third planet. | [Planet GIF](previews/planets.gif) |
| [Galaxies](https://belugawhale309.github.io/Incursion-3D/index.html?view=tides) | Follow the blue spiral’s outer stars as they stretch into a tidal tail. Use **Approach** to start before the close pass. | [Galaxy GIF](previews/galaxies.gif) |
| [Universes](https://belugawhale309.github.io/Incursion-3D/index.html?view=universes) | Three imagined bubbles overlap in a speculative experiment. | [Universe GIF](previews/universes.gif) |
| [Black holes](https://belugawhale309.github.io/Incursion-3D/index.html?view=binary) | Two black holes spiral together. Circles mark the outgoing gravitational waves. | [Black hole GIF](previews/binary.gif) |

[Why collisions happen](#why-collisions-happen-in-an-expanding-universe) · [Enable haptics](#feel-an-impact) · [Set up Glass](#run-in-glass-html-studio) · [Watch in 4K or 8K](#high-resolution-viewing) · [Check the evidence](#what-can-we-actually-observe)

## Why collisions happen in an expanding universe

The [Big Bang model](https://science.nasa.gov/mission/webb/big-bang-q-and-a/) describes a universe that was once much hotter and denser. Space has expanded everywhere since then. There is no central blast site from which planets and galaxies fly outward.

Imagine measuring two distances over time. One stretches from our group of galaxies to a distant group. The other runs from the Milky Way to our neighbor Andromeda. **On large scales, distances between unbound groups grow on average. Within our Local Group, Andromeda is approaching us.** Gravity gives galaxies motion of their own, and their sideways motion matters too. [Hubble and Gaia measurements](https://science.nasa.gov/missions/hubble/apocalypse-when-hubble-casts-doubt-on-certainty-of-galactic-collision/) leave open the possibility of a close pass without a merger.

What happens next depends on the system.

- **Planets** stay in orbit around their star because gravity binds the system. In a young planetary system, repeated gravitational tugs can change those orbits. If two worlds reach the same crossing point together, they can strike. A giant impact with early Earth is the leading explanation for [the Moon’s formation](https://science.nasa.gov/moon/formation/).
- **Galaxies** pull more strongly on each other’s near sides than on their far sides. That difference can draw out streams of stars. Gas clouds can collide and compress, while individual stars usually pass each other by. As stars and dark matter take up energy from the galaxies’ orbital motion, the two cores can settle together. [Compare the same encounter with and without tidal forces on the stars](https://belugawhale309.github.io/Incursion-3D/index.html?view=compare).
- **Black holes** in a close pair radiate energy and angular momentum as gravitational waves. Their orbit shrinks and speeds up. [LIGO detected this rising signal in GW150914](https://ligo.org/detections/gw150914/). The expanding circles in the animation make that signal visible.
- **Universes** are a different question. Expansion describes distances *within* our universe. It gives us no measured distance or closing speed to another universe. Some theories suggest that expanding bubbles could meet. [A search of the cosmic microwave background](https://arxiv.org/abs/1012.1995) found no compelling evidence for such a collision. This scene asks “what if?”

Incursion models selected encounters at local scales. It does not simulate the expansion history of the cosmos or predict the fate of the Milky Way.

## Feel an impact

1. Open the [HTML haptics test](https://belugawhale309.github.io/Incursion-3D/index.html?view=haptics). The link opens **Scene settings**. A GIF cannot play sound or trigger vibration.
2. Turn on **Impact haptics** if offered. Choose **Intensity → Cinema**, select **Ice fracture** and tap **Test impact**. Try **Play 6 effects** to compare patterns. If you see **Visual impact pulse** or **Impact notice**, turn that on and select **Test cue** for a light or text signal.
3. Close settings and press **Play**. The speaker button controls sound separately. Try the first collision with sound off to feel the timing of the fracture.

| Device | How to watch and feel the scene |
| --- | --- |
| Android phone | Start with the browser test above. Physical vibration needs a motor, a browser that supports the [Vibration API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate) and device settings that allow it. |
| iPhone or iPad | Safari can show the visual cue. For physical feedback, [run the local HTML in Glass](#run-in-glass-html-studio) with a supported iPhone or compatible haptic controller. Check for **Allow impact haptics** in your installed build. |
| Laptop or desktop | Use the browser, drag to rotate, scroll to zoom and press **Space** to play or pause. Expect sound and a visual or text cue. The web player has no trackpad or gamepad rumble control. |
| TV | For physical feedback, run Incursion on a phone that passes the impact test, mirror its screen to the TV and keep the phone in hand. The phone vibrates. For the sharpest picture, use [a computer and an 8K display](#high-resolution-viewing). Mirroring can introduce delay and reduce resolution. |

## Why use Glass HTML Studio?

The web app is free and works independently. On iPhone and iPad, Glass lets you keep the whole experience in a single local HTML document, review its source and run it with networking off. A haptics-enabled build adds something a normal Safari page cannot request directly, Apple’s [Core Haptics](https://developer.apple.com/documentation/corehaptics/preparing-your-app-to-play-haptics). The page asks Glass for a named effect. Glass checks permission and hardware support before playing it.

Try switching off the sound. A sharp tap can mark the instant the ice fractures. A longer rumble can trace the following shock. These cues help you locate an event while the camera is moving or your attention is on a different part of the screen. The patterns encode event timing and character. They do not measure the strength of a cosmic collision.

## Run in Glass HTML Studio

1. Open [the Glass download view](https://belugawhale309.github.io/Incursion-3D/?view=glass). In **Scene settings** select **Prepare offline file** and wait for the integrity check. Select **Download for Glass** and save **Incursion-Glass-Cinema.html** in Files. If you already have the supplied HTML document, go straight to step 2.
2. In [Glass HTML Studio](https://apps.apple.com/in/app/glass-html-studio/id6843589107) tap **+ → Import HTML files** and select **Incursion-Glass-Cinema.html**.
3. Tap the sliders in the document toolbar. Turn on **Allow JavaScript** for the imported document. If available, enable **Allow impact haptics** and use **Test vibration** to check the device. Leave **Network** on **Offline** and **Allow reminders** off. Tap **Done** and **Run** in Preview.
4. For a compatible iPhone with the updated Glass build, select **Scene settings → Impact haptics** and choose **Intensity → Cinema**. Use **Test impact** or **Play 6 effects**, then tap Play to watch the scene. The speaker turns space audio on separately. If the document has no vibration permission or the app lacks the native bridge, select **Visual impact pulse → Test cue**.

The offline document contains its own renderer, images, research notes and five sound clips. No connection is needed for playback. Opening a reference can take you to an external site. For the camera, use **Auto** on phones. On embedded displays that do not offer sharing or saving images, use Safari for PNG downloads. If your copy of Glass lacks the haptics switch, the document can still play with visual cues. Native feedback requires the updated Glass build.

## High-resolution viewing

**8K UHD means 7,680 × 4,320 pixels, about 33.2 million pixels per frame.** For live 8K, connect a capable computer to an 8K television or monitor. Set the computer’s display output to 7,680 × 4,320, use a port and cable that carry that signal, then open the 8K link below in full screen. A 4K panel displays up to 3,840 × 2,160 pixels.

Open **Display and resolution** with the monitor button or through **Scene settings**. The number beside **Scene pixels** is the current render size. The browser scales the picture to the space available. The panel resolution, browser, graphics hardware and video connection determine how much detail you see.

| Device | Recommended setting | What to expect |
| --- | --- | --- |
| Phone or tablet | **Auto** | Matches the screen density up to about 4.1 million pixels. Pinch to zoom and drag to rotate. Let go and pause for a sharper frame. |
| 4K LED or OLED TV | [Open 4K TV mode](https://belugawhale309.github.io/Incursion-3D/index.html?tv=1&display=4k) | Larger controls, remote navigation and a 3,840 × 2,160 target at 16:9. |
| Computer driving an 8K display | [Open 8K TV mode](https://belugawhale309.github.io/Incursion-3D/index.html?tv=1&display=8k) | Up to 7,680 × 4,320 at 16:9. Use full screen and check the pixel count in Display. |

Use **Adaptive playback** for smoother movement. The renderer measures the time it takes to draw each frame, adjusts the size during movement and restores the selected resolution when the scene settles. On fast hardware, turn this off to keep the selected resolution during playback. Camera gestures still use a quick preview. If the device struggles, select HD or re-enable adaptive playback. Phones, tablets, recognized TV browsers and low-memory devices have a 4K live limit. If a canvas allocation fails, the app can retry at a lower resolution.

In **TV mode**, use the remote arrows to move focus and OK to select. Choose **Rotate with remote**, turn with the arrows and press OK to return to the controls. The controls fade after a few seconds of playback. Press OK to reveal them. These controls need a browser that passes through the keys. If the TV browser cannot open the site, use a computer connected by HDMI, set the computer output to 3,840 × 2,160 and open the TV view in full screen. You can also use the offline HTML file on the computer.

Pause and select **Save 8K** or **Save 4K**. Choose **Download** or **Share** where supported. The renderer recomputes a 16:9 landscape image without the interface. It works in horizontal strips to reduce peak memory. A phone can request the same 8K file even though its live view is smaller. On a portrait phone, rotate to landscape to preview the framing. Leave the tab open until the file is ready.

The scene combines 3D geometry, procedural detail and texture maps at their original resolutions. The output uses standard dynamic range. Planet playback can use WebGL 2 where available. The software renderer handles stills and provides a fallback for devices without WebGL 2. The display readout adds **GPU** when a frame uses accelerated planet shading.

## Why make Incursion?

The idea of an incursion in *Avengers: Doomsday* prompted a question. If we see three worlds collide, what would we see if we could pull the camera all the way back to their galaxies? Would the stars strike one another? What would happen to the oceans before contact, and what might still be orbiting billions of years later?

Try two views side by side. In [Ocean skim](https://belugawhale309.github.io/Incursion-3D/?view=planets), choose **Ocean skim** and watch the water rise before the first impact. In [Compare tides](https://belugawhale309.github.io/Incursion-3D/?view=compare), follow one outer star while a second spiral passes. Both scenes start with a difference in gravity across an object. Planets have surfaces that can meet. Stars in merging galaxies are usually so far apart that most pass by one another, even while entire streams of stars change course.

Incursion is an independent educational project. The film supplied the question. The app uses original scenes, published research and interactive models. No film footage, characters or soundtrack are included.

## Light around a black hole

[Open the disk](https://belugawhale309.github.io/Incursion-3D/?view=blackhole) · [Follow a disruption](https://belugawhale309.github.io/Incursion-3D/?view=jets) · [Watch the binary merge](https://belugawhale309.github.io/Incursion-3D/?view=binary) · [See the EHT image of M87*](https://www.eso.org/public/images/eso1907a/)

![Edge view rendered in Incursion. The far side of a glowing disk curves above and below the shadow.](docs/art/schwarzschild.webp)

Choose **Black holes → Accretion**. Turn **Lensing** off, then back on without moving the camera. The upper arch and lower band are images of the same orbiting gas. Drag vertically to look down on the disk. Open the scene title for **Edge view**, **Polar view**, a mass slider and **Binary merger**. For the whole encounter, go to **Infall** and choose **Flyby**. Use the speaker and optional Glass haptics before pressing Play.

### What is calculated?

The [ray solver](docs/nova.js) uses the Schwarzschild solution for a nonspinning hole. Gas orbits it. For a distant observer, each pixel selects an impact parameter b in units of GM/c². In the plane of the ray, u is the inverse radius. A fourth-order Runge–Kutta solver integrates the light path from infinity.

```text
d²u/dφ² = 3u² − u       u(0) = 0       u′(0) = 1/b
```

The renderer interpolates a table of paths and checks up to three crossings of a thin disk from 6 to 36 GM/c². It follows the first emitting crossing. The orbital pattern rotates faster at smaller radii, with angular speed proportional to r⁻³ᐟ². A frequency shift for circular orbits weights the approaching and receding sides differently. **Lensing** off keeps the same disk and compares a straight projection. See [Gralla, Holz & Wald on the appearance of lensed disks](https://arxiv.org/abs/1906.00873).

The simulated light is an illustration. Turbulence, glow near the critical curve, exposure and colors are designed for visibility. The calculation covers the disk only. It omits light travel delays, spin, mutual deflection in a binary, lensing of background stars and plasma transport. [James, von Tunzelmann, Franklin and Thorne](https://arxiv.org/abs/1502.03808) describe the more general rotating Kerr model behind *Interstellar*. The render above comes from this project.

### What did telescopes measure?

The [Event Horizon Telescope collaboration](https://arxiv.org/abs/1906.11243) measured a bright radio ring **42 ± 3 microarcseconds** across in M87*. Their reported mass of 6.5 billion Suns and distance of 16.8 million parsecs give **39.7 microarcseconds** for a nonspinning critical curve using 6√3 GM/(c² D). The bright ring depends on the emitting gas. The two sizes describe different features, and that mass estimate already uses the observations. The slider is a scale comparison, not an independent test of relativity.

The [binary scene](https://belugawhale309.github.io/Incursion-3D/?view=binary) opens shortly before coalescence. Press Play to follow two colored disks into one. Pale contours illustrate the stretching and squeezing of space. The fictional supermassive binary has a compressed timeline. The optional chirp uses [shifted GW150914 detector data](AUDIO.md) from a real [stellar-mass merger](https://ligo.org/detections/gw150914/). Choose **Stay paired** in Scene settings to suppress the merger and its cues.

## See a halo that gives off no light

[Open the dark matter halo](https://belugawhale309.github.io/Incursion-3D/?view=darkmatter) · [Look through the lens](https://belugawhale309.github.io/Incursion-3D/?view=lensing)

Slide between **Telescope** and **Dark matter** to compare what a camera would record with a map of the mass. In **Lensing arcs**, switch **Lensing** off and on to see the same background galaxies with and without the bending. Open **Halo** to change the mass from 10¹⁴ to 3 × 10¹⁵ Suns and the concentration from 3 to 12. The radius and Einstein ring update as you drag. Press Play to follow a group of galaxies through 5.4 billion years. Choose **Stream** to see the material that tides pull from it. Tap a subhalo for its mass, then **Next subhalo** to visit the 11 largest.

## What can we actually observe?

Open a scene title or **Evidence** to see its sources. **Telescope data** lets you work with published measurements. The following guide separates the evidence from the parts constructed for the screen.

| Explore | Research behind the scene | What the app adds |
| --- | --- | --- |
| [Planets](https://belugawhale309.github.io/Incursion-3D/?view=planets) | [Kegerreis et al. on giant impacts](https://arxiv.org/abs/2002.02977) and [surface oceans and atmospheric loss](https://arxiv.org/abs/2309.16399) | A three-body encounter with two impacts. Gravity and contact times are calculated. Waves, molten crust and the possible moon are illustrations. |
| [Galaxies](https://belugawhale309.github.io/Incursion-3D/?view=galaxies) | [Toomre & Toomre on tidal bridges and tails](https://www.giss.nasa.gov/pubs/abs/to03000u.html) | Two cores attract each other. Stars trace their changing gravitational fields. A matched control turns off the companion’s tidal pull on the stars. |
| [Aftermath](https://belugawhale309.github.io/Incursion-3D/?view=future) | [Intergalactic star-forming regions](https://arxiv.org/abs/astro-ph/0311465), [two nuclei in NGC 7727](https://www.eso.org/public/news/eso2117/) and [SN 1987A expansion](https://arxiv.org/abs/1809.02364) | Follow imagined supergiants, debris, a dark matter overlay and alternative futures for the central black holes. The real observations come from different systems. |
| [Jets and stars](https://belugawhale309.github.io/Incursion-3D/?view=jets) | [Swift observations of a candidate stellar disruption](https://arxiv.org/abs/1104.4787) and [Schutte & Reines on Henize 2-10](https://arxiv.org/abs/2201.08396) | A star is stretched into a stream. Some accreting black holes launch jets from outside the horizon. An outflow can compress gas or disperse it. The surrounding galaxy already exists. |
| [Universes](https://belugawhale309.github.io/Incursion-3D/?view=universes) | [Feeney et al. searched WMAP data](https://arxiv.org/abs/1012.1995) and found no reason to add bubble collisions to the standard model. | A thought experiment. The three bubbles, forces, luminous boundaries and aftermath are speculative. No collision between universes has been confirmed. |
| [Dark matter](https://belugawhale309.github.io/Incursion-3D/?view=darkmatter) | [Navarro, Frenk & White on halo profiles](https://arxiv.org/abs/astro-ph/9611107) and [Clowe et al. on the Bullet Cluster](https://arxiv.org/abs/astro-ph/0608407) | A cluster halo with 360 subhalos. The Einstein ring, the path of an infalling group and its stripped debris are calculated. Color stands for speed, since dark matter gives off no light. |

Five short clips come from measurements or scientific sonifications. For example, the chirp uses frequency-shifted detector data from [GW150914](https://arxiv.org/abs/1602.03837). Its placement on the timeline is illustrative. See [audio sources, editing and licenses](AUDIO.md). The rendered images, synthetic textures and designed vibrations are explained below.

## How to add feedback to an HTML game

Incursion checks for the Glass bridge at runtime. The [timeline](docs/pulse.js) maps forward crossings to 28 named effects, with [timing and intensity data](apple/Incursion/Cues.json). Each row gives onset and duration in milliseconds, intensity and sharpness. A zero duration means a transient. Playback speed adjusts the timing. The player cancels old cues on interruption and avoids replaying missed impacts after a long frame. The meter visualizes the designed pattern.

For a small experiment, save the following as an HTML file and import it into Glass. Enable JavaScript and impact haptics for that file. A button press requests one built-in effect, with a visible fallback.

```html
<button id="hit">Test collision</button>
<output id="state" aria-live="polite"></output>
<script>
const state = document.querySelector('#state');
const bridge = window.GlassStudio;
document.querySelector('#hit').onclick = async () => {
  state.textContent = 'Impact';
  if (!bridge?.impactHaptics) return;
  try {
    const route = await bridge.impactHaptics({op: 'support'});
    if (route === 'permission') {
      state.textContent = 'Enable impact haptics in Document Settings';
      return;
    }
    if (!['core', 'controller'].includes(route)) return;
    const result = await bridge.impactHaptics({
      op: 'play', key: 'ice', level: 0.8, tempo: 1
    });
    if (['core', 'controller', 'taps'].includes(result)) {
      state.textContent = 'Impact sent to ' + result;
    }
  } catch { state.textContent = 'Impact'; }
};
document.addEventListener('visibilitychange', async () => {
  if (document.hidden) {
    try { await bridge?.impactHaptics?.({op: 'cancel'}); } catch {}
  }
});
</script>
```

A game could use a short cue when a wheel hits a kerb, a sharper hit on landing, or a soft pulse when a shield recovers. Trigger once per event and give players an off switch. Glass accepts preset names, level 0.1–1 and tempo 0.625–2. Playback is limited to 24 starts in ten seconds with at least 55 ms between starts.

A future Rust game could compile its game logic to [WebAssembly](https://rustwasm.github.io/docs/wasm-bindgen/) and send a collision event to JavaScript. That JavaScript could call the same bridge. This is a proposed integration. Incursion runs in JavaScript, and Glass does not run a native Rust executable inside an HTML document.


## Run and explore

Serve the static folder from the project root with `python3 -m http.server 8080 --directory docs` and open [the app](http://localhost:8080/). A static host can serve the same folder at any path. For a self-contained portable file, run `node tools/offline.cjs ../Incursion-Glass-Cinema.html` with a fresh output path. Open the result directly in a browser. Some phone file viewers block scripts, so use the hosted version on those devices.

- **Planets** opens just before the first impact. Choose **Ocean skim** to see the wave crests. Scrub through both impact markers and select **Debris** to follow the ring. Use **Forces** to show the net pull at each center.
- **Universes** shows three fictional expanding regions, each carrying ten illustrative galaxies. The arrow directions use a softened-gravity analogy. Zoom and rotate to separate the groups in depth.
- **Black holes** follows the infall of a star and a rocky planet, the disk, a pair of jets and the birth of a cluster in nearby gas. The host galaxy was already present.
- **Dark matter** opens the halo of a galaxy cluster partway through its encounter with a smaller group. A scale bar tracks the zoom. No impact cue plays, because dark matter passes through itself in this model.
- On these views, click the scene title to open research notes and a comparison slider. Choose **Objects** for five destinations in each scene. Keyboard, zoom, fullscreen where supported, focus, time control, 0.25× to 4× playback and snapshot export share the same interface.
- The **speaker** enables sound. **Scene settings** has source credits and optional impact vibration. Browsers without a vibration API offer an edge light or a reduced-motion text cue. The five scientific recordings and sonifications are local. Sound and haptics start off on every load. The track for the universe scene is a Planck sonification. See [Audio credits and use terms](AUDIO.md).
- **Galaxies** opens the interacting spirals. The top **Aftermath** view starts at about 6.4 million years after the cores come together. Click a label, or choose **Objects** to find something off screen. Drag to rotate, scroll or pinch to zoom, and move the timeline to follow a selected object. The close-up’s **Evidence** button connects it to telescope observations and published studies.
- **Flyby tour** visits 20 scenes. The camera moves and rotates, with a pause at each selected age. Use the previous and next controls to skip between stops. Drag or zoom to pause, then resume when ready. Use **Play** to advance the clock continuously. Click **Approach** to begin with both spirals and their smaller companion.
- **Compare futures** shows an example with a regrown disk and one with a smoother stellar population. On a nuclear black hole, jump to the late stage and toggle between a coalesced hole and a long-lived pair. The layers menu controls both choices, the dark matter overlay, detail and image export.
- Choose **Aster** to follow a blue supergiant through an explosion to a neutron star, or **Ember** for a possible quiet collapse. **Homeward** and **Wayfarer** plot the distance of individual tracers. A moon, two planets and a belt of rocks accompany Wayfarer. Use **Orbit**, **Surface** and **Flythrough** for the earlier cinematic scene, with nine planets, three moons and impact effects.
- Open **Galaxies**, **Tides** and **Compare tides** to compare stars with and without the other galaxy’s differential gravity. The long arrows show attraction between nuclei. Short arrows show how the pull on the stars differs from the pull on their home nucleus. Both sides share the core trajectory, initial conditions, camera and time.
- Use arrows to rotate, + and − to zoom, Space for playback, H to hide controls, R to recenter, Escape to back out. The app respects reduced motion for camera transitions.

Each selected object has its own history buttons under the clock. For either tracked star, choose **View 3D path**. The bright ring marks the current position, a solid line shows past motion and dashes show the later orbit. Drag the distance graph to scrub the star’s history or switch back to a close-up. These paths use the same gravitational integration and interpolation as the rest of the scene.

Direct views use `?view=blackhole`, `?view=binary`, `?view=planets`, `?view=galaxies`, `?view=universes`, `?view=jets`, `?view=darkmatter`, `?view=lensing`, `?view=future`, `?view=observations`, `?view=homeward`, `?view=wayfarer`, `?view=nebula`, `?view=halo`, `?view=voyage`, `?view=holes`, `?view=supernova`, `?view=remnant`, `?view=tearing`, `?view=compare`, `?view=tides`, `?view=surface`, `?view=orbit` and `?view=impact`. These names work as URL fragments as well.

## How the comparisons work

- **Tides.** The leading tidal term varies with the inverse cube of distance at fixed radius and mass. The planet scene solves motion separately with kick-drift-kick integration, 0.01 model time steps, gravitational constant 1 and softening length 0.02. The three masses are 1, 0.39 and 0.27. Both contacts are detected using spherical reference radii. Each fully inelastic aggregate keeps the total mass and linear momentum. The visible stretching, wave crests, temperature, fragment distribution, moon and accelerated cooling are illustrations. No hydrodynamics or independent debris mass budget is calculated. See [NOAA tides](https://oceanservice.noaa.gov/education/tutorial_tides/tides03_gravity.html) and [Kegerreis et al.](https://arxiv.org/abs/2002.02977).
- **Jet travel.** Gas outside an event horizon can power an outflow. The Hubble example in [Henize 2-10](https://science.nasa.gov/missions/hubble/hubble-finds-a-black-hole-igniting-star-formation-in-a-dwarf-galaxy/) connects an outflow to a stellar nursery. Distance divided by the approximate flow speed gives a travel estimate. Magnetic launching, radiative transfer and gas collapse are visualizations. An outflow can also suppress star formation. An individual jet does not create a galaxy.
- **Domain overlap.** A signed gap comes from the two main illustrative centers and their growing radii. Gravity and damping are a cluster analogy. The hot interface and common web are fictional. There is no established universal collision model or known force law between distinct universes. See the [WMAP search](https://arxiv.org/abs/1012.1995) and the [Chandra cluster comparison](https://science.nasa.gov/missions/chandra/a-clash-of-clusters/).
- **Dark matter halo.** The smooth halo is a stretched Navarro-Frenk-White profile. Its radius encloses 200 times the critical density at redshift 0.4, using a Hubble constant of 67.4 km/s/Mpc and a matter fraction of 0.315. The Einstein ring solves the thin-lens equation for sources at redshift 2. At the default mass of 1.6 × 10¹⁵ Suns and concentration of 7 it is 35 arcseconds. A group with 6% of the halo’s mass follows a leapfrog orbit with Chandrasekhar friction and approximate tidal mass loss. Its stream uses 1,100 test particles in a spherical halo. The Stream view brightens them seven times. Other subhalos follow closed ellipses. Small lenses, galaxies and stars are simplified or generated, background galaxies are drawn larger than life, and hot gas is left out.

## Telescope data

The three interactive comparisons keep the observational clock separate from the illustrative galaxy timeline.

- [SN 1987A radio measurements](https://arxiv.org/abs/1809.02364) provide two torus expansion rates. The slider integrates 2,300 and 3,610 km/s with a nominal break on day 9,300. The graph plots change since day 7,000 using the central fits. It does not give absolute radius or individual observation dates. The speed uncertainties appear alongside the fitted values.
- [NGC 7727](https://www.eso.org/public/news/eso2117/) provides two mass estimates. The speeds are calculated using a circular point-mass orbit at a chosen radius, with gravity in parsecs, solar masses and km/s. They are illustrative calculations, separate from the stellar spectra used to determine the masses.
- [Molecular gas in 37 remnants](https://arxiv.org/abs/1407.6873) compares the full sample with the 30 robust carbon monoxide detections, of which 24 show signatures of rotation. The dots represent counts. They do not encode individual galaxy positions.
- [Intergalactic H II regions in SINGG](https://arxiv.org/abs/astro-ph/0311465) provide evidence for massive stars forming in tidal gas. The individual supergiants shown in this app are fictional.

## Model and limitations

This is a fictional scenario informed by observations of different real systems. It does not reconstruct a specific historical merger or predict the fate of the Milky Way. The demonstration uses a nonlinear clock, with much more screen time per million years near the start. The time from approach to merger is a relative phase. Myr means million years, Gyr means billion years.

- **Integrated motion.** In `docs/gravity.js` the main equal-mass cores feel opposite softened gravitational accelerations and approximate orbital drag. Each disk has a 65 × 65 grid of massless tracers. Of those, 3,209 start within its nominal radius. In the comparison, the fraction beyond 1.001 original radii measures displacement. It does not establish mass loss or escape. Nine outer stars per disk are tracked in both runs. Lyra, the smaller companion, follows a prescribed path and has no back-reaction on the pair.
- **Handover.** At the last pass each tracer retains its position and approximate velocity in the remnant frame. A fixed spherical Plummer potential with the combined mass of the pair then advances all three grids. Both light distributions use the same orbits. Homeward and Wayfarer track samples 949 and 2481 of the first grid. The distances use dimensionless model units.
- **Illustrated physics.** The enlarged black holes follow a separate schematic orbit. The example merger at 500 Myr and the alternative persistent binary illustrate uncertainty. The disks use separate Schwarzschild ray calculations. The simulated supernova and subsequent debris are deliberately stretched in time. Stellar lifetimes, changes in gas and dust, the dark matter contours, and disk growth are illustrative choices. The renderer adds a synthetic old stellar population and changes the light of the possible gas-rich disk. Gas dynamics, star formation, binary spacetime evolution and dark matter particle dynamics are outside this model.
- **Scale.** Stellar objects and their separations are magnified. Wayfarer’s local family follows representative circular paths at compressed relative angular speeds. The local system is attached to the simulated star. Planetary dynamics are not integrated across billions of revolutions. The earlier planetary impact is cinematic. Direct stellar impacts are rare even when galaxies overlap.

## Research and credits

The in-app field notes in `docs/journal.js` include 17 reference entries and three interactive data comparisons. Key readings include [Toomre & Toomre on tidal tails](https://www.giss.nasa.gov/pubs/abs/to03000u.html), [Hubble’s survey of young clusters](https://science.nasa.gov/missions/hubble/nasas-hubble-traces-string-of-pearls-star-clusters-in-galaxy-collisions/), [the return of tidal material in NGC 7252](https://arxiv.org/abs/astro-ph/9503030), [ALMA observations of merger remnants](https://www.eso.org/public/news/eso1429/), [ESO observations of the two nuclei of NGC 7727](https://www.eso.org/public/news/eso2117/) and [Webb observations of SN 1987A](https://science.nasa.gov/missions/webb/webb-finds-evidence-for-neutron-star-at-heart-of-young-supernova-remnant/).

The two spiral light maps, ocean texture and mountains use generated imagery created for this experience. Other planet and sky materials use procedural fields from `tools/materials.cpp`. The opening images use the app renderer. No film assets, third-party photos, music, or remote model files are embedded.

## Verification

Use a current Node.js release and run `node tools/check.cjs` from the repository root. It checks both gravitational pulls, the control run, deterministic rewind, the continuity of all tracers, both late galaxy and nuclear outcomes, the local system, the distance histories, and target projections across phone and desktop aspect ratios.


Run `node tools/lensing-check.cjs` to compare the ray table with fine-step midpoint integration, check the M87* angular scale and verify that only the merging pair triggers the chirp.

Run `node tools/scales-check.cjs` for the planet, universe, black hole and dark matter scenes. It checks the halo’s mass profile, lens equation and infalling orbit, momentum through both mergers, deterministic seeking, all object destinations, camera projections, source entries, audio assets and both branches of the feedback control. The hardware behavior of vibration varies. The test uses simulated browser interfaces. For development guidance see [SKILL.md](SKILL.md).

Run `node tools/cinema-check.cjs` to verify the extended score, preview sequence, interrupted frames and speed changes. If the updated Glass source is beside this folder, `node tools/cinema-check.cjs ../GlassHTMLStudio` also checks its injected JavaScript and Swift score against the web data.

Run `node tools/haptic-check.cjs` to check the tactile patterns, timing and fallback behavior. After changing the web app or the patterns, regenerate the Glass document and downloadable HTML with `python3 tools/apple-package.py` from the project root. The command requires Node.js and Python 3.

Run `node tools/display-check.cjs` for pixel targets, phone and TV limits, adaptive playback, remote navigation, cancellation and the 4K and 8K PNG encoders. These automated checks use synthetic input. Check visual quality, sustained frame rate and remote key handling on the intended hardware before a public release.

Run `node tools/glass-check.cjs` to verify the offline file, matching media, script integrity and download. The hosted copy uses a plain text transport file so the host can serve source bytes unchanged. The download produces an HTML file. Rebuild the transport and its matching checksum together with `python3 tools/apple-package.py`. Editing the script inside the compiled HTML invalidates the script hash. Make changes in the source files and rebuild.

The static site does not load any third-party scripts. Research links open external pages only on request. Preserve source credits and the separate rights notices for the audio when redistributing.

## Publishing and reuse

The public site serves the contents of `docs/` from the root of `gh-pages`. To preview locally, serve `docs/` as described above. Rebuild the portable document before deploying changes. The source in this repository uses [GPL v3](LICENSE). Keep [the source credits and separate media terms](AUDIO.md) with redistributed audio. Glass HTML Studio is a separate application. Its private source and signing files are outside this repository.
