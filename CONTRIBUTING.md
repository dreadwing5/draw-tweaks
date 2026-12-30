# Contributing

Ideas, bugs and pull requests are welcome. For something big, [open an issue](https://github.com/dreadwing5/draw-tweaks/issues) first so we can talk about it.

## Build it

Draw Tweaks is written in TypeScript. You need GNOME 46, [pnpm](https://pnpm.io) and Node 24.

```sh
pnpm install
pnpm test
gnome-extensions install --force draw-tweaks@dreadwing5.shell-extension.zip
```

`pnpm test` builds the zip and runs the tests. GNOME loads the new code after you log out and in.

## Before you send it

- `pnpm test` passes, and you have tried the change on a real desktop.
- The code follows the rules in [CLAUDE.md](CLAUDE.md). Why things are the way they are is in [docs/decisions.md](docs/decisions.md).
- If AI helped you write it, say so. You are still responsible for what you send.
