# Story

Contents: the launch arc, the intro arc, adapting to a product, other lengths, copy.

## The launch arc (64 beats)

Every scene earns the next one. The film is a rise in pressure, one silence, one release, then proof.

| Beats | Scene | Layout | Job | Words in the demo |
|---|---|---|---|---|
| 0–2 | Normal | `row` | Show the hero content, so there is something to lose | Monday, 9:00 |
| 2–4 | The question | `grid`, empty | The one thing they cannot answer. Red slams in on the beat | Where's the launch plan? |
| 4–8 | Overload 1 | `rings` | Too many of them, circling the hero | More tabs. |
| 8–12 | Overload 2 | `bars` | They move by themselves; the hero is thrown about | More pings. |
| 12–16 | Overload 3 | `mess` | Order is lost; the second word blurs | Less focus. |
| 16–18 | Silence | none | Black, no music, the hero alone and tiny | none |
| 18–21 | The strike | `blast` | The accent lands on the downbeat; everything hangs in slow motion | none |
| 21–25 | The answer | `sink` | The mess is pulled in and becomes the logo mark | One calm home for your team |
| 25–28 | Step 1 | `scan` | A lens finds what matters | Collect |
| 28–31 | Step 2 | `rank` | The same tiles sort themselves | Sort |
| 31–34 | Step 3 | `choice` | One option grows and turns gold | Decide |
| 34–40 | Control | `grid` and a button | Music stops at 36. The hero returns and presses | Nothing ships until you approve it. |
| 40–48 | Payoff 1 | `grid`, filling | Work lands twice a beat while the hero rests | Less busywork. |
| 48–54 | Payoff 2 | `climb` | The hero rides the accent upwards | More progress. |
| 54–64 | Logo | `off` | The accent docks, letters rise, and the hero becomes the full stop | Tagline and URL |

Things worth keeping in any version:

- **The silence.** Two beats of nothing make the strike feel huge. Without it, the strike is one more event.
- **The hero acts once, at the turning point.** Here they press the button. A hero who only suffers and is saved is weaker than one who decides.
- **The last joke.** The circle becomes the full stop of the tagline, which pays off the character without a word.

## The intro arc (20 beats)

Overload (0–7), silence (7–8), strike (8–10), logo (10–13), tagline and URL (13–20). It has one idea. Do not add a second: a 9-second film that explains three features explains none.

For a channel intro that plays before every episode, cut further: start at beat 4, drop the URL, and end about four beats after the tagline.

## Adapting to a product

Fill these five blanks first. The film follows from the answers.

1. The customer is ____, and they have too many ____. (the tiles)
2. The question they cannot answer is ____. (beat 2)
3. The product's steps are ____, ____, ____. (beats 25 to 34; two or four also work)
4. The moment the customer stays in control is ____. (beat 36)
5. Less ____, more ____. (beats 42 and 48)

| Product | Tiles are | Question | Control moment | Payoff picture |
|---|---|---|---|---|
| Invoicing | Unpaid invoices | Who still owes us? | Send reminders | Cells turn to ticks |
| Hiring | CVs | Who do we call first? | Invite | One card leads a short row |
| Food delivery | Orders | Where is table nine? | Dispatch | Tiles leave in a clean line |
| Security | Alerts | Which one is real? | Block | All but one fade out |
| Learning app | Lessons | What do I study today? | Start | A rising stair of tiles |

If the product has no approval step, give the hero another decision, such as start, send or choose. Do not claim a control the product lacks.

Choose a layout because it pictures the sentence, not because it is next in the list. If nothing in the library fits, write a new one; `engine.md` shows how.

## Other lengths

Work in groups of four beats so that cuts keep landing on the music's phrases.

- **About 15 s (32 beats):** 0–2 normal, 2–4 question, 4–8 one overload, 8–9 silence, 9–12 strike, 12–16 answer, 16–24 control and payoff, 24–32 logo.
- **About 22 s (48 beats):** the launch arc without `bars`, `rank` and `climb`.
- **45 s or more:** add proof scenes after the payoff. Do not stretch the overload; viewers leave during a slow problem.

When you move a scene, move every list that mentions its beat: `bg`, `tiles.keys`, `words`, `hero`, `kicks`, `ripples`, the custom drawings, and `fx` and `music_sections` in `cues.json`. Most timing bugs are one list that was forgotten.

## Copy

- Two or three words a second is a comfortable reading speed. A three-line statement needs at least three beats after it has settled.
- Repeat a pattern and then break it: More, More, Less. Later, Less, More.
- Highlight one line in each group, the one that carries the meaning.
- No exclamation marks, buzzwords or unproven superlatives.
- End the tagline without its full stop in `story.js`. The hero lands there and becomes it.
