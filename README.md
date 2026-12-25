# Whale Watching

A quiz maker for friends, where rare answers beat obvious ones. You write the questions and sort the answers you'll accept into five tiers. Your friends open a link, type one answer per question, and score more the rarer it is. No accounts needed.

![The Whale Watching front page, with five whales at increasing depths](docs/screenshot.png)

## Scoring

| Tier | Points | Depth shown |
|---|---|---|
| Humpback | 10 | 600 m |
| Orca | 30 | 1,000 m |
| Narwhal | 60 | 1,500 m |
| Sperm whale | 85 | 2,000 m |
| Cuvier's beaked whale | 100 | 3,000 m |

Depths are rounded from how deep each whale has been known to dive. They are for show and don't affect the score.

## Features

- Up to 15 questions per quiz, with a 25, 45 or 90 second timer, or no limit
- A short link and a six-character code for each quiz
- Forgiving answers: capitals, accents, plurals and small typos all count
- Edit a shared quiz and keep its link, or save the changes as a new quiz
- Results to share that don't give away the answers
- Light and dark modes, on phones and computers

## Deploy it

The site is one [Cloudflare Worker](https://developers.cloudflare.com/workers/) with one [KV namespace](https://developers.cloudflare.com/kv/) for storage. You need a Cloudflare account. Pick one of the two ways below.

### In the browser

Nothing to install.

1. In the Cloudflare dashboard, open **Workers & Pages** and create a Worker from the Hello World starter. Deploy it.
2. Click **Edit code**, replace everything with the contents of [`dist/worker.js`](dist/worker.js), and deploy.
3. Open **Storage & Databases > KV** and create a namespace. Any name works.
4. Back in the Worker, open **Settings > Bindings > Add > KV namespace**. Enter `QUIZZES` as the variable name, choose your namespace, and deploy.

To check it, make a one-question quiz. A short link like `…/#96F2X7` means storage is connected. A very long link means it isn't: check the spelling of `QUIZZES`.

### From the command line

Needs Node.js 22 or later.

1. In `wrangler.toml`, set `name` to your Worker's name and `id` to your KV namespace ID. To create a new namespace, run `npx wrangler@4 kv namespace create QUIZZES`, which prints the ID.
2. Run `npm run deploy`. The first time, it asks you to log in to Cloudflare.

If you already deployed in the browser, use the same Worker name and namespace ID. A different name creates a second site, and a different ID starts with no quizzes.

## Change it

Edit the files in `src/`, never `dist/worker.js`, which is generated.

```sh
npm run dev      # try it on your computer, with separate local storage
npm test         # rebuild and check the Worker
npm run build    # only rebuild dist/worker.js
```

Then run `npm run deploy`, or paste the new `dist/worker.js` into Cloudflare. Quizzes already shared keep working.

| To change | Look in `src/index.html` for |
|---|---|
| Colours | `:root` at the top. `--w0` to `--w4` are the water, `--b0` to `--b4` the whales |
| Fonts | The Google Fonts link, then `body` and `h1,h2,h3,.hand` |
| Tier names, points, depths | `const TIERS` |
| Whale drawings | `const ART` |
| Most questions per quiz | `const MAXQ` |
| How strict answer matching is | `function match` |

Keep five tiers in the same order. Saved quizzes store answers by tier position, so reordering tiers would change the scores of quizzes already shared.

## What's in here

```
src/index.html         the whole page: design, drawings and game
src/worker.js          serves the page and stores quizzes
build.mjs              combines the two into dist/worker.js
dist/worker.js         the built site, ready to paste into Cloudflare
test/                  checks for the Worker
wrangler.toml          settings for command-line deploys
docs/how-it-works.md   storage, links, API and limits
```

## Good to know

- **Editing is tied to a browser.** Only the browser that made a quiz can update it. Clearing its data, or moving the site to a new address, loses that access. The quiz itself still works.
- **Answers aren't secret.** A determined player could read them from the quiz data, so don't use this for anything with stakes.
- **Quizzes are public to anyone with the code**, and there is no moderation or rate limiting.

## Credits

A fan-made game inspired by [Krillion](https://krillion.io). Not affiliated with it. Fonts: Caveat Brush and Mulish, from Google Fonts.
