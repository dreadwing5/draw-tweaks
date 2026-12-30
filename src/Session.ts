import Clutter from 'gi://Clutter'
import type {Area} from './addon.js'
import {Fader} from './Fader.js'

const ERASER_WIDTH = 40

/** One stretch of drawing, from the moment the area takes every click until it lets go. */
export class Session {
  readonly area: Area
  isErasing = false
  readonly #clicks: number
  #fader: Fader | null = null

  /** The area takes the clicks meant for the pencil too, so they are offered to `isTaken` first. */
  constructor(area: Area, isTaken: (event: Clutter.Event) => boolean) {
    this.area = area
    this.#clicks = area.connect('captured-event', (_area: Clutter.Actor, event: Clutter.Event) => isTaken(event) ? Clutter.EVENT_STOP : Clutter.EVENT_PROPAGATE)
    const start = area._startDrawing
    // NOTE: the add-on erases only while Shift is held, and with a line as thin as the pen.
    area._startDrawing = (x, y, isErasing, device) => {
      if (!this.isErasing) return start.call(area, x, y, isErasing, device)
      const width = area.currentLineWidth
      area.currentLineWidth = ERASER_WIDTH
      start.call(area, x, y, true, device)
      area.currentLineWidth = width
    }
  }

  setFading(isOn: boolean): void {
    if (isOn === !!this.#fader) return
    this.#fader?.destroy()
    this.#fader = isOn ? new Fader(this.area) : null
  }

  /** Holds the drawings as they are until the work is done. */
  async hold(work: () => Promise<void>): Promise<void> {
    this.#fader?.pause()
    await work()
    this.#fader?.resume()
  }

  destroy(): void {
    this.setFading(false)
    this.area.disconnect(this.#clicks)
    Reflect.deleteProperty(this.area, '_startDrawing')
  }
}
