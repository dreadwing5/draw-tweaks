import Clutter from 'gi://Clutter'
import Gio from 'gi://Gio'
import St from 'gi://St'
import * as Main from 'resource:///org/gnome/shell/ui/main.js'
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js'
import {ADDON, ADDON_PAGE, drawer, hex, isInstalled, toolIcon} from './addon.js'
import type {Area, Drawer} from './addon.js'
import {ERASER} from './icons.js'
import type {Session} from './Session.js'

/** The first palette of the add-on is this long, and fills one row. */
const COLOURS = 9
const ICON_SIZE = 20
const PEN = 0

/** Name, number and picture of each tool, as the add-on knows them. */
const TOOLS = [
  ['Pen', PEN, 'tool-none-symbolic'],
  ['Highlighter', 10, 'tool-highlighter-symbolic'],
  ['Arrow', 8, 'tool-arrow-symbolic'],
  ['Line', 1, 'tool-line-symbolic'],
  ['Rectangle', 3, 'tool-rectangle-symbolic'],
  ['Circle', 2, 'tool-ellipse-symbolic'],
  ['Laser pointer', 9, 'tool-laser-symbolic'],
] as const

const WIDTHS = [['Thin', 3], ['Medium', 6], ['Thick', 14]] as const

/** What the menu needs from the pencil it belongs to. */
export interface Owner {
  readonly session: Session | null
  /** Closes the menu, starts drawing if needed, then makes the change. */
  apply(change: (session: Session) => void): void
  snip(): void
}

/** `HotPink` becomes `Hot pink`. */
function colourName(name: string): string {
  const words = name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

const marked = (style: string, isCurrent: boolean): string => `draw-tweaks-${style}${isCurrent ? ' draw-tweaks-current' : ''}`

/** Colours, tools and thickness, and what can be done with a drawing. */
export class PencilMenu {
  readonly #menu: PopupMenu.PopupMenu
  readonly #settings: Gio.Settings
  readonly #owner: Owner
  readonly #tip = new St.Label({style_class: 'dash-label draw-tweaks-tip', visible: false})

  constructor(menu: PopupMenu.PopupMenu, settings: Gio.Settings, owner: Owner) {
    this.#menu = menu
    this.#settings = settings
    this.#owner = owner
    Main.uiGroup.add_child(this.#tip)
    this.fill()
  }

  fill(): void {
    this.#menu.removeAll()
    const found = drawer()
    if (!found) return this.#offerAddon()
    const area = this.#owner.session?.area ?? found.areas[Main.layoutManager.primaryIndex]
    if (!area) return
    this.#addColours(area)
    this.#addTools()
    this.#addWidths(area)
    this.#menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem())
    this.#addActions(found)
  }

  hideTip(): void {
    this.#tip.hide()
  }

  destroy(): void {
    this.#tip.destroy()
  }

  #offerAddon(): void {
    if (isInstalled()) this.#menu.addAction('Turn on the Draw On Gnome add-on', () => void Main.extensionManager.enableExtension(ADDON))
    else this.#menu.addAction('Get the Draw On Gnome add-on', () => void Gio.AppInfo.launch_default_for_uri(ADDON_PAGE, null))
  }

  #addColours(area: Area): void {
    const current = area.currentColor.to_string()
    this.#addRow(area.colors.slice(0, COLOURS).map((colour, i) => this.#button(colourName(String(colour)), {
      style_class: marked('colour', colour.to_string() === current),
      style: `background-color: ${hex(colour)};`,
    }, session => {
      session.isErasing = false
      session.area.selectColor(i)
    })))
  }

  #addTools(): void {
    const {session} = this.#owner
    const tools = TOOLS.map(([name, tool, icon]) => this.#button(name, {
      style_class: marked('tool', !!session && !session.isErasing && session.area.currentTool === tool),
      child: new St.Icon({gicon: Gio.icon_new_for_string(toolIcon(icon)), icon_size: ICON_SIZE}),
    }, chosen => {
      chosen.isErasing = false
      chosen.area.selectTool(tool)
    }))
    const eraser = this.#button('Eraser', {
      style_class: marked('tool', !!session?.isErasing),
      child: new St.Icon({gicon: ERASER, icon_size: ICON_SIZE}),
    }, chosen => {
      chosen.area.selectTool(PEN)
      chosen.isErasing = true
    })
    this.#addRow([...tools, eraser])
  }

  #addWidths({currentLineWidth}: Area): void {
    this.#addRow(WIDTHS.map(([name, width]) => this.#button(name, {
      style_class: marked('width', currentLineWidth === width),
      label: name,
    }, ({area}) => area.incrementLineWidth(width - area.currentLineWidth))))
  }

  #addActions(found: Drawer): void {
    const {session} = this.#owner
    const fade = new PopupMenu.PopupSwitchMenuItem('Fade away after a few seconds', this.#settings.get_boolean('drawings-fade'))
    fade.connect('toggled', (_item, isOn) => void this.#settings.set_boolean('drawings-fade', isOn))
    this.#menu.addMenuItem(fade)
    this.#menu.addAction('Take a screenshot', () => this.#owner.snip())
    this.#menu.addAction('Undo', () => session?.area.undo())
    this.#menu.addAction('Clear all', () => found.eraseDrawings())
    this.#menu.addAction(session ? 'Stop drawing' : 'Start drawing', () => found.toggleDrawing())
  }

  #addRow(buttons: readonly St.Button[]): void {
    const item = new PopupMenu.PopupBaseMenuItem({reactive: false, can_focus: false})
    const row = new St.BoxLayout({style_class: 'draw-tweaks-row', x_expand: true, x_align: Clutter.ActorAlign.CENTER})
    for (const button of buttons) row.add_child(button)
    item.add_child(row)
    this.#menu.addMenuItem(item)
  }

  #button(name: string, look: Partial<St.Button.ConstructorProps>, change: (session: Session) => void): St.Button {
    const button = new St.Button({can_focus: true, accessible_name: name, ...look})
    button.connect('clicked', () => this.#owner.apply(change))
    if (!look.label) button.connect('notify::hover', () => this.#showTip(button))
    return button
  }

  /** Names a button without words, just under it. */
  #showTip(button: St.Button): void {
    this.#tip.visible = button.hover
    const monitor = Main.layoutManager.primaryMonitor
    if (!button.hover || !monitor) return
    this.#tip.text = button.accessible_name
    Main.uiGroup.set_child_above_sibling(this.#tip, null)
    const [x, y] = button.get_transformed_position()
    const [, width] = this.#tip.get_preferred_width(-1)
    const farthest = monitor.x + monitor.width - width
    this.#tip.set_position(Math.round(Math.min(x + button.width / 2 - width / 2, farthest)), Math.round(y + button.height))
  }
}
