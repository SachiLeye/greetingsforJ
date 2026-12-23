# Merry Christmas & Happy New Year — For Jerry 🎄💜

A responsive, purple-and-gold Christmas & New Year greeting website built for **Jerry**, ready to host for free on **Netlify** via **GitHub**.

> **Note on PHP & Netlify:** Netlify hosts static sites (HTML/CSS/JS) and serverless Node/Edge functions—it does not run a traditional PHP server. Building this as a pure static site means **$0 hosting**, instant global CDN speed, and zero build configuration when connected to GitHub.

## Features
- **Security PIN Gate (`0225`)**: Keypad + keyboard support with a birthday hint.
- **Interactive Christmas Tree**: 7 clickable photo ornaments and 3 clickable message notes that open in a large, readable lightbox modal.
- **4 Presents Under the Tree** (each opening its own page):
  1. `gift-letter.html` — Long heartfelt Christmas & New Year letter.
  2. `gift-song.html` — Vinyl player page for the song that reminds you of him (supports MP3, Spotify embed, or YouTube embed).
  3. `gift-envelopes.html` — 4 clickable envelopes with unforgettable messages.
  4. `gift-bouquet.html` — Illustrated digital blue bouquet of flowers.
- **Responsive Design**: Works on phones, tablets, and laptops.

## How to Customize
1. **Add your 7 photos**: Place `photo-1.jpg` through `photo-7.jpg` inside `assets/photos/` (if any are missing, styled numbered placeholders appear automatically).
2. **Edit messages, PIN, or song**: Open `js/config.js` and edit:
   - `photos` captions and dates
   - `treeMessages` (3 notes on the tree)
   - `longLetter` paragraphs and signature
   - `song` (`audioSrc`, `spotifyEmbedUrl`, or `youtubeEmbedUrl`)
   - `envelopes` (4 envelope titles & messages)
   - `bouquet.note`

## Deploy for Free on Netlify via GitHub
1. Push this folder to a GitHub repository.
2. Log in to [Netlify](https://app.netlify.com/) → **Add new site** → **Import an existing project** → **GitHub**.
3. Select your repository.
4. Leave **Build command** empty and set **Publish directory** to `.` (already configured in `netlify.toml`).
5. Click **Deploy site**!
