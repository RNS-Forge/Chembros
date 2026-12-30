/**
 * Shared, dependency-free rich text utilities (safe for both SSR and browser).
 * Stores clean, minimal HTML in `products.description` and strictly sanitizes
 * all tags/attributes before rendering.
 */

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'div',
  'strong',
  'b',
  'em',
  'i',
  'u',
  'ul',
  'ol',
  'li',
  'h3',
  'h4',
])

const VOID_TAGS = new Set(['br'])

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Normalizes and strictly sanitizes HTML from the admin rich-text editor or pasted docs.
 * - Drops dangerous elements (<script>, <style>, <iframe>, <object>, <embed>) AND their contents.
 * - Strips ALL HTML attributes (no style, class, onclick, onerror, href, etc.).
 * - Keeps only safe formatting tags: bold, italic, underline, lists, paragraphs, line breaks.
 * - Returns '' when the content is visually empty (e.g. "<p><br></p>").
 */
export function sanitizeRichTextHtml(raw?: string | null): string {
  if (!raw) return ''
  let input = String(raw)

  // Drop dangerous blocks along with their inner contents
  input = input.replace(
    /<\s*(script|style|iframe|object|embed|noscript|svg|math)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
    ''
  )

  // Tokenize tags vs text nodes and emit strictly bare allowed tags
  const parts: string[] = []
  const tagRegex = /<\/?\s*([a-zA-Z0-9]+)(?:\s[^>]*)?\/?>/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = tagRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      parts.push(input.slice(lastIndex, match.index))
    }

    const fullTag = match[0]
    const rawName = match[1].toLowerCase()
    const isClosing = /^<\s*\//.test(fullTag)

    if (ALLOWED_TAGS.has(rawName)) {
      if (VOID_TAGS.has(rawName)) {
        if (!isClosing) parts.push(`<${rawName}>`)
      } else {
        // Normalize <b> -> <strong>, <i> -> <em> for clean semantic HTML
        const tagName =
          rawName === 'b' ? 'strong' : rawName === 'i' ? 'em' : rawName
        parts.push(isClosing ? `</${tagName}>` : `<${tagName}>`)
      }
    }

    lastIndex = match.index + fullTag.length
  }

  if (lastIndex < input.length) {
    parts.push(input.slice(lastIndex))
  }

  const cleaned = parts.join('').trim()
  return stripRichTextHtml(cleaned) ? cleaned : ''
}

/**
 * Formats a product description safely for rendering via `dangerouslySetInnerHTML`.
 * - Backward-compatible with legacy plain-text descriptions (preserves line breaks).
 * - Sanitizes rich HTML descriptions strictly.
 */
export function formatRichTextForDisplay(raw?: string | null): string {
  if (!raw) return ''
  const str = String(raw)
  const hasHtmlTag = /<\/?\s*[a-zA-Z][a-zA-Z0-9]*(?:\s[^>]*)?\/?>/.test(str)

  if (!hasHtmlTag) {
    return escapeHtml(str).replace(/\r?\n/g, '<br>')
  }

  return sanitizeRichTextHtml(str)
}

/**
 * Converts HTML or plain-text description into readable single-line/plain text
 * for SEO meta tags, JSON-LD, admin table previews, and search filters.
 */
export function stripRichTextHtml(raw?: string | null): string {
  if (!raw) return ''
  return String(raw)
    .replace(/<\s*(script|style)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, ' ')
    .replace(/<\s*br\s*\/?>/gi, ' ')
    .replace(/<\/\s*(p|div|li|h3|h4|ul|ol)\s*>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
}
