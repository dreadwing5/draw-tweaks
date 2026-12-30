import Gio from 'gi://Gio'
import GLib from 'gi://GLib'

/** Whether something was given up on purpose, which is no reason to complain. */
export const isCancelled = (error: unknown): boolean =>
  error instanceof GLib.Error && error.matches(Gio.io_error_quark(), Gio.IOErrorEnum.CANCELLED)
