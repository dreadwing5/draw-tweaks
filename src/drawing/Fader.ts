import GLib from 'gi://GLib'
import type {Area, Colour, Drawing} from './addon.js'
import {Fading, remaining} from './domain/Fading.js'

const FRAME_MS = 16

const nowMs = (): number => GLib.get_monotonic_time() / 1000

/** Lets drawings fade out one by one, a few seconds after each is finished. */
export class Fader {
  readonly #area: Area
  readonly #fading = new Fading<Drawing>()
  /** The colours the drawings had before they began to fade. */
  readonly #colours = new Map<Drawing, Colour | undefined>()
  #timer = 0

  constructor(area: Area) {
    this.#area = area
    const redisplay = area._redisplay
    // NOTE: the add-on has no signal for a change, but calls this after each one.
    area._redisplay = () => {
      redisplay.call(area)
      this.#follow()
    }
    this.#follow()
  }

  pause(): void {
    this.#stop()
    this.#fading.pause(nowMs())
  }

  resume(): void {
    this.#fading.resume(nowMs())
    this.#schedule()
  }

  destroy(): void {
    this.#stop()
    for (const drawing of this.#colours.keys()) this.#restore(drawing)
    // NOTE: the add-on's own method, on the prototype, shows again.
    Reflect.deleteProperty(this.#area, '_redisplay')
    this.#area._redisplay()
  }

  #follow(): void {
    const {elements} = this.#area
    for (const drawing of this.#colours.keys()) if (!elements.includes(drawing)) this.#restore(drawing)
    for (const drawing of elements) if (!this.#colours.has(drawing)) this.#colours.set(drawing, drawing.color)
    this.#fading.follow(elements.filter(({eraser}) => !eraser), nowMs())
    this.#schedule()
  }

  /** Gives a drawing its colour back, as undo and redo may still show it. */
  #restore(drawing: Drawing): void {
    const colour = this.#colours.get(drawing)
    if (colour) drawing.color = colour
    this.#colours.delete(drawing)
  }

  #schedule(): void {
    if (this.#timer || this.#fading.isPaused || !this.#area.elements.length) return
    const wait = this.#fading.wait(nowMs()) ?? 0
    this.#timer = GLib.timeout_add(GLib.PRIORITY_DEFAULT, Math.max(FRAME_MS, wait), () => {
      this.#timer = 0
      this.#fade()
      return GLib.SOURCE_REMOVE
    })
  }

  #fade(): void {
    const now = nowMs()
    const left = remaining(this.#area.elements, drawing => !this.#fading.strength(drawing, now))
    for (const drawing of left) if (!drawing.eraser) this.#tint(drawing, this.#fading.strength(drawing, now))
    this.#area.elements = left
    this.#area._redisplay()
  }

  #tint(drawing: Drawing, strength: number): void {
    const colour = this.#colours.get(drawing)
    if (!colour || strength === 1) return
    drawing.color = colour.copy()
    drawing.color.alpha = Math.round(colour.alpha * strength)
  }

  #stop(): void {
    if (this.#timer) GLib.source_remove(this.#timer)
    this.#timer = 0
  }
}
