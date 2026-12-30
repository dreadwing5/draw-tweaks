import Clutter from 'gi://Clutter'
import type Gio from 'gi://Gio'
import St from 'gi://St'
import * as BoxPointer from 'resource:///org/gnome/shell/ui/boxpointer.js'
import * as Main from 'resource:///org/gnome/shell/ui/main.js'
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js'
import type {PopupMenu} from 'resource:///org/gnome/shell/ui/popupMenu.js'
import {snip} from '../screenshot/snip.js'
import {Later} from '../shell/Later.js'
import type {Part} from '../shell/Part.js'
import {ADDON, drawer, hex} from './addon.js'
import type {Drawer} from './addon.js'
import {ERASER, PENCIL} from './icons.js'
import {PencilMenu} from './PencilMenu.js'
import {Session} from './Session.js'

const {EVENT_PROPAGATE, EVENT_STOP, EventType} = Clutter

/** The published types leave the signals of a menu out. */
type MenuSignals = {'open-state-changed': [isOpen: boolean]}

/** The pencil in the top bar. A click starts drawing, the next one opens the menu, and a right click always opens it. */
export class Pencil implements Part {
  readonly #settings: Gio.Settings
  readonly #button = new PanelMenu.Button(.5, 'Draw on the screen')
  readonly #icon = new St.Icon({gicon: PENCIL, style_class: 'system-status-icon'})
  readonly #menu: PopupMenu<MenuSignals>
  readonly #choices: PencilMenu
  readonly #later = new Later()
  readonly #stopListening: () => void
  #session: Session | null = null
  #heard: Drawer['indicator'] = null
  /** Whether the click under way began on the pencil. */
  #isPressed = false

  constructor(settings: Gio.Settings) {
    this.#settings = settings
    this.#button.add_child(this.#icon)
    this.#menu = this.#button.menu as PopupMenu<MenuSignals>
    const pencil = this
    this.#choices = new PencilMenu(this.#menu, settings, {
      get session() {
        return pencil.#session
      },
      apply: change => this.#apply(change),
      snip: () => this.#later.run(() => void this.snip()),
    })
    this.#menu.connect('open-state-changed', (_menu, isOpen) => {
      if (isOpen) this.#onOpen()
      else this.#onClose()
      return undefined
    })
    this.#button.connect('event', (_button: Clutter.Actor, event: Clutter.Event) => this.#onEvent(event))
    this.#stopListening = this.#listen()
    this.#hear()
    this.#showUnlessLocked()
    Main.panel.addToStatusArea('desk-tweaks-pencil', this.#button, 1, 'right')
  }

  /** Copies part of the screen. The drawings belong to the picture, so they do not fade meanwhile. */
  snip(): Promise<void> {
    return this.#session ? this.#session.hold(snip) : snip()
  }

  destroy(): void {
    this.#stopListening()
    this.#later.destroy()
    this.#session?.destroy()
    this.#session = null
    if (this.#heard) Reflect.deleteProperty(this.#heard, 'sync')
    this.#choices.destroy()
    this.#button.destroy()
  }

  #listen(): () => void {
    const {extensionManager, sessionMode} = Main
    const added = extensionManager.connect('extension-state-changed', (_manager: unknown, {uuid}: {uuid: string}) => {
      if (uuid === ADDON) this.#hear()
    })
    const locked = sessionMode.connect('updated', () => this.#showUnlessLocked())
    const fades = this.#settings.connect('changed::drawings-fade', () => this.#syncFading())
    return () => {
      extensionManager.disconnect(added)
      sessionMode.disconnect(locked)
      this.#settings.disconnect(fades)
    }
  }

  #showUnlessLocked(): void {
    this.#button.visible = !Main.sessionMode.isLocked
  }

  /** Follows the drawing, also when it is started or ended with the add-on's own keys. */
  #hear(): void {
    const indicator = drawer()?.indicator ?? null
    if (indicator !== this.#heard) {
      this.#heard = indicator
      // NOTE: the add-on has no signal for this, but tells its own icon each time.
      if (indicator) indicator.sync = () => this.#follow()
    }
    this.#follow()
  }

  #follow(): void {
    this.#session?.destroy()
    const area = drawer()?.activeArea
    this.#session = area ? new Session(area, event => this.#takes(event)) : null
    this.#isPressed = false
    this.#syncFading()
    this.#syncIcon()
  }

  #syncFading(): void {
    this.#session?.setFading(this.#settings.get_boolean('drawings-fade'))
  }

  #syncIcon(): void {
    const session = this.#session
    this.#icon.gicon = session?.isErasing ? ERASER : PENCIL
    this.#icon.style = session ? `color: ${hex(session.area.currentColor)};` : ''
    if (session) this.#button.add_style_pseudo_class('checked')
    else this.#button.remove_style_pseudo_class('checked')
  }

  #covers(x: number, y: number): boolean {
    const [left, top] = this.#button.get_transformed_position()
    const [width, height] = this.#button.get_transformed_size()
    return x >= left && x < left + width && y >= top && y < top + height
  }

  /** Picks the clicks on the pencil out of those that the drawing would take. */
  #takes(event: Clutter.Event): boolean {
    const type = event.type()
    if (type === EventType.BUTTON_PRESS) return this.#isPressed = this.#covers(...event.get_coords())
    if (type !== EventType.BUTTON_RELEASE || !this.#isPressed) return false
    this.#isPressed = false
    this.#later.run(() => this.#menu.open(true))
    return true
  }

  #onEvent(event: Clutter.Event): boolean {
    const type = event.type()
    if (type === EventType.BUTTON_PRESS || type === EventType.TOUCH_BEGIN) return EVENT_STOP
    if (type !== EventType.BUTTON_RELEASE && type !== EventType.TOUCH_END) return EVENT_PROPAGATE
    const isRight = type === EventType.BUTTON_RELEASE && event.get_button() === Clutter.BUTTON_SECONDARY
    this.#later.run(() => {
      const found = drawer()
      if (isRight || this.#session || !found) this.#menu.toggle()
      else found.toggleDrawing()
    })
    return EVENT_STOP
  }

  #onOpen(): void {
    this.#choices.fill()
    // NOTE: the drawing covers the whole screen, so the menu has to go above it.
    Main.uiGroup.set_child_above_sibling(this.#menu.actor, null)
    this.#session?.area.setPointerCursor('DEFAULT')
  }

  #onClose(): void {
    this.#choices.hideTip()
    const area = this.#session?.area
    if (!area) return
    area.updatePointerCursor()
    area.grab_key_focus()
    this.#drawFromPress()
  }

  /** A press beside the open menu closes it, and begins the stroke that was meant. */
  #drawFromPress(): void {
    const event = Clutter.get_current_event()
    if (event?.type() !== EventType.BUTTON_PRESS || event.get_button() !== Clutter.BUTTON_PRIMARY) return
    const [x, y] = event.get_coords()
    if (this.#covers(x, y)) return
    const device = event.get_device() ?? event.get_source_device()
    this.#later.run(() => {
      const [, , held] = global.get_pointer()
      const area = this.#session?.area
      if (held & Clutter.ModifierType.BUTTON1_MASK && area && !area.hasManipulationTool) area._startDrawing(x, y, false, device)
    })
  }

  #apply(change: (session: Session) => void): void {
    this.#menu.close(BoxPointer.PopupAnimation.NONE as unknown as boolean)
    this.#later.run(() => {
      if (!this.#session) drawer()?.toggleDrawing()
      if (this.#session) change(this.#session)
      this.#syncIcon()
    })
  }
}
