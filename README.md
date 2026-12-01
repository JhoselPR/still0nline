# still0nline

A horror experience in three acts. Static HTML/CSS/JS with no build step and no external assets. Every image is drawn in canvas and every sound is synthesized with the Web Audio API and the browser's own voice.

## Run

```bash
python3 -m http.server 8642
```

Open http://127.0.0.1:8642/. Add `?reset` to any URL to clear the visitor's saved state.

## Flow

1. **`index.html`: the log.** The abandoned blog of `milkteeth_underthedoor` (2011–2012). It's ordered oldest to newest, so it gets worse as you scroll. Colors rot with reading depth and time on the page. Text you have already read rewrites itself while it's off screen. Photos show the figure closer every time you come back to them. Later on, a ghost cursor follows yours, comments appear under your name, a post describes your city, weekday and device, and the author shows as "online now".
2. **The lock.** The last post needs a password. The answer is the entity's name, split into three parts:
   - Part 1, `WE`: "it said its name" (Nov 11, 2011)
   - Part 2, `ARE`: the receipt in the SOFTEN™ review ("item 2 of 3")
   - Part 3, `HERE`: written in invisible ink in "the last part". You reveal it by selecting it or holding your finger on it.
   - **Code: `WEAREHERE`.** Spaces and capitals don't matter. After 3 wrong tries a hint appears, and after 5 the posts holding the parts are marked in red.
3. **`night.html`: the rules.** You can only read what the candle reaches, and the candle goes out when you stop moving. There are six rules, and each one is enforced:
   - Scrolling up counts as looking behind you.
   - The clock jumps to 3:33.
   - A voice calls your name, and any answer unlocks the door.
   - The teeth multiply as you count them.
   - Typing is punished.
   
   After that, the rules rewrite themselves. Your name types itself, scrolling and the cursor stop being yours, and a face appears. Then it cuts to black.
4. **`alert.html`: the broadcast.** Color bars, then a fictional civil alert read aloud ("they are everywhere") with a list of listed persons that ends with you. Afterwards the log has a new pinned post written by you.

## Data used (all local, nothing is sent anywhere)

Name (from the guestbook or the lock), city (from the time zone), device, browser, screen, language, battery level (where available), local time, time on the page, scroll, cursor distance, clicks, keys, and tab switches. State lives in `localStorage` under `s0n:`.

## Dev shortcuts

- `night.html#loss` jumps to the final section of the night page.
- `alert.html` plays the broadcast on its own after a key press.

## Files

```
index.html, night.html, alert.html
assets/js/core.js        storage, visitor profile, tracking, audio synth, canvas art
assets/js/blog-data.js   all blog posts, mutations, guestbook
assets/js/blog.js        the log's decay engine and the lock
assets/js/night.js       the rules, enforcement, loss of control
assets/js/alert.js       the broadcast
assets/css/*.css
```
