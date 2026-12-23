# Round one

* Serve ES modules directly from dist. Three.js r160 is vendored locally under MIT. There is no bundler or external asset request. The rest of the visuals, movement, dialogue and Web Audio score are generated locally by the game.
* A fictional February 1912. The café follows the brief’s chronology. Joyce owns the disputed machine. He, Svevo and Burton feature through text and references only. No user-supplied animation sources were available for the public figures. Nico, Berto and Lady Finch are original staged roles. Mila, a young refugee, gets the last editorial decision.
* One compact, fictional district with a fixed north-up camera and map. A white dot marks Mila and amber marks the current objective. Walking into a sheet collects it. Hold brace through gusts. Talk also lifts a dropped machine.
* Branch at the pawnshop into paid deliveries or a disputed property investigation. Either route can reach either ending. Gossip travels on a timer. Language errors cost journeys instead of ending the game.
* The journal holds a manual slot separate from the rolling autosave. Both are local to the browser and origin. Escape always opens the journal. Remapping supports single keys. Dialogue is always printed, optional captions cover street events.
* Serve dist over HTTP, e.g. python -m http.server 8147 --directory dist. Run node test.cjs with Playwright resolvable via NODE_PATH for the accelerated regression test. The test server injects driver.js in memory only. It walks the collision grid through the same movement update, presses interaction keys, clicks dialogue choices and types the deposition. The fast test skips intermediate draws.
Run node rendered.cjs to draw every simulation step on Windows Chromium with hardware acceleration, or node perf.cjs to sample the opening scene. Run one test at a time.

## Round two — presentation and continuity

* Keep the first release at round-1. Publish the new build as round-2. Existing browser saves remain readable. A new game is the way to see all the new correspondence.
* Make Joyce the author of the request and the one who pawned the machine. Add original fictional correspondence to the notebook and use a copy of Isabel Burton’s writing as a hiding place for the lending card. The real portraits are archived for study only. No public figure is animated.
* Period context for the fictional scenes includes [Museo Sveviano on Svevo and Joyce](https://www.museosveviano.it/hp-svevo-virtual-tour/in-citta/punto-3/svevo-e-joyce/) and [Isabel Burton, The Life of Captain Sir Richard F. Burton, volume II](https://www.gutenberg.org/files/54846/old/54846-h/54846-h.htm). The text players read in the envelopes is invented for this game.
* Switch the camera to the person speaking. Numeric keys 1–3 select replies, and the buttons still accept mouse clicks. Keep north up when following Mila. Replace the old slicing plane with whole-building visibility and render the harbour on the west side of the map. The streetcar is ambient scenery that fades near the player.
* Keep the original lightweight deployment. The new shop windows, placards, paper and particles use canvas, geometry and CSS. Shadows on architecture are cached. The sound is synthesized at runtime, with filtered noise for the wind and mechanical effects. The static site requires no third-party requests.
* perf.cjs now measures three scenes using hardware WebGL2 and includes a local 50 Mbps keyboard response check. The three samples are independent of the accelerated playthrough and include no test driver code.

## Round three — 20 October 1904

The new date supersedes the February 1912 premise. The [Joyce Museum in Trieste](https://museojoycetrieste.it/en/joyce-museum-eng/) places Joyce’s arrival on 20 October 1904. The game deliberately compresses his association with Svevo into that day. [San Marco](https://www.caffesanmarco.com/) dates its founding to 1914. Mila can ask Joyce why the café has opened ten years early. [Isabel Burton died in 1896](https://www.stmarymags.org.uk/tomb-of-sir-richard-burton), so she speaks from the margin of her book and has a grievance about her subscription.

Joyce, Svevo and Burton replace Nico, Berto and Lady Finch. Each conversation is a still illustrated dialogue page with choices. All lines and marginalia are original fiction. None is a historical quotation. The other street roles are animated as before. Use the journal’s New game command to see the opening exchange, or continue an earlier save.

The portrait check in portraits.cjs opens all three conversations with keyboard input, exercises the optional replies and captures screenshots. The two-route driver also tests the optional replies on its second run.

## Round four — three animated characters

Five photographs supplied in references made it possible to adapt the three historical figures into 3D performers. They replace the stationary encounter tables. The source files stay local and the game contains only original geometry and animation code. The previous illustration for each character is retained inside the dialogue card.

Each character follows a curved path with pauses. Travel distance sets the stride phase, and the character slows to face Mila when she approaches. The dialogue camera shows the moving character while conversation pauses travel. Existing objectives, controls, saves and both endings are preserved.

Run node portraits.cjs with Playwright available to sample world positions, check the dialogue portraits and optional questions, and capture the street views and conversations. Both paths also ran through to the endings in rendered.cjs.
