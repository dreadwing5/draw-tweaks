/** GNOME's own area picker, which the published types leave out. */
declare module 'resource:///org/gnome/shell/ui/screenshot.js' {
  export class SelectArea {
    selectAsync(): Promise<{readonly x: number, readonly y: number, readonly width: number, readonly height: number}>
  }
}
