# Working on the wedding template

## Choose the right target

- Read README.md and check Git status and the current directory first. Preserve unrelated local edits.
- Keep this public checkout fictional. For a couple's invitation, run `python3 scripts/personalize.py` here and edit the new sibling folder. For an existing invitation, edit that copy directly. The wizard starts from the sample and assigns new calendar UIDs.
- Confirm names, spellings, dates, timezone, venues and intended public contact channels. Ask about missing details or keep obvious placeholders. Use synthetic data for tests, screenshots and examples.
- Keep original photographs, address books, guest responses, keys, form editor links and private drafts out of the template. Use only approved public links, including the form responder URL. Review image metadata before sharing.
- Commit, push, change repository visibility or deploy only on explicit request.

## Where to edit

- `index.html` contains invitation copy, metadata, travel, RSVP, phone links, FAQs and the ten event cards. Keep English, Hindi and Haryanvi together. Update translated alt text and accessible labels. Check both RSVP links, visible phone numbers, tel links, route diagram, directions and announcement.
- `scripts/personalize.py` matches sample text in one pass. When changing sample names, dates, locations, links or markup, update the matching fields and run the setup regression. Keep user text escaped for each output format.
- For schedule changes update the card and the corresponding individual `calendar/*.ics` file. Times are IST in the UI and UTC in timed files. The all-day reminder uses an exclusive end date. Preserve published UIDs, increment SEQUENCE and refresh DTSTAMP. Keep retired events out of the active list.
- Run `python3 scripts/build_calendar_options.py` in the site being edited. It rewrites Google links and `calendar/all-events.ics`. Edit the generator for link changes. Review the regenerated output.
- Replace the three WebPs in `assets/` with permission. Check dimensions and crop positions in `styles.css`. Review `scripts/social-preview.html`, render the JPEG per GUIDE.md and synchronize the canonical, Open Graph and Twitter URLs and descriptions.
- For display names check both game HTML files, `game/game.js`, `game/chori.js` and `game/haryanvi.mjs`. Preserve generic storage keys, controls, levels, physics, scoring and synthesized audio during personalization.

## Boundaries and checks

- Keep the site static. Preserve keyboard controls, focus return, reduced motion, mobile layout, language persistence and the no-JavaScript invitation. Avoid new dependencies for content changes.
- Leave `game/vendor/`, font binaries, license notices and artwork alone during content edits. Preserve credits. Keep recordings out of the public template. For custom sounds follow game/assets/voices/README.md in the generated site.
- Run `python3 checks/check_personalize.py`, `python3 checks/check_calendars.py`, `node --test checks/*.test.mjs` and `git -c core.whitespace=cr-at-eol diff --check` from the template. Calendar and browser fixtures target the fictional example.
- Preview with the template server in GUIDE.md. Verify mobile and desktop in all three languages, calendar downloads, both games and the social card. Report what was tested locally and any remaining placeholders. Never submit a real RSVP during testing.
