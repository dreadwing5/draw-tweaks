import type Clutter from 'gi://Clutter'
import * as Main from 'resource:///org/gnome/shell/ui/main.js'

export const ADDON = 'draw-on-gnome@daveprowse.github.io'
export const ADDON_PAGE = 'https://github.com/daveprowse/Draw-On-Gnome'

export interface Colour {
  alpha: number
  copy(): Colour
  to_string(): string
}

export interface Drawing {
  color?: Colour
  readonly eraser: boolean
}

/** The part of Draw On Gnome's drawing area that is used here. One covers each screen. */
export interface Area extends Clutter.Actor {
  elements: Drawing[]
  readonly colors: readonly Colour[]
  readonly currentColor: Colour
  readonly currentTool: number
  currentLineWidth: number
  readonly hasManipulationTool: boolean
  selectColor(index: number): void
  selectTool(tool: number): void
  incrementLineWidth(by: number): void
  undo(): void
  setPointerCursor(name: string): void
  updatePointerCursor(): void
  _redisplay(): void
  _startDrawing(x: number, y: number, isErasing: boolean, device: Clutter.InputDevice | null): void
}

/** The part of Draw On Gnome itself that is used here. */
export interface Drawer {
  readonly areas: readonly Area[]
  /** The area being drawn on, or null while drawing is off. */
  readonly activeArea: Area | null
  readonly indicator: {sync(isDrawing: boolean): void} | null
  toggleDrawing(): void
  eraseDrawings(): void
}

const found = () => Main.extensionManager.lookup(ADDON) as {readonly path: string, readonly stateObj?: {readonly areaManager?: Drawer | null}} | undefined

export const isInstalled = (): boolean => !!found()

/** Draw On Gnome, or null while it is missing or turned off. */
export const drawer = (): Drawer | null => found()?.stateObj?.areaManager ?? null

export const toolIcon = (name: string): string => `${found()?.path}/data/icons/${name}.svg`

/** As the style sheet wants it, without the transparency at the end. */
export const hex = (colour: Colour): string => colour.to_string().slice(0, 7)
