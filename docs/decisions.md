# Decisions

- **Only drawing.** It began as Desk Tweaks, with a screenshot shortcut and a keep-awake button. One add-on now does one thing.
- **Draw On Gnome does the drawing.** It is a separate add-on that people install themselves. Draw Tweaks only controls it, so its updates keep working and none of its code is here.
- **Some of its methods are replaced while drawing.** It has no signals for a finished stroke or for drawing being turned on. Each replacement is removed again when drawing stops.
- **The eraser icon is included**, because most icon themes have none.
- **GNOME 46 only**, as that is the version it has been tested on.
