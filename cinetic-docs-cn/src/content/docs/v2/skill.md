---
title: "cinetic"
---

---
name: cinetic
description: Direct, animate, score and review films using the Cinetic Remotion kit. Use for existing Cinetic projects, React or Remotion video requests, and explicit requests for the Cinetic 2 motion library, frames.mjs, its scaffolding tools or any of its examples.
license: MIT
compatibility: Node 22+, ffmpeg 6+, Chromium (Remotion downloads its own headless shell). Remotion 4. Works offline after install except for fetching sounds, music and logos.
---

# cinetic

Direct an original product film using the Remotion kit in `kit/`. Use the actual product’s interface and approved assets. At 45 seconds show several connected capabilities and their effects on one project. Make the product recognizable in the first two seconds. Keep a single-feature brief as specific as requested.

For new films these directions take precedence over older examples and style cards. Use sans serif throughout, including UI labels, code and numerals. Prefer the actual product family. Keep marks intact. Use a short centered line of regular or medium copy with breathing room only when useful. No heavy display type, oversized numbers, stacked slogans, long left-edge titles, serifs or script unless explicitly requested. Remove decorative props, repeated type treatments and extruded or mirrored letters. Reserve brief effects for the real content, an action or a transition into its result.

## What great looks like

Hold every film to all nine.

1. **A connected story.** Show the input, several useful changes and an outcome. Preserve recognizable details across tools. An early product action can establish the goal better than a headline ([story](/v2/film-grammar#story)).
2. **Pace and escalation.** A new beat every 0.8-2.2 s; one thing first, held long enough to read and designed with
   care, then a second, then exponentially more. Every action shows before, during and after (a scroll travels to one
   row and picks it out; a press is answered by its target). A read hold keeps moving (a drift, a push, a breath); a
   hold with nothing to read is the flaw, and so is a beat too fast to follow
   ([rhythm](/v2/film-grammar#4-rhythm), [action](/v2/film-grammar#action-and-escalation)).
3. **One world.** One palette, one type voice, one material, one texture family, one signature motif
   ([worlds.md](/v2/worlds)). A supplied brand wins. The ground, colour mode and accent change only when the
   story changes place or state, the whole frame at once; a film may stay on one ground.
4. **Guide the eye.** Preserve a visible point across a change in scale, depth or location. Compare a precise hard cut with the motion treatment. Keep what makes the new state clearer ([joins](/v2/film-grammar#joins)).
5. **Always in motion, smooth.** Nothing on screen is ever fully still and nothing stops dead: every landing has a long
   tail, every hold a slow idle (`live`, `drift`). Curves are exponential: an entrance arrives fast and
   settles long, a move from rest eases in and out, a zoom moves by a constant ratio (`logScale`), two moves in a row
   meet without a corner. No linear ramp, no stepped position, no one-frame pop, no overshoot on data; `check` fails
   over 15 still frames in a row or 15 % still ([limits](/v2/film-grammar#stay-in-motion)). Motion is judged
   on every frame, never on a sheet ([smooth motion](/v2/motion-entrances#smooth-motion)).
6. **Type supports the result.** For new framing copy at 1080p try 50–78 px, weight 400–550, in one centered line with a 10% horizontal margin. Fit the actual outline. Native controls keep their own weight, spacing and relative size. Make important controls legible by changing the camera. See [type.md](/v2/type).
7. **The real product, premium.** Its UI really used, designed like a shipped product: its app context, real names and
   data, states, small icons, even padding, nothing cut inside its container, a crafted pointer (start from the
   [library's UI](/v2/library-ui)). Other companies appear as their real, current, full-colour marks
   (`<Brand>`) or as faithful, detailed rebuilds of their real screens ([hosts](/v2/library-hosts)); glyphs as
   real icons (`<Icon>`). Never a rough
   mock of a product people know, never an emoji for a logo, never lorem ipsum.
8. **One thing at a time, in a designed world.** A shot has one subject and one thing to read; interface is one
   component, large enough to read on a phone, built in steps, never a dense screen at once. The world is designed in
   code (grounds, the product's surfaces, objects, light); a photograph only when the user gave it or it is the
   product's content and passes the bar ([imagery](/v2/motion-imagery#house-rules)). Type sits on the ground;
   a card or plate only when it is real interface. The focal line keeps 8 % from every edge
   ([one thing](/v2/film-grammar#one-thing-at-a-time)).
9. **Sound designed with the picture.** A licensed music bed that enters with the first idea; few, dry, quiet recorded
   effects whose transient lands on the visual event; never a bell, chime, glass, coin or jingle, a footstep for a UI
   impact or a whoosh on the turn; no effect on the ending, music only ([sound-design.md](/v2/sound-design)).

Read [taste.md](/v2/taste) once in a film: the never list, the tells, the rubric and the polish loop.

## The default path

A launch film runs 30-45 s by default and may run 60 s; shorter only when the user asks or the format is shorter
(teasers, updates, stings: lengths in [formats.md](/v2/formats)). Do the steps in order; do not skip the story or the
storyboard.

**1. Project.** `node <skill>/kit/scripts/new-film.mjs <folder> --name "<Product>"` creates a Remotion project with the
kit, a blank film in `src/films/main/Film.tsx`, and the scripts. Work inside that folder from then on.

**2. Brief (write `BRIEF.md`, 10 lines).** The product in one sentence; who it is for; the one promise the film makes;
what the product *does* as input -> output; 3-5 features worth a beat; the format (launch, feature, update, loop, sting,
teaser, explainer, brand film); the brand (logo, colours, fonts, screenshots, URL) or, if none is given, the brand you
invent (name its colours, its face and where the accent's hue comes from; [palette rules](/v2/worlds#palette-rules-all-worlds));
pictures only if the user gave them or the product's content is pictures. Pull real names, numbers and integrations from what the user gave you. List each
adjective the user wrote ("bold", "warm", "mostly words") and what it becomes in weight, size, pace, colour, picture and
sound ([type.md](/v2/type#4-weight)).

**3. Story (the first block of `BEATS.md`).** Identify the person, the goal, the input, four to seven connected actions in a full product overview and the changed result. Check before, contact and first response for each action. Spend most of the time on the actual product and the work it produces. Make the best image meaningful even on mute. See [story](/v2/film-grammar#story) and [acts](/v2/film-grammar#1-lengths-and-acts).

**4. Concept (under the story).** The form that tells this story, from the
[menu](/v2/film-grammar#concepts) (sixteen: one task start to finish, one artefact through many verbs, before
and after, a day, the number, one sentence, ...). The format allows only some ([formats.md](/v2/formats)).
Weigh three candidates by their opening, middle and last frame; strike any that needs what the brief does not have.
Never the concept of a worked example you just read. Write `Concept: <name>, because <story fact>; rejected: <a>, <b>`.

**5. Devices, then beats (the rest of `BEATS.md`).** Find the signature: one motif from the story and the product's
object, name or brand that opens the film, returns in joins and closes it. Write a **Devices** block: the opening, the
type treatment, each join with its class, the spectacle, the integration form, the ending, each naming the
[library](/v2/library#pick-by-job) piece behind it, picked by job (or why none fits; `check` counts them), else from the
[menus](/v2/film-grammar#devices), by what the story needs. Designed moves carry the film, one every 3-4 s
(a 15 s film four, 30 s eight; [strong moves](/v2/film-grammar#strong-moves-often)); no entrance more than
twice. Then one row per beat
([structures](/v2/film-grammar#structures)): frames, its composition tag, what the viewer sees, what moves and
how, how it joins the next beat, the sound. A beat's length is set by its action, not a cap. Name the poster frame.

**6. World.** Choose one world from [worlds.md](/v2/worlds) (or derive it from the brand). Write its tokens at the
top of the film: ground, ink, accent, the statement face and its sizes ([type.md](/v2/type)), UI theme
(`lightUI` / `darkUI` spread with the brand), radius, the light's direction, the texture family.

**7. Build.** Write the film as one timeline object `T` (every scene and sound cue reads its frames from it) plus one
component per section. Take turns, type moves and UI pieces from the library (`frames.mjs library` finds them by purpose,
subject and mood; [pick by job](/v2/library#pick-by-job)) and adapt them; [kit.md](/v2/kit) is the API,
[type.md](/v2/type) covers every word on screen, and the motion references hold recipes for what the library
lacks: [text](/v2/motion-text),
[entrances](/v2/motion-entrances), [exits](/v2/motion-exits), [turns](/v2/motion-turns),
[camera](/v2/motion-camera), [cards and UI](/v2/motion-cards-ui),
[imagery](/v2/motion-imagery), [effects](/v2/motion-effects). Build the poster frame first, then one
section at a time: render its sheet, look, then the next. Overlap sections. To find a move by what it does, search
[INDEX.md](/v2/index).

**8. Look at it (after every section, and before you claim anything works).** Type-check first (`npx tsc --noEmit`; in
a project that shares another folder's `node_modules`, `node <that folder>/node_modules/typescript/bin/tsc --noEmit -p .`).
What each command shows: [rendering.md](/v2/rendering#the-loop).
- `node scripts/frames.mjs sheet` (36 frames in one still; `--safe` outlines the 8 % margin), and
  `node scripts/frames.mjs sheet --frames 120,126,132,...` for one moment.
- `node scripts/frames.mjs still --frame N --full` for any beat with UI text or a label: read the words.
- `node scripts/frames.mjs render` (half-size preview), then `node scripts/frames.mjs strip out/main-preview.mp4 --at 4.2`
  to judge motion and actions on consecutive frames.
- `node scripts/frames.mjs joins` exports every join (the film's `JOINS`, each `{ at, len }`: the move's first frame
  and its length) at real size, every frame of the move: before the final and after every fix that touches a join,
  look at every cell; a fix is closed only on a clean join image (`--file out/main.mp4`: cut from the final).
- `node scripts/frames.mjs motion out/main-preview.mp4` measures every frame for pops, dead stops, hard starts,
  stepping and stillness; `check out/main-preview.mp4` measures pace, holds, empty frames, crowding and the ending and
  prints what to fix (`--format loop` or `--format sting` for those formats); its `air` figures are information.
Write the [join test](/v2/film-grammar#the-join-test) into `BEATS.md` and fix every join that fails. Bugs
block the final: a full-size still of every beat with type or UI and the join image of every join; fix every cut text,
overlap, overprint, empty slab, one-frame pop and clipped digit; no fix row is closed as "accepted"
([polish loop](/v2/taste#5-the-polish-loop)). Score with the rubric in
[taste.md](/v2/taste) (20 points; crops and joins only on the join images and full-size stills, never the
sheet; one open bug caps the film at 14); at 17 or more go to step 9.

**9. Polish (required).** The first cut is never the film. First at least two motion passes
([motion pass](/v2/taste#the-motion-pass)): every join and entrance as consecutive frames and measured,
reworked until smooth and satisfying; "it passes" is not a reason to stop. Then at least two passes of the
[polish loop](/v2/taste#5-the-polish-loop): up to ten real fixes in `BEATS.md`, each re-checked; tick eight
of the ten effort marks.

**10. Sound.** `node scripts/sfx.mjs roles`, then `list <role>` and `get <id> ...` fetches
judged, licensed recordings into `public/sfx` and writes `src/sfx.ts`; place them with `<Cues>` on the same `T` frames as
the picture. Music: pick a licensed track for this film's world, never one reused from a worked example
([assets.md](/v2/assets#6-music); `sfx.mjs shortlist --mood "<its world>"`), fetch it with `sfx.mjs music`, then `sfx.mjs fit <file> --hit <frame> --len <frames>` gives the
start that lands the film's main hit on a beat where the music lifts (for a bed that enters late, `--enter <frame>` with
the `<Music enterAt>` frame). Duck it under the big hits, let it ring out under the end card.

**11. Final.** `node scripts/frames.mjs final` renders picture and sound and sets the loudness. For long films (or a
time limit on each job) render silent parts and mux them ([rendering.md](/v2/rendering)). Write `CREDITS.md` with
`node scripts/sfx.mjs credits` plus the logos and pictures used (`public/logos/logos.json`). Deliver the mp4, the
sheet, `BRIEF.md`, `BEATS.md` (story, devices, beats, join test, polish lists), `CREDITS.md`.

One render at a time, half-size previews while iterating; on an unstable GPU set `CINETIC_GL=swangle`
([rendering.md](/v2/rendering)).

## The kit at a glance

Import everything from `src/kit` (`import { Words, Camera, ease, at } from '../../kit'`). Full API: [kit.md](/v2/kit).

| Need | Use |
|---|---|
| library (first) | finished type moves, turns, effects, camera moves, product UI, host screens, objects and marks, grounds and design presets: find one with `frames.mjs library --category turn --purpose join` (also `--subject`, `--mood`), see it with `library --strip <Name>`; a reel a category (`--film library-turns`, `library-fx`, ...): [library.md](/v2/library) |
| timing | `at(frame, start, dur, ease.out)` -> 0..1, `mix(p, a, b)`, `springAt(frame, fps, start, springs.card)`, `stagger(i)`, `accel()` for exits, `creep()` for holds, `keys()` for keyframes, `logScale()` for zooms |
| curves | `approach` (arrive), `settle` (from rest), `ease.expoIn` (leave), `chain`, `follow`, `live` (hold), `logMix` (zoom) |
| type | `<Words text arrive="rise\|blur\|scale\|drop\|slide\|flip\|cut" by="word\|char\|line" born accent leaveAt times>`, `<Build words times>` (append, the line re-centres with a glide), `<Swap items>`, `<SlotLine>`, `useGlyphBox()`, `<Typing>` (believable speed), `<Scramble>`, `<Odometer>` (sharp digits), `<Marker>`, `<Output>` (keep the result legible in context) |
| camera | `<Camera keys={[{f, x, y, zoom, rx, ry, rz}]}>` (a 3D stage), `<At x y z rx ry>` places things in it, `fillZoom()`, `drift()` |
| world | `<Ground>` (flat by default), `<GridLines>`, `<CornerMarks>`, `<Box bevel material>` (a CSS 3D block), `<DepthStack>`, `<Defocus>` (depth of field for shapes), `softShadow()`, `<Beam>` / `<Pool>`, `<GlassPanel>`, `<Glow>`, `<Sheen>`, `<Grain>` (photographs only) |
| product UI | `<Card>`, `<Window>`, `<InputBar>`, `<Bubble>`, `<ChatStack>`, `<Thinking>`, `<Row>`, `<Chip>`, `<Toast>`, `<Terminal>`, `<Relay>` + `<PartnerSurface>`, `<Progress>`, `<Spinner>`, `<StatePill>`, `<Wall>`, `<Button pressAt>`, `<Avatar>`, `<Cursor keys clicks exitAt>`, `focusStyles()`, `useArrive()` |
| 3D object | `<GLView build draw state>` (three.js on one shared renderer), `softStudio()` (soft studio light, the default) |
| imagery | `<Photo grade develop>` (one look for every picture), `<TextWindow>` (letters as windows onto a picture), `<Compare>` (before/after), `<Selection>` |
| turns | `<Iris>`, `<Push>`, `<Pixelate>`, `<Tiles>`, `<ZoomThrough>`, `<Flood>` (once a film at most, covering the frame); the library's turns come first |
| marks | `<Brand name="github">` (the real full-colour mark), `<BrandTile>`, `<AppIcon>` (an icon tile with depth), `<Icon name="Calendar">` (Lucide) |
| sound | `<Cues cues={[{ at, ...sfx['mixkit-3124'], volume }]}>`, `<Music src startFrom enterAt duck breaths>`, `db()`, `beats(bpm)` |

**Worked examples.** `kit/src/films/brief`, `forge`, `fieldnote`, `lumen` and `inkwell` predate today's rules: read
them only for how the kit is wired (one `T`, `Cues` on its frames; `brief`'s pointer, `forge`'s dive into a face,
`fieldnote`'s letters as windows, `lumen`'s 3D prism). Never take their typing bursts, `shake`, `Flash`, moves by
`left`/`top`, repeated entrances, hard cuts or pictures; never copy their content, order, palettes, marks or lockups.

## Hard rules

Each rule's detail and numbers live in the linked section; read it when the rule applies.

- **Never** a screen shake, a screen flash, text that fades out while rising, letters spaced wide that pull together, a
  full stop on every statement or an animated one, a typing burst, a smeared or half-rolled number, a faint gradient ground,
  a handwriting font by default, a beat too fast to follow, a move repeated more than twice, colour without meaning
  ([the never list](/v2/taste#never)).
- **Never linear motion** (a loop's constant cycle aside), never a cross-fade or an empty frame between scenes, never
  a dead hold ([stay in motion](/v2/film-grammar#stay-in-motion)).
- **Frame 0 is never empty and already moving**; never a static title card ([openings](/v2/film-grammar#openings)).
- **The join test before the final:** every join listed with what it carries; nothing carried means a hard cut on a
  beat; the frame fully covered at the switch; a story reason for every change of ground, mode or accent
  ([join test](/v2/film-grammar#the-join-test)).
- **Vary the frame.** Tag every `BEATS.md` row with a composition; no two rows in a row share one. One scale jump a
  film, and a macro moment in every film that shows UI ([compositions](/v2/film-grammar#compositions)).
- **Endings follow the format** ([formats.md](/v2/formats), [lockups](/v2/film-grammar#lockups)). In
  launch and feature films the lockup lasts at most 2.5 s and grows out of an object on screen; claim and lockup take
  at most a fifth of the film; the claim gets its reading time (words / 3 + 0.5 s). Never a static logo card, never a
  fade to blank, never a sound effect on the ending.
- **One artefact, many places; never two unrelated demos.** A film may follow one task through several real places when
  the story needs it; a tour of logos with nothing happening is at most 15 % of the film
  ([integrations](/v2/film-grammar#integrations)).
- **One image worth keeping:** the poster frame, named in `BEATS.md`, built first, a crafted image
  ([planning](/v2/film-grammar#7-planning-discipline)).
- **One spectacle beat** in films of 15 s or more, 1.5-2.5 s, readable: no label under 28 px, at most about 16
  endpoints ([spectacle](/v2/film-grammar#spectacle)).
- **A result is held until it is read,** with idle life, then becomes the next object; never a hold with nothing to read
  ([holds](/v2/film-grammar#46-holds-that-are-read)).
- **The camera goes to the event** and performs: it pushes in on typing, rides the actor, pulls back as the count grows
  ([camera.md](/v2/motion-camera#house-rules)).
- **Show the result at a useful scale.** Keep critical details visible at phone size. Tag `output-big` where the concept requires it ([compositions](/v2/film-grammar#compositions)).
- **Protect the text.** Use the close-up on a product detail. Keep short editorial lines well within the frame ([type.md](/v2/type#7-centred-one-line-at-a-time)).
- **UI premium and detailed,** flat or tilted 12° or less, in its app context, the region that matters pixel-real; on a
  phone a touch, never a cursor ([cards-ui.md](/v2/motion-cards-ui#house-rules), [library-ui.md](/v2/library-ui)).
- **Light, material and depth:** two planes moving at different rates in every beat, one light direction, soft rounded
  3D, one texture family; the product sits on a surface in light and the opening's place returns
  ([depth](/v2/worlds#depth-and-the-world-all-worlds)).
- **Clean grounds:** a flat clean colour or a bold designed scene (a picture only past the picture bar); no vignette, no grain
  on a flat ground, never dimmed UI as a ground, never a blurred picture
  ([palette rules](/v2/worlds#palette-rules-all-worlds) 8).
- **No card that is not needed:** never a plate or pill to make text readable over a picture, never the lockup on a
  plate; a card is real interface or it is gone ([cards-ui.md](/v2/motion-cards-ui#house-rules)).
- **Clean type:** no eyebrows or kickers, no uppercase mono labels, no ALL CAPS or Title Case, no 800-900 weights,
  sans serif throughout ([type.md](/v2/type#11-no-eyebrows-no-kickers)).
- **Real marks only;** the product's own mark has an idea, never two or three primitive rectangles
  ([lockups](/v2/film-grammar#lockups), [logos](/v2/motion-entrances#57-real-third-party-logos)).
- **No generated images, no stock wallpaper;** licensed sound, pictures only past the bar; every external file is
  listed in `CREDITS.md` ([picture bar](/v2/motion-imagery#house-rules) 9).
- **Invented palettes:** no purple, no green, no purple-to-blue gradient; the accent's hue from the product's own object
  (three candidates in `BRIEF.md`) on a tenth of the frame or less; light ground #FFFFFF to #F4F5F7, dark ground a deep
  tone of the accent's hue ([palette rules](/v2/worlds#palette-rules-all-worlds)).
- **Legibility.** Aim for 7:1 contrast for new copy and at least 4.5:1 for important UI. Check every control against the real product and the smallest viewing size ([type.md](/v2/type#2-size-by-word-count)).
- **Respect the brief's facts.** Never invent customer logos, testimonials or numbers presented as real; use the user's
  data or clearly fictional demo data.

## When the request is different

- **Another format** (a loop, a logo sting, an explainer, a vertical teaser, a feature update, a brand film, a series
  opener): read [formats.md](/v2/formats) first. It gives the length, the sections, the concepts that suit
  and what differs from a launch film; the format decides the ending.
- **Vertical or square.** Recompose the product on the new axis and shorten necessary copy to a single line. Allow for platform controls above and below. Give the film its size in `src/films.ts` (`width: 1080, height: 1920`); the sheet and
  `check` follow it. `fillZoom` and `diveZoom` take the frame size as their last arguments, `toScreen` as `{ frameW, frameH }`.
- **Critique of an existing video:** `frames.mjs check <video>` for the measures, `frames.mjs strip <video> --at ...` for
  moments, then score with [taste.md](/v2/taste).
