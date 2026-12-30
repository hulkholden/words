Word Solver
===========

A static web app to solve simple word games, deployed on Cloudflare Workers Static Assets at https://words.holden.dev.

## Development

Requires [Bun](https://bun.sh) for building/testing and Node.js 22.18+ (24 recommended) for Cloudflare's `cf` CLI.

```bash
bun install
bun run dev
```

## Testing & Building

```bash
bun test
bun run build
```

## Deployment

```bash
bun run deploy:dry-run
bun run deploy
```

## Credits

The profanity list was derived from https://github.com/surge-ai/profanity and
the frequency list was derived from https://www.kaggle.com/datasets/rtatman/english-word-frequency.
