# Wedding invitation setup and technical guide

[Back to the invitation gallery](README.md) · [Setup](#make-your-own-invitation) · [Photos](#replacing-the-photographs) · [Calendars](#calendars-and-phone-contact) · [Social preview](#social-link-preview) · [Publishing](#publishing) · [Checks](#local-validation)

Use the wizard for a new invitation. For changes after sharing, work in the generated folder. The checks and sample preview commands below run from the original template.

A static invitation in English, Hindi and Haryanvi with fictional names, dates, venues and contact details. The sample links use example.org.

## Make your own invitation

Use Git 2.30 or newer to clone this SHA-256 repository, or [download the ZIP](https://github.com/spdhiraj99/WeddingSiteTemplate/archive/refs/heads/main.zip) and extract it. Git detects SHA-256 automatically.

The setup wizard requires Python 3.9 or newer. Run it from the template folder.

```sh
python3 scripts/personalize.py
```

Press Enter to accept a suggestion. The wizard asks for a new output folder, names and Devanagari spellings, city, state, venues, wedding and RSVP dates, map and form links, website URL and two international phone numbers. Use only details you want guests to see. Every answer goes into the generated files.

The default destination is `../my-invitation`. The wizard creates a fresh site outside the public checkout and refuses existing folders. To preview the default output, run:

```sh
python3 -m http.server 8081 --bind 127.0.0.1 --directory ../my-invitation
```

Open http://127.0.0.1:8081/. The ten events keep their example times in India Standard Time across the wedding day and the two preceding days. Review travel routes, the procession meeting point, the update, the RSVP form and any example.org links. Replace sample photos and check long names on mobile. The generated site uses the front portrait for link previews. To use the designed card, render the updated `scripts/social-preview.html` as described below and change the three image URLs and image descriptions in the generated `index.html`.

For later revisions, edit the generated site and run its calendar builder. Each fresh wizard run allocates new event UIDs. Keep the original generated folder for an invitation already shared with guests.

## License and audio

The original template code is available under the [MIT License](LICENSE). Keep the license notice when distributing a copy. Third-party assets retain their own licenses.

Both games synthesize their effects locally using Web Audio. To add your own recordings or licensed clips, follow the [optional audio guide](game/assets/voices/README.md). Phaser includes its [MIT notice](game/vendor/PHASER-LICENSE.md). The [font credits](assets/CREDITS.md) link to the included SIL Open Font Licenses.

## Preview locally

From the template directory, run:

```sh
python3 -m http.server 8080 --bind 127.0.0.1
```

Open http://127.0.0.1:8080. Stop the server with Ctrl+C. No package installation or build step is required.

## Editing and launch checklist

- `index.html`: invitation, events, ceremony explanations, travel information, announcements, and FAQs.
- `styles.css`: paper-and-ink visual design, photo compositions, responsive/print styling, and custom CSS animations.
- `script.js`: language selection, photo shuffle, petal burst, and the silent dhol interaction.
- `assets/illustrations.svg`: original reusable ceremony illustrations.
- `assets/wedding-accents.svg`: original navigation illustrations and mango-leaf/marigold toran.
- `checks/layout.js`: visual geometry, hover/focus, popup scrolling and reduced-motion regression checks.
- `assets/CREDITS.md`: photograph sources and illustration credits.
- `checks/browser.js`: repeatable Playwright browser regression checks.
- `PLAN.md`: customization checklist.

Keep English, Hindi and Haryanvi content in sync. Have family review Hindi name spellings and descriptions of their customs.

In your generated site, check for remaining example.org URLs in the page and calendars. Set both RSVP links to your form, update both phone links and their visible labels, and review travel instructions in all three languages.

## Publishing

Upload the contents of your generated invitation folder to a static host with `index.html` at the site root; no server application or secrets are required. Hosting and a Google Form are not provisioned by this build. Verify the live URL, language switching, links, mobile layout, and RSVP destination after publishing. Retain the previous release files for rollback.

## Replacing the photographs

The sample photos are AI-generated. In your invitation folder, replace these files with WebP images you have permission to share.

| Image | Used for |
| --- | --- |
| `assets/engagement-couple-front.webp` | Opening portrait and default link preview |
| `assets/engagement-couple-back.webp` | Second portrait revealed on tap |
| `assets/engagement-rings.webp` | Detail photo above the schedule |

Update dimensions and translated descriptions in `index.html`. Adjust the framing in `styles.css` and check both portraits on a phone. If you use a custom [social card](#social-link-preview), render it again after changing the front portrait.

## Interactions

- Tap/click the portrait to switch photos; the transparent frame control also supports Enter/Space and a translated accessible label, without a visible badge. There is no separate photo-switch text row.
- Tap the marigold for a short petal burst. Petals are removed after the animation.
- Tap the dhol illustration for a short silent dance.
- The thread draws once on arrival. The route sketch links to both venues.
- Reduced-motion preferences disable movement. Content stays visible without JavaScript, with all three languages available.

## Local validation

From the template directory, run the wizard, calendar and game checks with fictional data.

```sh
python3 checks/check_personalize.py
python3 checks/check_calendars.py
node --test checks/*.test.mjs
```

Run `node --check script.js` and `node --check checks/browser.js` for syntax. `checks/browser.js` is an async function accepting an existing Playwright `page`; the connected Playwright browser tool can execute it via `browser_run_code_unsafe` with `filename: "checks/browser.js"`. Start the local server on port 8080 first. No Playwright package is added to the website.

## Calendars and phone contact

The sample uses ten timed ceremonies and a separate all-day reminder. Choose unique UIDs for a new invitation before sharing downloads.

When details change, update both the event card and its calendar file, then run `python3 scripts/build_calendar_options.py` to regenerate the Google links and `calendar/all-events.ics`. The master contains all ten current timed events with their original UIDs and venue map URLs; it excludes cancelled samples and the redundant all-day reminder. Google links prefill title, location, start, timezone and details. For events with no confirmed end, start and end are identical and the description explains that only the start is known. Calendar apps may show their own duration defaults; guests should check before saving. Google opens its app or web interface according to device settings; no app launch or successful save is assumed. Apple/other apps use the ICS fallback. Bulk ICS import is best on a computer.

When editing a calendar, keep its UID stable, increase SEQUENCE, and update DTSTAMP. Add an end time only once known. Calendar downloads are snapshots, not subscriptions; they do not update automatically. Calendar apps differ in how they handle importing revised files, so guests may need to replace the old sample.

Guest attendance and accommodation requests go through the RSVP form. The invitation no longer stores personal attendance plans or calendar-click markers. Calendar links and downloads work without tracking those actions.

Ceremony explanations progressively enhance to a native dialog containing the illustration, description, supplied time or pending status, logistics, optional outfit guidance, and a calendar link only when timing is known. Escape/Close restore focus to the original trigger. Without JavaScript the original native details remain usable. Mouse-follow photo depth runs only for a mouse with reduced motion disabled; there is no scroll interception.

## Joota Chori

Open `/game/` for a three-level wedding platformer: The Courtyard, Through the Mehfil, and The Great Escape. Start at level one and Continue after each win. Upgrades, remaining lives and collected neg carry forward; the final level ends the run with a celebration. The three stage timers are 75, 60 and 48 seconds. New runs begin with three hearts. Left, Right and Jump sit below the arena; a flower pickup reveals Shoot. Keyboard: Left/Right or A/D, Space, F and Esc/P. Game resources load only after visiting the separate game page.

Power-up blocks vary between authored, reachable locations on new runs. Teal question-mark boxes stand out from the scenery. Hit one from below: small form releases a laddoo, grown form releases flowers. Catch the gift before it rolls away, falls into a gap, or expires (two active seconds for laddoos, seven for flowers). A flower already in flight still cannot skip small form straight to shooting. Later stages do not automatically place a growth pickup at the entrance. Flowers travel forward and downward and ricochet three times before the next solid impact removes them. Solid platforms block the player from below; connected upper routes have their own guards and neg. Teal lookouts pause to warn, charge along their safe patrol lane, then recover. Purple-clad level-three guards require on-screen line of sight and visibly wind up before firing; their distinct purple projectiles collide with scenery. Damage removes an upgrade first; a fatal hit or fall costs a heart and reconstructs the entire stage at its entrance. Enemies, blocks, pickups, projectiles and the timer reset, with the same stage layout; stage-earned neg rolls back and the player restarts small. Losing all hearts or running out of time ends the run. The groom pursues the playable bridesmaid along her recorded route, including jumps; standing still lets him catch up. Catching her costs a heart and resets the stage. A box hit briefly gives her time to collect its gift. Pursuit and enemy projectiles reset with the stage.

Holding Jump repeats on grounded landings; pre-landing taps are buffered, but airborne represses and walking off edges cannot launch another jump. Touch controls support simultaneous movement/jump/fire, sliding between directions, independent release/cancel, and newest-direction priority. Browser toolbar resizing retains held input; rotation pauses safely. Startup uses a small fading chevron without repeated instructional overlays; temporary guard protection uses three gold markers above the character.

Arcade physics and gameplay clocks advance together at a bounded 60 Hz simulation step. Stage resets and menu returns reuse the renderer/textures. Rendering has a 1.2-million-pixel budget; graphics-context loss pauses and can recover. Landing/air poses use a separate visual sprite so squash/stretch never changes collision bounds. Decorative feedback is brief and bounded. Walking frames remain active with reduced motion; footstep dust becomes stationary fading marks in that mode. Both character sheets have defined embroidered slippers.

Source: `game/chori.js`, `game/chori.css`, `game/chori-scenery.js`, `game/chori-audio.mjs`, `game/chori-pursuit.mjs`, `game/chori-ai.mjs`, `game/levels.mjs`, and original SVG assets. Twenty-four articulated walk frames are paced by distance travelled. Camera and held-shoe positions update after physics commits the sprite position; high-density rendering uses fractional movement without pixel snapping or fading the player.

Sound preference is retained. A short synthesized effect plays for each projectile. Restart, pause, mute and exit cancel scheduled platformer effects.

Validation: `node --test checks/chori-rules.test.mjs checks/chori-audio.test.mjs checks/chori-pursuit.test.mjs`; browser scripts `checks/chori-campaign.js`, `checks/chori-browser.js`, `checks/chori-courses.js`, `checks/chori-revision.js`, `checks/chori-audio.js` and `checks/chori-render.js`, `checks/chori-new-features.js` and `checks/chori-upper-route.js`. Targeted browser checks establish local Chromium behaviour, not physical-phone motion quality. The ground-route bot in `checks/chori-courses.js` completed all three levels with ordinary keyboard movement/jumps and active enemies/pursuit, without granted upgrades or forced wins. A separate level-three run completed from small form with all three hearts. These runs establish a viable route, not universal difficulty balance or physical-phone performance.

Additional regression checks: `checks/chori-jump-safety.js` (air jumps, sliding, resize, six-times CPU throttling), `checks/chori-ai-browser.js` (telegraphs, line of sight, gate), `checks/chori-lifecycle.js` (menu reuse and graphics-context recovery), `checks/chori-tablet.js` (restarts/layout/resource bounds) and `checks/chori-visual-polish.js` (small-screen Play visibility).

## Joota Chhupai

Open `/game/chase.html` for the separate frontend-only wedding game. Guests can reach it from the Original courtyard chase link in the Joota Chori menu. Game resources load when a guest visits the game pages. No build step or backend is needed. Phaser 3.90.0 is pinned locally with its MIT license in `game/vendor/PHASER-LICENSE.md`.

Choose a faction and play a 60-second round. Bride players steal the moving groom’s shoes either by dashing into him or by stunning him and making contact, then evade guards. Groom players defend Arjun. Dashing into the bridesmaid carrying the shoes, or catching her in a Trap, returns the shoes directly to Arjun and credits one recovery. Hitting a non-carrier does not recover another character’s shoes; cores remain on the board. The team holding the shoes at the buzzer wins; loose shoes mean a draw. Arjun is helpless: he can walk/flee and receive shoes from his teammates, but cannot attack, dash, tag, reset bridesmaids, or reclaim their shoes on contact.

### Controls and opponents

The player automatically keeps moving in the last chosen direction, including after releasing the joystick or keys. Turns and reversals are buffered until an open tile centre; no sideways shift or reversal is allowed mid-tile, and Dash keeps the current heading. Walls block forward movement until you steer onto an open path. Stuns, ability wind-up and Pause still stop movement. Phones support portrait and landscape. Portrait rounds transpose the maze and all spawn/patrol locations into a tall courtyard. Portrait touch controls occupy a dedicated strip below the arena: a left joystick and exactly two right-side buttons. Landscape keeps them beside the arena:

- Bride: Dash + Stun (nearby area stun).
- Groom: Dash + Trap (a stationary marigold snare that stuns).
- Keyboard: arrows/WASD to steer, Space to dash, E for the faction ability, P/Escape to pause.

Switching tabs and losing focus pause the round. Rotation preserves the current round and its maze; new rounds use the current orientation. The joystick steers immediately from its fixed centre on touch-down, with a four-pixel dead zone and buffered corridor turns. Fullscreen is optional. The other faction's ability is hidden and cannot be invoked through its handler.

Easy has two permanent cores, Normal three, and Hard five. Every core spawns one ghost every five active seconds, including while stunned. Core bridesmaids primarily pursue Arjun/the shoes; core groomsmen guard him and pursue stolen shoes. Cores cannot be removed or reset by contact or dashing. Repeated Stun/Trap hits can extend their stun, without recovery immunity. Player and groom recovery protection still prevents unavoidable contact stunlocks.

Ghosts chase only the player and cannot take shoes or attack Arjun. They have a 0.45-second harmless spawn window. Dash through them to clear them; ordinary contact briefly stuns the player and drops any carried shoes. Bride Stun deletes every opposing ghost in range and line of sight; groom Trap deletes the ghost it catches. Permanent cores are only stunned, never removed. After an AI hit or stun on the player, nearby opponents spread toward separate reachable destinations for 2.5 seconds, then resume pursuit. They continue moving during player recovery rather than camping on the same tile. Ghosts fade after 14 seconds, bounding an uncleared wave at 6 / 9 / 15 live ghosts. Spawning, expiry and ability cooldowns all pause with the round. Ghost artwork, bodies and wall colliders are removed when cleared or expired.

Player running speed is 120 logical pixels/second; core speeds are 108 / 123 / 132. Arjun walks at 96 / 108 / 116. AI replans every 0.65 / 0.4 / 0.25 seconds. Cores can dash in clear corridors: a gold ring warns for 0.35 seconds before a 0.23-second burst, with 8 / 5.5 / 4 second cooldowns. Player dash is 240 pixels/second for 0.45 seconds (about 108 pixels in an open corridor) with three starting charges. Each spent charge refills independently after four active seconds; quick consecutive presses add the full 0.45-second burst each instead of wasting the overlap. The button shows remaining charges and the next refill. Trap still has one use with its six-second cooldown. Ghosts do not dash.

Bride Stun has a 4.5-second cooldown. Groom Trap arms after 0.5 seconds, lasts eight seconds, stuns one opponent for 1.5 seconds, ignores teammates, and has a six-second cooldown. Best scores are separate per difficulty under `wedding-joota-v3-<difficulty>`. Earlier score keys remain untouched but are not used under these new rules. Nothing is submitted to the hosts.

### Artwork and sound

Original SVGs in `game/assets/` depict coral lehenga bridesmaids, indigo kurta guards, an ivory sherwani groom, embroidered jootas, marigold planters, and a little safa-wearing ghost. Walking sources remain four 64×64 frames in a 256×64 strip. These are stylized characters, not portraits. Rendering uses a 1680×1040 landscape canvas or 1040×1680 portrait canvas for the 840×520 logical courtyard (transposed to 520×840 in portrait), three-times-resolution SVG rasterization, and higher-resolution text.

`game/audio.mjs` synthesizes dhol-inspired beats, ghungroo-inspired jingles, swishes, pickup chimes, and short result melodies. Sound defaults to on for a first visit. The browser remembers the guest’s explicit on/off choice under `wedding-joota-sound-v1`. Audio starts only after a play tap or an explicit sound-on tap; a saved mute prevents audio initialization. If storage is unavailable, the choice lasts for the current visit. Mute, pause and returning to the menu suspend audio.

### Validation

Run `node --test checks/game-rules.test.mjs` for navigation, line of sight, scoring, stun rules, difficulty counts and dash eligibility. Browser checks use the existing connected Playwright runner with the local server on port 8080:

- `checks/game-browser.js`: invitation isolation, both factions, keyboard and simultaneous touch input, wall collision, rotation/pause, theft/recovery, victory, scores, sound toggle, Hindi and restart cleanup.
- `checks/game-balance.js`: all presets, high-resolution rendering, trap arming/cooldown/friendly safety/expiry, AI dash warning/acceleration, separate scores and small-phone control bounds.
- `checks/game-combat.js`: bride dash theft without a prior stun, multi-ghost Stun clearing, Trap clearing, core preservation, actual movement away from a stunned player and resumed pursuit.
- `checks/game-recovery-sound.js`: default-on gesture startup, saved on/off preferences across reload, muted network behavior, and direct-to-groom recovery from dash/trap carrier hits without removing cores or recovering from non-carriers.
- `checks/game-charges.js`: three initial charges, rapid triple dash, exhausted-charge rejection, independent staggered refills, reuse, paused recharge, single Trap and replay reset.
- `checks/game-steering.js`: no mid-tile turns/reversals, recovery from overshot centres and blocked walls, dash heading, buffered released input, and player and result voice event routing.
- `checks/game-waves.js`: both factions at all levels, correct two-button abilities, helpless groom, permanent cores, per-core five-second waves, player targeting, dynamic ghost/dash overlap, ghost damage/grace/expiry, paused spawning, synthesized effects, mute and pause cancellation.

Wave cadence and the extended dash distance are covered by browser regression checks. Phone-sized gameplay has been visually inspected. Physical iOS/Android playtesting, speaker listening and real-device performance checks remain to be done. The site has not been deployed.

Engine source: https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js
SHA-256: `e92ddef111ba42e92d316979c732311757093688ea1810591cb7aa2858eba7a7`.

## Invitation layout polish

Event cards use consistent full-width desktop rows with a dedicated logistics/action column; colour classes only set colours. On phones, artwork forms a compact header and all event content uses the available card width. The old stagger and cream-card span rules are removed, preventing gaps when events change. Navigation uses a soft highlight and an original marigold SVG on hover/keyboard focus; there are no wavy text underlines. An original toran marks the celebrations section. Popup scrolling keeps Close reachable and contains overscroll; mobile anchor scrolling accounts for the bottom navigation.

`checks/layout.js` checks eight widths (320, 390, 540, 600, 760, 768, 1024, 1440) in both English and Hindi for aligned rows, overlap, clipping, header spacing and mobile gutters. It also checks hover without layout shift, keyboard focus, the long popup's close/calendar access and reduced motion. Desktop, phone and Hindi tablet screenshots were visually reviewed. Existing invitation behavior checks also pass. Physical-device scrolling remains unverified.

## Personal opening and travel guide

On phones, the portraits follow the couple’s names. The header and footer show interlocking rings. The letter, tassels, rings and mandap are in `assets/wedding-accents.svg`. The contact section has separate numbers for travel and event questions.

The travel guide works inline without JavaScript and opens as a dialog with keyboard-accessible tabs when scripting is enabled.

Run `checks/invitation-refinements.js` with the existing Playwright runner for portrait visibility, no overlap in eight widths/two languages, calendar URL contents, complete itinerary, modal/tab keyboard handling, Hindi and no-JS fallback. Physical-device calendar handoff/save and live ticket availability are not validated by local tests.

## Mobile outfit and navigation polish

Outfit rows use a left-aligned Wear label, a right-hand value and compact decorative shade strips. Pink/green are a single line where space permits; Janeu separates ladies’ orange/yellow and men’s white. The strips are suggestions rather than interactive colour pickers. The date is a straight, legible ruled card. The rings interlude is now “The first chapter / Engaged. Next up: married.”

Space Grotesk (variable 300–700) is locally hosted for Latin text with Space Mono for small labels; Hindi uses the existing Devanagari fallbacks. Font files and OFL licenses are in `assets/fonts/`. Play links in desktop and mobile navigation lead to `/game/` without fetching any game resources on the invitation.

`checks/mobile-polish.js` verifies loaded fonts, outfit geometry in eight phone/language layouts, portrait touch and keyboard activation, and game-resource isolation. Existing invitation, layout and refinement checks cover the wider viewport range.

`checks/game-portrait.js` checks both languages at four phone sizes, connected portrait spawn placement, non-overlapping control geometry, immediate joystick steering, touch dash, pause/resume, and landscape restoration.

Both player factions start in the bottom-left open cell. A 1.2-second outline cue marks YOU before physics and the round timer begin; controls fade during this cue. Reduced motion keeps the outline steady. Enemy spawn points exclude the player’s starting cell.

## Haryanvi text

The invitation and both games offer English, Hindi and Haryanvi (`bgc`, written in Devanagari). The existing language preference carries between pages. Invitation translations live alongside English and Hindi in `index.html`; game translations live in `game/haryanvi.mjs`. Dates, map destinations and the RSVP form remain shared across languages. Run `checks/haryanvi.js` and `checks/layout.js` for language persistence, popup content and responsive layout checks.

## Social link preview

Set the canonical URL, Open Graph and Twitter image URLs in index.html. Edit scripts/social-preview.html before rendering the share card.

To regenerate, open the source through the local server in Playwright at a 1200 × 630 viewport, deviceScaleFactor 1; wait for `document.fonts.ready` and all image `decode()` promises, then screenshot as JPEG at quality 88 to `assets/wedding-preview.jpg`. Run `checks/social-preview.js` through the existing Playwright runner to check static metadata, local HTTP image delivery, file size and decoded dimensions. After deployment, verify both the public page and image are available and test a newly pasted link in WhatsApp; local checks do not prove an actual messaging-app preview.
