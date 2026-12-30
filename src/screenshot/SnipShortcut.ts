import type Gio from 'gi://Gio'
import Meta from 'gi://Meta'
import Shell from 'gi://Shell'
import * as Main from 'resource:///org/gnome/shell/ui/main.js'
import type {Part} from '../shell/Part.js'

const KEY = 'snip'

// NOTE: GNOME ignores the shortcuts made in Settings while a menu is open; one from an add-on can ask for those moments too.
const MODES = Shell.ActionMode.NORMAL | Shell.ActionMode.OVERVIEW | Shell.ActionMode.POPUP | Shell.ActionMode.SYSTEM_MODAL

/** Win+Shift+S, also while a menu is open. */
export class SnipShortcut implements Part {
  constructor(settings: Gio.Settings, snip: () => void) {
    Main.wm.addKeybinding(KEY, settings, Meta.KeyBindingFlags.IGNORE_AUTOREPEAT, MODES, snip)
  }

  destroy(): void {
    Main.wm.removeKeybinding(KEY)
  }
}
