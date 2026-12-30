# Draw Tweaks

Draw on your screen from the GNOME top bar.

Click the pencil and draw. Click it again for colours, tools, an eraser and a screenshot with your drawings in it. Drawings fade away after a few seconds, unless you turn that off.

![Drawing on the screen, changing the colour, and the drawings fading away](docs/images/drawing.gif)

## Set it up

You need GNOME 46, which comes with Ubuntu 24.04, and [Draw On Gnome](https://github.com/daveprowse/Draw-On-Gnome), a separate add-on that does the drawing itself.

1. Download the zip from the [latest release](https://github.com/dreadwing5/draw-tweaks/releases/latest).
2. Install it:

   ```sh
   gnome-extensions install --force draw-tweaks@dreadwing5.shell-extension.zip
   ```

3. Log out and in again, then turn it on:

   ```sh
   gnome-extensions enable draw-tweaks@dreadwing5
   ```

Type it exactly like that: `draw-tweaks@dreadwing5` is the name of the add-on, the same for everyone, and not your own user name.

## Made with AI

This was my idea, and Claude Opus 5.6 wrote the code. It is tested, but if anything is wrong I take full responsibility. [Open an issue](https://github.com/dreadwing5/draw-tweaks/issues) and tell me, or send a pull request: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[MIT](LICENSE)
