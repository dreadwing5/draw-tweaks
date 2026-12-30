import Adw from 'gi://Adw'
import Gio from 'gi://Gio'
import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js'

const SWITCHES = [
  ['pencil', 'Pencil', 'Draw on the screen from the top bar. Needs the Draw On Gnome add-on.'],
  ['snip-shortcut', 'Win+Shift+S', 'Drag an area to copy it, also while a menu is open.'],
  ['keep-awake', 'Keep awake', 'A button in the quick settings that keeps the laptop on, even with the lid closed.'],
] as const

export default class DeskTweaksPreferences extends ExtensionPreferences {
  override async fillPreferencesWindow(window: Adw.PreferencesWindow): Promise<void> {
    const settings = this.getSettings()
    const group = new Adw.PreferencesGroup()
    for (const [key, title, subtitle] of SWITCHES) {
      const row = new Adw.SwitchRow({title, subtitle})
      settings.bind(key, row, 'active', Gio.SettingsBindFlags.DEFAULT)
      group.add(row)
    }
    const page = new Adw.PreferencesPage()
    page.add(group)
    window.add(page)
  }
}
