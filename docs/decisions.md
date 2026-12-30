# Decisions

- **Draw On Gnome does the drawing.** It is a separate add-on that people install themselves. Desk Tweaks only controls it, so its updates keep working and none of its code is here.
- **Some of its methods are replaced while drawing.** It has no signals for a finished stroke or for drawing being turned on. Each replacement is removed again when drawing stops.
- **Win+Shift+S is our own shortcut.** The ones made in GNOME's Settings are ignored while a menu is open.
- **Keep awake holds a `systemd-inhibit` lock** through a small process. If the desktop crashes, the process ends and the laptop can sleep again.
- **The eraser icon is included**, because most icon themes have none.
- **GNOME 46 only**, as that is the version it has been tested on.
