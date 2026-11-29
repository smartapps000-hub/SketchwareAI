# Video Editing and Thumbnails in the Signature Style

Use together with `signature-style.md` (palette, type, layout) and `video-editing.md` (generic specs). This file converts the reference look into concrete video and thumbnail recipes.

## A. Thumbnails (1280 x 720, safe margin 6%)

Default structure, derived from the references:
1. **Background:** white or warm cream with a soft gradient, or the brand-color full bleed (image 1 style) with a darker vignette toward one corner. Optional peach circle or halftone dots for depth (images 2, 3).
2. **Hero word (1 to 3 words):** Montserrat Black or Anton, 200 to 300 px cap height at 1280 wide, orange `#FF6A00` or white on orange, black on white. Keep the second line smaller and black. Left 55% of the canvas.
3. **Subject:** cutout person or object, right 45%, with white outline 6 to 10 px or soft ground shadow. Match the subject's clothing or prop to the brand color when shooting or editing (image 1 trick).
4. **Depth trick (pick one):** text behind subject (images 2, 3), subject breaking out of a frame or phone (images 6, 15), page peel corner (images 1, 8), or a giant prop word.
5. **Accent:** one small pill, arrow or icon in orange (image 17 pill, image 10 arrows). No more than 2 accents.
6. **Brand:** small logo top-left or top-right; handle in micro text only if there is room.
7. **Check at 160 x 90 px:** hero word readable, subject recognizable.

Thumbnail formulas:
- **Tutorial / app:** phone as world (images 5, 12, 13), hero word = the result ("EDIT LIKE PRO"), orange glass chips with 3 features.
- **Motivational / story:** text-behind-subject stack (image 2).
- **Before/after or comparison:** split with one side white and one orange; keep one hero word per side.
- **Shock or reveal:** subject breaking out of a cracked phone (image 15) or shadow reveal (image 19).

## B. Video editing system (vertical 1080 x 1920 and horizontal 1920 x 1080)

Look: bright, clean, branded; motion graphics feel like the posters coming alive.
- **Background plates:** white or cream with soft gradient for explainer scenes; full-bleed brand-color scenes for emphasis cards; dark studio navy only for phone-mockup showcase shots (see section C).
- **Type animation:** hero word scales in from 85% to 100% with ease-out over 0.35 s plus 8 px upward slide; support line fades in 0.15 s later; micro text last. Exit with a quick 0.2 s fade or push. Keep each text card on screen 1.2 to 2.5 s.
- **Two-tone reveals:** black words first, then the orange word wipes in left to right (0.25 s) for emphasis.
- **Text behind subject in video:** mask the person with a rotoscope or auto cutout tool, place giant text between the background and the cutout, and let it drift slowly (3 to 5 percent scale over the clip).
- **Page-peel transitions:** use the curl of image 1 as a transition between scenes: the brand-color page peels away from a corner to reveal the next scene (0.6 to 0.8 s).
- **Shadow and object reveals:** animate shadows lengthening, objects dropping with a small bounce, or shards flying (image 15) for hooks in the first 2 seconds.
- **Glass chips:** frosted white rounded cards (image 6, 12) animate in with a 0.25 s scale from 90% and a thin leader line drawing to a dot; one chip per spoken benefit.
- **Footer/CTA end card:** the rounded-top footer strip slides up from the bottom with globe, phone and social icons (0.4 s), hold 3 s.
- **Captions:** bold geometric sans (Montserrat ExtraBold or Anek Telugu ExtraBold for Telugu), white with 6 px dark outline on busy footage, or black on white cards; highlight the key word in orange; two lines max; keep out of the bottom 20 percent on vertical video.
- **Color grading:** follow `color-grading.md` (look "Bright Clean Orange"); bright, clean and slightly warm. Lift shadows slightly, keep whites clean, push orange and warm skin tones a little (saturation +8 to +12 on oranges), reduce green cast, add subtle contrast. Avoid heavy teal-and-orange crush; the white backgrounds must stay white.
- **Pacing:** a visual change every 2 to 4 seconds (cut, zoom 105 to 115 percent, new card). Hook in the first 3 seconds with the hero word or a surprising object.
- **Sound design:** soft whoosh on every text entrance, a low thud on hero words, light click for chips; duck music 6 to 8 dB under speech.

## C. Phone-mockup showcase shots (from the reference video)

The reference video is a vertical 576 x 1280, 16.6 s app promo: a phone floats in a dark navy to charcoal studio with soft purple rim light and blurred reflective floor, shallow depth of field. Camera moves: slow wide orbit with the phone tilted, then a macro push-in on the UI (leaderboard, rewards cards), then a pull-back and rotation to a front view. Screens are bright white UI with blue and green accents, rounded cards, avatars, a circular progress ring (85 percent) and a heatmap.
Rules to copy:
- Use dark studio only for the device showcase; keep the phone UI bright so it glows against the dark.
- Start wide (1 to 2 s), push into a detail for 2 to 3 s, return to the front view for the end card.
- Add one gentle continuous motion (slow orbit or float) and rack focus between layers.
- Always use real, readable UI text and real data; the reference video contains garbled labels and a player toolbar (pause button, timeline, "00:10"): never include player controls or gibberish in new work.
- Optional: finish with the brand's orange end card and footer strip to tie it to the poster style.

## D. Workflow when the user gives only a few words

1. Restate the idea as a one-line metaphor (see recipe in `signature-style.md` section 6).
2. Choose format (thumbnail, post, reel, video) and size.
3. Apply palette (white or cream + orange + near-black), fonts (preset "Bold Ad" or "Athletic Stack"), layout pattern, depth trick.
4. If the user's text is Telugu, use the Telugu font rules in `font-guide.md`; keep English brand words in the Latin font.
5. Build the output (HTML/SVG/PNG for stills; storyboard, shot list, caption file, overlay PNG/SVG plus editing instructions for video; render with ffmpeg only if a tool and assets are available).
6. Give a short summary: hex codes, fonts, sizes, the metaphor and the depth trick, then one alternative color variant (for example the red or blue swap).
