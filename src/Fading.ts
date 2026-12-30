/** How long a finished drawing stays as it is, in milliseconds. */
export const STAY_MS = 3000
/** How long it then takes to go. */
export const FADE_MS = 1200

/** When each drawing began to wait, and so how much of it is left to see. */
export class Fading<Drawing extends object> {
  readonly #since = new Map<Drawing, number>()
  #pausedAt: number | null = null

  /** Takes in new drawings and forgets those that are gone. */
  follow(drawings: readonly Drawing[], now: number): void {
    const kept = new Set(drawings)
    for (const drawing of this.#since.keys()) if (!kept.has(drawing)) this.#since.delete(drawing)
    for (const drawing of drawings) if (!this.#since.has(drawing)) this.#since.set(drawing, now)
  }

  /** From 1, all there, to 0, gone. It goes slowly at first and at the end. */
  strength(drawing: Drawing, now: number): number {
    const since = this.#since.get(drawing) ?? now
    const share = Math.min(1, Math.max(0, (now - since - STAY_MS) / FADE_MS))
    return 1 - share * share * (3 - 2 * share)
  }

  /** The time until something has to change, or null with nothing left to fade. */
  wait(now: number): number | null {
    if (!this.#since.size) return null
    return Math.max(0, Math.min(...this.#since.values()) + STAY_MS - now)
  }

  get isPaused(): boolean {
    return this.#pausedAt !== null
  }

  pause(now: number): void {
    this.#pausedAt ??= now
  }

  /** Goes on where it stopped, as if no time had passed. */
  resume(now: number): void {
    if (this.#pausedAt === null) return
    const missed = now - this.#pausedAt
    this.#pausedAt = null
    for (const [drawing, since] of this.#since) this.#since.set(drawing, since + missed)
  }
}

/** Drops what has faded. An eraser stroke stays while anything under it does, or what it erased would come back. */
export function remaining<Drawing extends {readonly eraser: boolean}>(drawings: readonly Drawing[], isGone: (drawing: Drawing) => boolean): Drawing[] {
  const left: Drawing[] = []
  for (const drawing of drawings) if (drawing.eraser ? left.length : !isGone(drawing)) left.push(drawing)
  return left
}
