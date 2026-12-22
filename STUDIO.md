# The Studio build

A separate copy of ClinCog with a new design. Your original folder and clincog.net are not affected by anything here.

## Going back

There is nothing to undo. The original project folder was not changed. If you do not want Studio, delete this folder.

Inside this folder, git has three branches:

| Branch | What it holds |
|---|---|
| `studio` | the new design |
| `main` | the site as it was before (version 1.30.10) |
| `quote-marking` | a pilot for marking quotes in Darren's interview, in the old design |

`git switch main` shows the old site here, `git switch studio` the new one.

## Trying it on Cloudflare

This folder deploys as its own Worker, **clincog-studio**, on a `workers.dev` address. It has no custom domain, so it cannot replace clincog.net.

```
wrangler deploy
```

A new Worker starts without any keys. Set the ones you want to test with, one at a time; wrangler asks for the value and does not show it:

```
wrangler secret put GEMINI_API_KEY_DEMO
wrangler secret put TURNSTILE_SECRET_KEY
wrangler secret put ICD_CLIENT_ID_DEMO
wrangler secret put ICD_CLIENT_SECRET_DEMO
```

In Turnstile, add the new `workers.dev` address to the widget's hostnames, or the interviews will refuse to answer.

## Keeping keys private

- Keys live in Cloudflare secrets only, never in a file that git tracks.
- `.dev.vars`, `.env` files and `restricted/` are ignored by git. This copy was made without them.
- Everything in `public/` can be read by any visitor. Never put a key there.
- The value starting with `0x4AAAA` in `chat.js` and `contact.html` is the Turnstile *site* key. It is meant to be public.

## Pushing it to GitHub

This folder is not connected to GitHub, so nothing can be pushed by accident. When you want it there, create a new empty repository and connect it:

```
git remote add origin <address of the new repository>
git push -u origin studio
```

Before any push, this shows exactly which files git knows about. No key file should be in the list:

```
git ls-files
```

## Making it the real site

When you are happy with it, in `wrangler.toml`:

1. change `name` back to `"clincog"`,
2. put the `routes` block from the original `wrangler.toml` back,
3. set the four `namespace_id` values back to 1001 to 1004,
4. deploy from this folder.

The live Worker keeps its secrets, students and settings, because those belong to the Worker, not to the files. Students keep their work, because it is saved in their browser under the same names. To return to the old design, deploy from the original folder again.
