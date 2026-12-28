![Eight mannequins doing exercises, switching from marker sketch to 3D](media/shuffle.gif)

# Shuffle

A workout app for people who will not follow a timetable. It builds a random 30 or 60 minute session from 123 moves, and a mannequin shows how each one is done.

**[Open the app](https://session-shuffler.vercel.app)**. It works without an account and keeps what you log on your device.

![Session, exercise, skill ladder and close-up screens](media/screens.png)

## What it does

- **Draws every move live.** 117 animations, no video files. Each figure starts as a marker sketch and wipes to 3D, with the working muscles in red. Drag to turn it, or slow it down.
- **Shuffles sensibly.** It avoids what you did in the last two sessions and only offers moves you have the equipment for.
- **Works around a sore shoulder.** Three settings (sore, returning, fine) remove risky moves and put shoulder care in their place.
- **Has a runner's leg day.** Single-leg strength, hamstrings and calves with nothing in your hands. Sets and reps follow [E3 Rehab](https://e3rehab.com/strength-training-for-runners/) and [Running Physio](https://www.running-physio.com/calf3/).
- **Teaches dance footwork.** Three steps each for shuffle, Amapiano, hip hop and jumpstyle. The figure starts slow and shows the count. The shuffle steps follow the [Melbourne Shuffle Guide](https://www.melbourneshuffle.com.au/learn/) and the jumpstyle basic follows [this six-count guide](https://www.instructables.com/How-to-jumpstyle/).
- **Unlocks skills in order.** Eight ladders, including muscle-up, handstand, planche and front lever. A step is offered once you pass the one before it.
- **Logs and syncs.** Weights, reps, holds, runs, skips and protein. It saves on the phone first, works offline, and syncs when you are back online.

## How the figures work

Each move is a few key poses in [`app/moves.js`](app/moves.js): hip position, spine bend, and where the hands and feet are. [`app/figure.js`](app/figure.js) works out the elbows and knees with two-bone inverse kinematics, so planted hands and feet stay planted. One WebGL renderer draws every canvas on screen.

I posed the moves by hand and checked them by eye. No coach or dance teacher has reviewed them, so watch a real person before trying the risky ones.

## Run it

There is no build step.

```sh
cd app && python3 -m http.server 8000
```

To add a move, put a line in `app/data.js` and its poses in `app/moves.js`. `tools/sheet.html?ids=pistol,mu`, served from the repo root, shows the poses side by side. `node tools/check.mjs` tests the data and checks that feet stay on the floor and limbs reach.

## Your own login and sync

1. Create a free [Supabase](https://supabase.com) project and run `backend/schema.sql`.
2. Add a setup code: `insert into private.setup values('your-code');`
3. Turn off email confirmation, then put your project address and public key in `app/config.js`.

The database accepts one account, and only with the setup code. Row rules let that account see only its own data. `config.js` here points at my copy, so replace it.

## Credits

[Three.js](https://threejs.org) (MIT) and the [Barlow](https://github.com/jpt/barlow) typeface (SIL Open Font License). Several exercise ideas came from Instagram posts, which the app links to. Built with Claude Code. MIT licensed.
