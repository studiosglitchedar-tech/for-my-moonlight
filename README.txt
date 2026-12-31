FOR MY MOONLIGHT — GitHub Pages source

Files:
- index.html: page structure
- style.css: layout, colors, animations and responsive styling
- script.js: step navigation, live India clock and countdowns

Countdown behavior:
- Opening screen countdown ends at 11:55 PM IST on 31 December 2026.
- Final screen countdown ends at 12:00 AM IST on 1 January 2027.
- At midnight, the countdown is replaced by the New Year greeting.
- The date and time at the top update every second using Asia/Kolkata, regardless of the visitor's device timezone.

Publish with GitHub Pages:
1. Create or open a GitHub repository.
2. Upload index.html, style.css, script.js and this README to the repository root.
3. Open repository Settings → Pages.
4. Under Build and deployment, choose Deploy from a branch.
5. Select the main branch and /(root), then Save.
6. Wait for GitHub Pages to publish and open the provided Pages URL.

Note:
The countdown targets are set for the 2026–2027 New Year. To reuse the site in another year, update beginTarget and newYearTarget in script.js and the year text in index.html.


BACKGROUND MUSIC
- Original 32-second ambient piano and soft pad loop: music/moonlight-ambient.wav
- Music begins when the visitor presses "Let's begin".
- The floating Music on/off control can pause or resume it.
- The soundtrack loops continuously and fades in/out gently.
- The audio is generated for this project; no external streaming service is required.


PAGE 5 — SONG EXPERIENCE
- Page 5 follows the New Year wish via the button “Let this song say the rest”.
- “Dekho Na” starts at 0:00 and is stopped at 1:30.
- Lyrics are displayed from 0:24 to 1:20. Cue times are approximate and should be fine-tuned against the exact audio.
- The song fades from 1:25 to 1:30. There is no replay-song control on Page 5.
- The ambient website track is paused and its control is hidden on Page 5.
- To enable the post-song instrumental continuation, place the separated accompaniment stem at music/dekho-na-instrumental.mp3. The site will fade it in at 1:30 and loop it quietly.


PREVIEW BUILD: Both countdowns are bypassed for inspection. The production countdowns are not changed in the original project.
