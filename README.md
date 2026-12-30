# Desk Tweaks

Three small things I missed on the GNOME desktop.

- **A pencil in the top bar.** Click it and draw on the screen. Click again for colours, tools and an eraser. Drawings fade away after a few seconds, unless you turn that off.
- **Win+Shift+S.** Drag an area and it is copied, ready to paste. It works while a menu is open too.
- **Keep awake.** A button in the quick settings that keeps the laptop on, even with the lid closed.

![Drawing on the screen, with the menu of the pencil open](docs/images/pencil.png)

## Set it up

You need GNOME 46, which comes with Ubuntu 24.04. The pencil also needs [Draw On Gnome](https://github.com/daveprowse/Draw-On-Gnome), a separate add-on that does the drawing itself.

1. Download the zip from the [latest release](https://github.com/dreadwing5/desk-tweaks/releases/latest).
2. Install it:

   ```sh
   gnome-extensions install --force desk-tweaks@dreadwing5.shell-extension.zip
   ```

3. Log out and in again, then turn it on:

   ```sh
   gnome-extensions enable desk-tweaks@dreadwing5
   ```

Type it exactly like that: `desk-tweaks@dreadwing5` is the name of the add-on, the same for everyone, and not your own user name.

Each of the three can be switched off in the Extensions app.

## Made with AI

This was my idea, and Claude Opus 5.6 wrote the code. It is tested, but if anything is wrong I take full responsibility. [Open an issue](https://github.com/dreadwing5/desk-tweaks/issues) and tell me, or send a pull request: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[MIT](LICENSE)
