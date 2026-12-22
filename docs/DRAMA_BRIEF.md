# איך כותבים עונה כדרמה קולית (Audio-drama season brief)

A **drama season** is a season of "שומרי הזמן" told as a short **audio drama**, like a kids' history podcast with a cast.
The child *listens* to the story (narrator + character voices + sound effects), and *acts* inside it:
the learning tasks are things a character needs right now (read a note, count supplies, decide what to say).
Read `docs/SEASON_BRIEF.md` first: the world, the Eraser arc, Yuval's tone, real-history rules and nikud rules all still apply.
The difference is the format below.

## Why (the product reason)
Kids loved the *content* but played for the tickets, not the story. The story was read (hard for a kid who dislikes reading),
the learning interrupted it ("tap the verb" in the middle of an escape), and the child only watched.
In a drama season:
1. **Listen first.** Everything in a `scene` is heard. Text is shown as subtitles.
2. **Learning is the hero's problem.** Never "answer a question" or a grammar drill. A character asks for help *inside the scene*.
3. **Reading is a power, not a gate.** A `note` (1–2 short lines on a parchment/sign/inscription) is the only thing the child reads alone. Keep notes short (max ~12 words), concrete, and plot-relevant: reading it correctly changes what happens.
4. **Mistakes are part of the plot.** `bad` is a tension line ("the guard turns towards you..."), never "wrong".
5. **Real choices** (`pick`): no wrong answer; each option plays its own short result, then the story continues.
6. **Each episode has a different climax.** The engine adds the end-of-episode runner race from `quiz` automatically, so the drama's own climax should be different (chase, code, hiding, a duel of riddles...).
7. **Cliffhanger + museum item.** Each episode ends with suspense (`end`) and gives one real historical object (`museum`).

## Format
```js
export const GENGHIS = [ /* exactly 7 episodes, same ids/cards/scenes as before */ ];
export const GENGHIS_CARDS = { ... };   // keep as is
```
Episode fields (same as a regular season, plus `drama` and `museum`):
```js
{ id:'c1', chapter:'גִּ׳ינְגִּיס חָאן' /* ep1 only */, drama:true,
  title:'…', trailer:'…' /* ep1 only */, end:'…' /* cliffhanger line, with nikud */, scene:'steppe', card:'gk_ger',
  museum:{ e:'🏹', name:'חֵץ מוֹנְגּוֹלִי', fact:'1–2 sentences of a true amazing fact about the object' },
  steps:[ … ], quiz:[ … 7 questions as before … ] }
```

### Step types
| type | fields | notes |
|---|---|---|
| `scene` | `lines:[…]`, optional `scene`, `night`, `eraser`, `pic`, `amb`, `kid:[…]` | 3–7 lines. A line is either a **string** (narrator Yuval) or `{ v:'<voice>', w:'<speaker name with nikud>', s:'<what they say>' }` or `{ fx:'<sound key>' }` (a sound effect, plays between lines). `amb` = ambience loop for the scene. `kid` = the same moment for kindergarten, in 2–4 very short lines (same line shapes). |
| `mission` | `who`, `v`, `ask`, `q`, `options:[3]`, `answer`, `ok`, `bad`, `hint`, `skill`, optional `note`, optional `num:true` (then `answer` is an integer and no options), `kid:{…}` | A character (`who` = name, `v` = voice) says `ask` (spoken). `note` = the short text the child reads by himself (shown on parchment; NOT spoken until he answered). `q` = what to decide/answer (short). `ok` = narrator line after success (spoken), `bad` = tension line after a mistake (spoken), then `hint` shows and he tries again. `skill`: `read` (the note decides), `math` (`num:true`, grade-3 word problem from the scene: two steps, ×, ÷, +/− up to 1000), `infer` (understand what someone really means / why), `know` (a fact heard earlier in the episode). |
| `pick` | `who`, `v`, `ask`, `options:[{ e:'emoji', w:'short option text', res:[lines] }]` (2–3 options), optional `kid` same shape | A real decision. No wrong answer. `res` lines play (same line shapes as `scene`), and must merge back into the true history (e.g. different route, same destination; or a character reacts to your trust). Later scenes don't refer back to the choice. |

Mission `kid` (kindergarten, the child can't read; everything is spoken):
```js
kid:{ ask:'spoken request, 1 short sentence', q:'spoken question', opts:[{ e:'🐑', w:'בָּעֲגָלָה' }, …3], answer:1, ok:'…', bad:'…' }
```
Gan tasks: count up to 10 (opts are numbers like `{ e:'3', w:'שָׁלוֹשׁ' }`), find the first letter of a word / pick the word that starts with a letter, pick the right picture, who feels what. Every mission and pick needs a `kid` version. Every scene with more than 4 spoken lines needs a `kid` version.

### Voices (`v`)
`n` narrator (Yuval – default for strings), `boy` (boy/young man), `girl`, `woman` (young woman), `mom` (mother / older woman), `man` (adult man, warrior, father), `old` (old man / wise man), `villain` (the Eraser, enemies).
Use 3–5 different voices per episode. The child ("you") never speaks – Yuval talks to him.

### Sound keys (`fx`, `amb`) – use ONLY these
fx: `horses`, `gallop`, `neigh`, `splash`, `river`, `fire`, `crowd`, `cheer`, `dogs`, `wolf`, `drums`, `arrows`, `swords`, `footsteps`, `door`, `thunder`, `eagle`, `sheep`, `cart`, `horn`, `magic`, `page`, `heartbeat`, `eraser`, `whoosh`, `bell`, `gong`, `owl`, `wind`.
amb: `wind`, `river`, `campfire`, `night`, `camp`, `storm`, `battle`, `library`, `market`.
Use 2–4 fx per episode and an `amb` on most scenes.

### Writing rules
- **Full nikud** on every Hebrew word the child sees or hears (strings, `s`, `ask`, `q`, `options`, `note`, `ok`, `bad`, `hint`, `w`, `res`, `kid`, `museum`). Check with Dicta: `python3 scripts/nikud-check.py <file>` (uses nakdan-5-3.loadbalancer.dicta.org.il). Narration is generated from the nikud, so wrong nikud = wrong pronunciation.
- Every spoken line ≤ 150 characters (without nikud). Short, punchy, spoken style. Dialogue should sound natural when read aloud.
- `{name}` = the child's name (allowed in narrator lines). Talk to him in masculine ("אַתָּה"); the engine converts for girls.
- No emoji inside spoken text (`s`, strings, `ask`, `ok`, `bad`). Emoji only in `pic`, `e`, `museum.e`.
- Episode length: about 6–8 minutes of listening. Roughly: 5–7 `scene`s, 3 `mission`s (one `read` with a `note`, one `math` with `num:true`, one `infer` or `know`), 1 `pick`, in a gripping order. Missions sit *inside* the action at moments of tension.
- Keep the real history and the season arc exactly as in the current genghis.js (same events per episode, the Eraser appearances, the sand-grain clue in ep 7). Reuse its facts; rewrite the telling.
- `quiz` (7 questions per episode) stays in the old format; it feeds the end race. Update it to match what is told.
