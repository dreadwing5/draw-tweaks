import Gio from 'gi://Gio'
import GLib from 'gi://GLib'
import Shell from 'gi://Shell'
import St from 'gi://St'
import {SelectArea} from 'resource:///org/gnome/shell/ui/screenshot.js'

/** Smaller than this, in pixels, it was a click and not an area. */
const SMALLEST = 2

const isCancelled = (error: unknown): boolean =>
  error instanceof GLib.Error && error.matches(Gio.io_error_quark(), Gio.IOErrorEnum.CANCELLED)

async function copyArea(): Promise<void> {
  const {x, y, width, height} = await new SelectArea().selectAsync()
  if (width < SMALLEST || height < SMALLEST) return
  const picture = Gio.MemoryOutputStream.new_resizable()
  await new Promise<void>((done, failed) => {
    new Shell.Screenshot().screenshot_area(x, y, width, height, picture, (shot, result) => {
      try {
        shot!.screenshot_area_finish(result)
        done()
      } catch (error) {
        failed(error)
      }
    })
  })
  picture.close(null)
  St.Clipboard.get_default().set_content(St.ClipboardType.CLIPBOARD, 'image/png', picture.steal_as_bytes())
}

/** Copies the area that is dragged out, without saving a file. Esc cancels. */
export const snip = (): Promise<void> => copyArea().catch(error => {
  if (!isCancelled(error)) console.error('Draw Tweaks could not copy part of the screen:', error)
})
