import Gio from 'gi://Gio'
import GObject from 'gi://GObject'
import * as Main from 'resource:///org/gnome/shell/ui/main.js'
import {QuickToggle, SystemIndicator} from 'resource:///org/gnome/shell/ui/quickSettings.js'
import type {Part} from '../shell/Part.js'

const ICON = Gio.icon_new_for_string('computer-symbolic')

// NOTE: the lock lasts as long as `cat` runs, so it ends by itself should the desktop stop.
const LOCK = ['systemd-inhibit', '--what=idle:sleep:handle-lid-switch', '--who=Desk Tweaks', '--why=Keep awake is on', '--mode=block', 'cat']

/** A button in the quick settings. While it is on, the laptop does not sleep, even with the lid closed. */
export class KeepAwake implements Part {
  readonly #indicator = new SystemIndicator()
  readonly #toggle = new QuickToggle({title: 'Keep awake', subtitle: 'Off', gicon: ICON, toggleMode: true})
  #lock: Gio.Subprocess | null = null

  constructor() {
    this.#toggle.connect('notify::checked', () => this.#follow())
    const mark = this.#indicator._addIndicator()
    mark.gicon = ICON
    this.#toggle.bind_property('checked', mark, 'visible', GObject.BindingFlags.SYNC_CREATE)
    this.#indicator.quickSettingsItems.push(this.#toggle)
    Main.panel.statusArea.quickSettings.addExternalIndicator(this.#indicator)
  }

  destroy(): void {
    this.#release()
    this.#toggle.destroy()
    this.#indicator.destroy()
  }

  #follow(): void {
    const isOn = this.#toggle.checked
    this.#toggle.subtitle = isOn ? 'Laptop stays on' : 'Off'
    if (!isOn) return this.#release()
    try {
      this.#lock ??= Gio.Subprocess.new(LOCK, Gio.SubprocessFlags.STDIN_PIPE | Gio.SubprocessFlags.STDOUT_SILENCE)
    } catch (error) {
      console.error('Desk Tweaks could not keep the laptop awake:', error)
      this.#toggle.checked = false
    }
  }

  #release(): void {
    this.#lock?.get_stdin_pipe()?.close(null)
    this.#lock = null
  }
}
