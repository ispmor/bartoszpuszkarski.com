# bartoszpuszkarski.com

Four plain HTML pages. No build step, no framework, no cookies, no outside requests.

- `index.html`, `research.html`, `work.html`, `about.html`: the pages. The menu and footer are repeated in each one.
- `style.css`: the look. Colours are at the top.
- `ecg.js`: draws the ECG sheets and runs the switch from twelve leads to one.
- `contact.js`: the "Copy address" button.
- `assets/ecg-data.js`: six seconds of real recordings from the open dataset (10.13026/b402-y671, CC BY 4.0), participant P19, third watch recording before exercise.
- `assets/`: portrait and the Archivo font (SIL Open Font License).

- `404.html`: shown for addresses that don't exist. Its links start with `/`, so it only looks right on the real domain or a local server.
- `robots.txt`, `sitemap.xml`, `CNAME`, `.nojekyll`: for search engines and GitHub Pages.
- `assets/share.png`: the picture shown when a page is shared on LinkedIn or in chat.

To look at it, run `python3 -m http.server` in this folder and open http://localhost:8000.
