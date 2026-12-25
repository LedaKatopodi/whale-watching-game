# How it works

The page does almost everything in the browser. The Worker only serves the page and stores finished quizzes.

## Quiz codes

A quiz is turned into JSON, compressed, and written using only letters, digits and hyphens:

```
[title, author, seconds, [[question, tier1, tier2, tier3, tier4, tier5], …]]
```

Each tier is a list of answers separated by line breaks. Codes start with `kz-` when compressed and `kr-` when the browser can't compress.

The Worker saves that code under a random six-character ID, which goes in the link after `#`. IDs leave out I, L, O, 0 and 1, which are easy to misread.

If saving fails, the page puts the whole code in the link instead. Those long links work without storage, but can't be updated later.

## API

| Request | Does | Returns |
|---|---|---|
| `GET /` | Serves the page | HTML |
| `POST /api/quiz` | Saves a new quiz | `{"id":"96F2X7"}` |
| `GET /api/quiz/:id` | Reads a quiz | `{"code":"kz-…"}` |
| `PUT /api/quiz/:id` | Replaces a quiz | `{"id":"96F2X7"}` |

`POST` and `PUT` take the quiz code as the body, up to 60,000 characters, and need an `x-edit-key` header of 32 lowercase hex characters.

Errors: `400` not a valid quiz or key, `403` wrong edit key, `404` no such quiz, `413` too large, `500` the `QUIZZES` binding is missing.

## Who can edit

The browser creates a random edit key for each quiz and keeps it. The Worker stores only a SHA-256 hash of it, as metadata on the KV entry, and accepts a `PUT` only if the hashes match.

Quizzes saved before edit keys existed have no hash. The first key used on one claims it. The page does this automatically when the maker next visits.

## What the browser remembers

In `localStorage`, separately for each site address:

- `krill-draft`: the quiz being written
- `krill-mine`: up to 50 finished quizzes, with their edit keys

The names come from an earlier version. Renaming them would make people lose their quizzes and editing access.

## Matching answers

`match` in `src/index.html` tries these in order:

1. The same text, ignoring capitals, accents, punctuation and a leading "the", "a" or "an"
2. The same word with or without a final "s"
3. A small typo: one wrong letter from 5 letters up, two from 9 up. The first letter must match, and answers containing digits must be exact

An answer that isn't on the list can be retried until time runs out. If time runs out with an answer typed but not sent, that answer is still checked.

## Limits

- Updates to a quiz can take about a minute to reach everyone, because KV caches reads.
- Quizzes never expire. Delete one from the KV namespace in the Cloudflare dashboard.
- Cloudflare's free plan has daily limits. See [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) and [KV limits](https://developers.cloudflare.com/kv/platform/limits/).

## Leftover code

`src/index.html` can also run as a Claude artifact, using Claude's storage through `window.claude`. The Worker version doesn't use that path.
