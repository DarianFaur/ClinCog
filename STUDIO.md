# The Studio design

Studio is the design of this project since December 2026. The version before it (1.30.10) is kept in the folder `platforma-old`, next to this one. Design guide: [DESIGN.md](./DESIGN.md).

Only the look and the pages changed. The worker, the saved student work, the AI and the scoring norms are the same as before, so students find their work where they left it.

## Publishing

From this folder:

```
git add .
git commit -m "Describe what you changed here"
git push
wrangler deploy
```

`wrangler deploy` updates clincog.net, uvt.clincog.net and admin.clincog.net. The keys are stored in Cloudflare with the site and stay there; a deploy does not remove them.

## Going back to the old design

Open the folder `platforma-old` and run:

```
wrangler deploy
```

That puts the old design back on the same addresses, with the same keys and the same student data. To return to Studio, run `wrangler deploy` in this folder again.

`platforma-old` is not connected to GitHub, so it cannot overwrite anything there. The old version is also in this folder's git history as commit `a9a858e`.

## Keeping keys private

- Keys live in Cloudflare only (`wrangler secret put <NAME>`), never in a file that git tracks.
- `.dev.vars`, `.env` files and `restricted/` are ignored by git.
- Everything in `public/` can be read by any visitor. Never put a key there.
- The value starting with `0x4AAAA` in `chat.js` and `contact.html` is the Turnstile *site* key. It is meant to be public.
- `git ls-files` shows every file that would go to GitHub.
