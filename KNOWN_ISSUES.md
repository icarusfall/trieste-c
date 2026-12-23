# Round three limitations

* Play length remains unverified. A direct route with little exploration may take considerably less than 20 minutes. The additional papers can be reread in Mila’s journal. To see new material from a chapter you already passed, choose New game in the journal or Play again after an ending. Save first to keep the old checkpoint.
* Joyce, Svevo and Burton have original still portraits and speak directly to Mila. The street locations use a café table, ledgers and an open book to mark these encounters. The dialogue and the encounters in 1904 are fictional. The letters, lending society and compressed geography are inventions. The research folder contains the historical portraits and a period view of the actual Canal Grande.
* The weather, machine physics and local routines are stylised. Hats lift and settle on their wearers. Holding brace throughout is an effective shortcut. Language errors trigger scripted detours. The story tracks a chain of gossip with two variants.
* The north-up camera hides foreground buildings as whole units. A building may pop out of sight at the end of a street. Narrow passages, café furniture and characters can still overlap. The tram is scenery and fades as it nears Mila. Water uses painted bands of light rather than ray-traced reflections.
* Speech cues are synthesized sounds. All dialogue is printed and street captions can be toggled separately. The typing sequence expects English keyboard input. The waltz repeats.
* Browser playthroughs use accelerated simulation time, keyboard handlers and dialogue buttons. The rendered run draws the steps on hardware. Neither substitutes for a timed human playthrough. Hardware performance tests use the unmodified game with the normal clock on a local server.

## Local browser checks from round two, before the portrait update

Chromium at 1920 × 1080, six seconds per scene, with the normal game loop. Each row reports the renderer returned by WebGL2.

| Scene | Average fps | Renderer |
| --- | ---: | --- |
| Morning café | 139.9 | ANGLE (NVIDIA, NVIDIA GeForce RTX 2080 Super with Max-Q Design (0x00001ED3) Direct3D11 vs_5_0 ps_5_0, D3D11) |
| Quay | 140.7 | ANGLE (NVIDIA, NVIDIA GeForce RTX 2080 Super with Max-Q Design (0x00001ED3) Direct3D11 vs_5_0 ps_5_0, D3D11) |
| Evening tramway | 143.5 | ANGLE (NVIDIA, NVIDIA GeForce RTX 2080 Super with Max-Q Design (0x00001ED3) Direct3D11 vs_5_0 ps_5_0, D3D11) |

Local cold navigation through the first HUD and keyboard response took 4.40 seconds with 50 Mbps and 40 ms latency emulation. This is a sample, not a worst-case guarantee.
