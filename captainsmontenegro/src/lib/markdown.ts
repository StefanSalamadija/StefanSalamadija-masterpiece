import { marked } from 'marked';

/** Render Markdown written by editors in the CMS. Editors are trusted; raw HTML passes through. */
export function renderMd(md: string): string {
  return marked.parse(md ?? '', { gfm: true, breaks: true, async: false });
}
