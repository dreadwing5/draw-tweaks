import Gio from 'gi://Gio'

export const PENCIL = Gio.icon_new_for_string('document-edit-symbolic')

// NOTE: most icon themes have no eraser, so this one comes with the add-on.
export const ERASER = new Gio.FileIcon({file: Gio.File.new_for_uri(import.meta.url).resolve_relative_path('../../icons/eraser-symbolic.svg')})
