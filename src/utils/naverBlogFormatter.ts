export type BlogBlockKind = 'h2' | 'h3' | 'p';

export interface ParsedBlogBlock {
  kind: BlogBlockKind;
  lines: string[];
  gapBefore: 0 | 1 | 2;
}

export interface FormattedBlogOutput {
  blocks: ParsedBlogBlock[];
  html: string;
  plainText: string;
}

export interface InlineTextSegment {
  text: string;
  bold: boolean;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Splits a single line into plain and **bold** inline segments.
 */
export function parseInlineBoldSegments(line: string): InlineTextSegment[] {
  const segments: InlineTextSegment[] = [];
  const regex = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: line.slice(lastIndex, match.index), bold: false });
    }
    if (match[1]) {
      segments.push({ text: match[1], bold: true });
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < line.length) {
    segments.push({ text: line.slice(lastIndex), bold: false });
  }

  return segments.length > 0 ? segments : [{ text: line, bold: false }];
}

function renderInlineBoldHtml(line: string): string {
  return parseInlineBoldSegments(line)
    .map((seg) =>
      seg.bold
        ? `<b style="font-weight: 700;">${escapeHtml(seg.text)}</b>`
        : escapeHtml(seg.text)
    )
    .join('');
}

function stripInlineBoldMarkers(line: string): string {
  return line.replace(/\*\*(.+?)\*\*/g, '$1');
}

function detectHeadingLine(line: string): { kind: BlogBlockKind; cleanText: string } {
  const trimmed = line.trim();
  // Naver Blog subheading: 🌙 ... (keeps moon icon) or ## ... or ■ ...
  if (/^🌙\s*/.test(trimmed)) {
    return { kind: 'h2', cleanText: stripInlineBoldMarkers(trimmed) };
  }
  if (/^##\s+/.test(trimmed)) {
    return {
      kind: 'h2',
      cleanText: stripInlineBoldMarkers(trimmed.replace(/^##\s+/, '').trim()),
    };
  }
  if (/^[■▣]\s*/.test(trimmed)) {
    return {
      kind: 'h2',
      cleanText: stripInlineBoldMarkers(trimmed.replace(/^[■▣]\s*/, '').trim()),
    };
  }
  // Sub-subheading: ### ... or ▸ ... (15px, Bold)
  if (/^###\s+/.test(trimmed)) {
    return {
      kind: 'h3',
      cleanText: stripInlineBoldMarkers(trimmed.replace(/^###\s+/, '').trim()),
    };
  }
  if (/^[▸▶]\s+/.test(trimmed)) {
    return {
      kind: 'h3',
      cleanText: stripInlineBoldMarkers(trimmed.replace(/^[▸▶]\s+/, '').trim()),
    };
  }
  return { kind: 'p', cleanText: trimmed };
}

/**
 * Parses blog structured text into Naver Blog SmartEditor ONE blocks:
 * - 소제목 (🌙 / ## / ■): 19px, Bold
 * - 소소제목 (### / ▸): 15px, Bold (same size as body, bold)
 * - 일반 본문: 15px, Regular (supports inline **강조** as 15px Bold)
 * - 소제목과 본문(또는 소소제목) 사이: 빈 줄 1줄
 * - 문단과 문단 사이: 빈 줄 2줄
 */
export function formatBlogTextForNaver(rawText: string): FormattedBlogOutput {
  const rawLines = rawText.replace(/\r\n/g, '\n').split('\n');

  interface RawChunk {
    kind: BlogBlockKind;
    lines: string[];
    hadBlankBefore: boolean;
  }

  const chunks: RawChunk[] = [];
  let sawBlank = false;

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      sawBlank = true;
      continue;
    }

    const { kind, cleanText } = detectHeadingLine(trimmed);
    if (kind === 'h2' || kind === 'h3') {
      chunks.push({
        kind,
        lines: [cleanText],
        hadBlankBefore: sawBlank,
      });
      sawBlank = false;
      continue;
    }

    const prev = chunks[chunks.length - 1];
    if (prev && prev.kind === 'p' && !sawBlank) {
      prev.lines.push(cleanText);
    } else {
      chunks.push({
        kind: 'p',
        lines: [cleanText],
        hadBlankBefore: sawBlank,
      });
    }
    sawBlank = false;
  }

  const blocks: ParsedBlogBlock[] = chunks.map((chunk, idx) => {
    if (idx === 0) {
      return { kind: chunk.kind, lines: chunk.lines, gapBefore: 0 };
    }
    const prev = chunks[idx - 1];

    // 소제목 아래 바로 오는 본문 또는 소소제목: 빈 줄 1줄
    if (prev.kind === 'h2') {
      return { kind: chunk.kind, lines: chunk.lines, gapBefore: 1 };
    }

    // 소소제목 아래 바로 붙은 본문: 바로 이어쓰기 (원본에 빈 줄이 있었다면 1줄)
    if (prev.kind === 'h3' && chunk.kind === 'p') {
      return {
        kind: chunk.kind,
        lines: chunk.lines,
        gapBefore: chunk.hadBlankBefore ? 1 : 0,
      };
    }

    // 문단과 문단 사이: 빈 줄 2줄
    return { kind: chunk.kind, lines: chunk.lines, gapBefore: 2 };
  });

  const emptyLineHtml = '<p style="font-size: 15px; line-height: 1.8; margin: 0;"><br></p>';
  const htmlParts: string[] = [];
  const plainParts: string[] = [];

  blocks.forEach((block, idx) => {
    if (idx > 0) {
      for (let g = 0; g < block.gapBefore; g += 1) {
        htmlParts.push(emptyLineHtml);
      }
      plainParts.push('\n'.repeat(block.gapBefore + 1));
    }

    if (block.kind === 'h2') {
      const text = block.lines.join(' ');
      htmlParts.push(
        `<p style="font-size: 19px; font-weight: 700; line-height: 1.65; color: #111111; margin: 0;"><span style="font-size: 19px; font-weight: 700;"><b>${escapeHtml(text)}</b></span></p>`
      );
      plainParts.push(text);
    } else if (block.kind === 'h3') {
      const text = block.lines.join(' ');
      htmlParts.push(
        `<p style="font-size: 15px; font-weight: 700; line-height: 1.8; color: #111111; margin: 0;"><span style="font-size: 15px; font-weight: 700;"><b>${escapeHtml(text)}</b></span></p>`
      );
      plainParts.push(text);
    } else {
      block.lines.forEach((line, lineIdx) => {
        htmlParts.push(
          `<p style="font-size: 15px; font-weight: 400; line-height: 1.8; color: #222222; margin: 0;"><span style="font-size: 15px; font-weight: 400;">${renderInlineBoldHtml(line)}</span></p>`
        );
        if (lineIdx > 0) plainParts.push('\n');
        plainParts.push(stripInlineBoldMarkers(line));
      });
    }
  });

  const html = `<div style="font-family: 'NanumBarunGothic', 'Malgun Gothic', sans-serif; color: #222222;">${htmlParts.join('')}</div>`;
  const plainText = plainParts.join('');

  return { blocks, html, plainText };
}

/**
 * Copies rich HTML + plain text to clipboard so pasting into Naver Blog SmartEditor ONE
 * preserves font sizes (19px / 15px), bold styling, inline **bold**, and exact 1-line / 2-line spacing.
 */
export async function copyFormattedBlogToClipboard(
  rawText: string,
  optionalTitle?: string
): Promise<{ ok: boolean; mode: 'rich' | 'plain' }> {
  const { html: bodyHtml, plainText: bodyPlain } = formatBlogTextForNaver(rawText);

  const trimmedTitle = optionalTitle?.trim();
  const html = trimmedTitle
    ? `<div style="font-family: 'NanumBarunGothic', 'Malgun Gothic', sans-serif; color: #222222;"><p style="font-size: 19px; font-weight: 700; line-height: 1.65; color: #111111; margin: 0;"><span style="font-size: 19px; font-weight: 700;"><b>${escapeHtml(trimmedTitle)}</b></span></p><p style="font-size: 15px; line-height: 1.8; margin: 0;"><br></p><p style="font-size: 15px; line-height: 1.8; margin: 0;"><br></p>${bodyHtml}</div>`
    : bodyHtml;

  const plainText = trimmedTitle ? `${trimmedTitle}\n\n\n${bodyPlain}` : bodyPlain;

  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.write === 'function' &&
      typeof ClipboardItem !== 'undefined'
    ) {
      const htmlBlob = new Blob([html], { type: 'text/html' });
      const textBlob = new Blob([plainText], { type: 'text/plain' });
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': htmlBlob,
          'text/plain': textBlob,
        }),
      ]);
      return { ok: true, mode: 'rich' };
    }
  } catch {
    // Fall through to execCommand fallback (handles iframe permissions)
  }

  try {
    const container = document.createElement('div');
    container.contentEditable = 'true';
    container.setAttribute('aria-hidden', 'true');
    container.style.position = 'fixed';
    container.style.left = '-99999px';
    container.style.top = '0';
    container.style.opacity = '0';
    container.style.pointerEvents = 'none';
    container.style.background = '#ffffff';
    container.innerHTML = html;
    document.body.appendChild(container);

    const range = document.createRange();
    range.selectNodeContents(container);
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }
    const copied = document.execCommand('copy');
    sel?.removeAllRanges();
    document.body.removeChild(container);
    if (copied) {
      return { ok: true, mode: 'rich' };
    }
  } catch {
    // Fall through to plain text
  }

  try {
    await navigator.clipboard.writeText(plainText);
    return { ok: true, mode: 'plain' };
  } catch {
    return { ok: false, mode: 'plain' };
  }
}
