# Yukti's Birthday Story ♡

A 3D, animated birthday story that plays by itself:

1. **The gift**: a spinning 3D gift box. Tap it to open.
2. **Happy Birthday**: 3D letters drop in, with the photos orbiting around her name.
3. **The letter**: plays on its own, highlighting one paragraph at a time. Touching it pauses it so she can read at her own pace.
4. **Little moments**: the photos spin in a 3D carousel, each with a caption.
5. **The film**: the video plays automatically, with sound.
6. **The cake**: fireworks, then she taps the candles to blow them out (they go out on their own after a few seconds too) for a confetti finale.

Controls at the bottom: ‹ back · ▶/❚❚ pause · 1×/1.5×/2× speed · › next. You can also swipe left/right.

## ✏️ Change anything: edit `content.js` only
- **Text**: the name, letter paragraphs, captions and ending message are all in `content.js`.
- **Photos**: overwrite `images/photo-1.jpg` … `photo-5.jpg` with new ones (same names), or edit the `photos` list. 3–8 photos works best.
- **Video**: replace `Media/yukti-memories.mp4`, or change `video:` in `content.js`.
- **Speed**: change the numbers in `timing`.
- **Colours**: the `:root` block at the top of `styles.css`.

⚠️ GitHub Pages is case-sensitive: `Media/` and `media/` are different folders.

## Test one screen directly
Add `#title`, `#letter`, `#photos`, `#film` or `#finale` to the end of the address.
