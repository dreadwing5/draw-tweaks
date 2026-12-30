import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js'
import {Pencil} from './Pencil.js'

export default class DrawTweaks extends Extension {
  #pencil: Pencil | null = null

  override enable(): void {
    this.#pencil = new Pencil(this.getSettings())
  }

  override disable(): void {
    this.#pencil?.destroy()
    this.#pencil = null
  }
}
