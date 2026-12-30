import type Gio from 'gi://Gio'
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js'
import {KeepAwake} from './awake/KeepAwake.js'
import {Pencil} from './drawing/Pencil.js'
import {snip} from './screenshot/snip.js'
import {SnipShortcut} from './screenshot/SnipShortcut.js'
import type {Part} from './shell/Part.js'

export default class DeskTweaks extends Extension {
  /** The tweaks that are on, by the setting that turns each of them on and off. */
  readonly #parts = new Map<string, Part>()
  #settings: Gio.Settings | null = null
  #changes: number[] = []

  override enable(): void {
    const settings = this.getSettings()
    this.#settings = settings
    this.#follow(settings, 'pencil', () => new Pencil(settings))
    this.#follow(settings, 'keep-awake', () => new KeepAwake())
    this.#follow(settings, 'snip-shortcut', () => new SnipShortcut(settings, () => void this.#snip()))
  }

  override disable(): void {
    for (const change of this.#changes) this.#settings?.disconnect(change)
    for (const part of this.#parts.values()) part.destroy()
    this.#changes = []
    this.#parts.clear()
    this.#settings = null
  }

  /** Makes a tweak while its setting is on. */
  #follow(settings: Gio.Settings, key: string, make: () => Part): void {
    const sync = () => {
      this.#parts.get(key)?.destroy()
      this.#parts.delete(key)
      if (settings.get_boolean(key)) this.#parts.set(key, make())
    }
    this.#changes.push(settings.connect(`changed::${key}`, sync))
    sync()
  }

  #snip(): Promise<void> {
    const pencil = this.#parts.get('pencil')
    return pencil instanceof Pencil ? pencil.snip() : snip()
  }
}
