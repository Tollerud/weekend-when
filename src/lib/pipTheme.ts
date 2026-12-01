/**
 * The mini window (Document Picture-in-Picture) is a separate document, so it has none of the
 * page's CSS. Copy the page's stylesheets and <html> classes into it, so it uses the Tollerud
 * Theme tokens and fonts from globals.css instead of a second copy of the palette.
 */
export function adoptPageStyles(target: Window) {
  const doc = target.document
  doc.documentElement.className = document.documentElement.className
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const style = doc.createElement('style')
      style.textContent = Array.from(sheet.cssRules)
        .map((rule) => rule.cssText)
        .join('\n')
      doc.head.appendChild(style)
    } catch {
      // A cross-origin sheet can't be read; link it instead.
      if (sheet.href) {
        const link = doc.createElement('link')
        link.rel = 'stylesheet'
        link.href = sheet.href
        doc.head.appendChild(link)
      }
    }
  }
}

/** Light or dark, the same way the page does it: the `dark` class on <html>. */
export function setMiniWindowDark(target: Window, dark: boolean) {
  target.document.documentElement.classList.toggle('dark', dark)
}
