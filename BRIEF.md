# The Typewriter of Trieste

Build a third-person 3D comic adventure that runs in a desktop browser from a
static URL. It should take 20-30 minutes to play, with a beginning, a middle
and an end.

Ask no questions. Make decisions and record the important ones in DECISIONS.md.

## Setting

Trieste, February 1912, during the bora, the city's ferocious wind. The style
is exaggerated cartoon, but unmistakably late Habsburg. Choose a specific
visual language and defend it in ART.md. Generic low-poly is a failure.

## Story

You are a young refugee from Ottoman Macedonia. James Joyce, brilliant and
broke, has pawned his typewriter again. Recover it and bring it to him at the
Caffè San Marco.

The cast is Joyce, Italo Svevo, Isabel Burton, a pawnbroker, a policeman, a
docker, and two characters of your own. Each must be recognisable in
silhouette and move in their own way.

It must be funny.

## Systems

These must affect one another.

1. **Wind.** It pushes people, papers, hats and the typewriter, which is a
   heavy physical object you carry through the streets.
2. **Language.** You speak Slavic languages, some Italian and no German.
   Understanding is partial and improves through play. Misunderstandings have
   consequences.
3. **Gossip.** Characters have routines, and tell each other what you did, with
   distortions. At least one lie must come back to you.
4. **Style.** Once, without a loading screen, the game changes genre and visual
   style because the story demands it.

There is no combat. There are at least two solutions to the main problem, and
two endings.

## Rules

- Use any engine. Open-source code libraries and open-licensed fonts are fine.
- Make all models, textures, animation, music and sound yourself, in code or
  with Blender from the command line. Do not use asset packs or AI services
  that generate images, 3D models or audio.
- Research your own period references. Save the images you used in
  /references, with a SOURCES.md giving each one's link, date, licence and what
  you took from it. References are for study only: do not put them in the game.
- Include save and load, subtitles and remappable keys.

## Size and performance

- /dist may be up to 300 MB, and no single file may exceed 95 MB.
- The player must be in control within 20 seconds of opening the link on a
  50 Mbps connection. Load the rest in the background or between areas.
- Spend the space where it shows: characters, animation, textures, music,
  voices.
- Run at 60 fps at 1080p on an RTX 2080 Super (laptop). Measure frame rate only
  in a browser using the real graphics card, and report the WebGL or WebGPU
  renderer name with every figure. Results from SwiftShader do not count;
  Playwright's default headless browser uses it.

## Tools on this machine

- Blender 5.2: `C:\Program Files\Blender Foundation\Blender 5.2\blender.exe`
- Godot 4.7.2, with web export templates:
  `C:\Program Files\Godot\Godot_v4.7.2-stable_win64_console.exe`
- On the path: node, npm, python, git, ffmpeg, playwright 1.66.1 (Chromium
  installed), gltf-transform 4.5.1

## Deployment

- Work only in this folder. The remote is already set up; push to `main`.
- Vercel serves the committed contents of /dist as a static site on every push.
  It does not build anything, so build locally and commit /dist.
- Commit /dist only at real milestones, to keep the repository under 2 GB. Do
  not use Git LFS.
- Keep the supplied vercel.json, adding headers only if your engine needs them.
- Use the existing Git identity; do not change the commit author.
- The page now in /dist is a placeholder. Replace it.

## Done means

- You have played the game through in a real browser, looked at your own
  screenshots and fixed what was ugly.
- An automated playthrough reaches both endings.
- KNOWN_ISSUES.md lists honestly what is weak.
- /dist runs correctly from a plain local web server, and is pushed.
- The final commit is tagged `round-1`, and the tag is pushed.
