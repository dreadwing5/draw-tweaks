import GLib from 'gi://GLib'

/** Runs work once the current click has been dealt with, and drops what is still waiting when its owner goes. */
export class Later {
  readonly #waiting = new Set<number>()

  run(work: () => void): void {
    const id = GLib.idle_add(GLib.PRIORITY_DEFAULT, () => {
      this.#waiting.delete(id)
      work()
      return GLib.SOURCE_REMOVE
    })
    this.#waiting.add(id)
  }

  destroy(): void {
    for (const id of this.#waiting) GLib.source_remove(id)
    this.#waiting.clear()
  }
}
