# Optional game audio

Both games work with synthesized sound effects. To add a voice or sound, work inside the personalized site after running the wizard.

1. Record a short line in a quiet room with the speaker’s permission, or choose a clip licensed for your intended use and distribution. Include any required credits. Anyone who can access the site can download its files.
2. Trim silence, remove identifying metadata and export as AAC in an M4A container. Use the lowercase filenames below.
3. Enable just the clips you added by editing the list at the top of the corresponding module. Keep the filenames in the list extension-free.
4. Preview through the local server, reload, turn sound on and start the game. Test the action, mute and restart. Check the browser Network panel for missing files. Clear the list to return to synthesized effects alone.

## Joota Chori

Create a `chori/` folder beside this guide. For example, save a cheer as `chori/win.m4a` and a short shooting effect as `chori/pew.m4a`. In `game/chori-audio.mjs` set:

```js
const choriClips = ['win', 'pew'];
```

| Filename | When it plays |
| --- | --- |
| grow.m4a | Collect a laddoo |
| flower.m4a | Collect flowers |
| hurt.m4a | Take damage |
| win.m4a | Clear a level |
| lose.m4a | Lose the run |
| pew.m4a | Fire a projectile. Keep this shorter than 0.45 seconds. |

## Courtyard chase

Place clips beside this guide. Prefix each filename with `bride-` or `groom-`. In `game/audio.mjs` set, for example:

```js
const chaseClips = ['bride-win', 'groom-win'];
```

This example uses `bride-win.m4a` and `groom-win.m4a`. Other suffixes are `lose`, `draw`, `stun` (Stun or Trap), and the alternating pair `dash-one` and `dash-two`. Use both dash clips for consistent playback.
