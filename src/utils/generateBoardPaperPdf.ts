import type { BoardExamContentSection, BoardExamItem } from '../types/coaching';

const PAGE_WIDTH = 1240;
const PAGE_HEIGHT = 1754;
const BOTTOM_SAFE_Y = 1580;

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
  }
  return currentY;
}

function measureWrappedHeight(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let lines = 1;

  for (let i = 0; i < words.length; i += 1) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines += 1;
      line = words[i];
    } else {
      line = testLine;
    }
  }
  return lines * lineHeight;
}

function escapePdfLiteral(value: string): string {
  const ascii = value.replace(/[^\x20-\x7E]/g, '?');
  return ascii.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function buildPdfFromJpegPages(
  pageJpegs: Uint8Array[],
  widthPx: number,
  heightPx: number,
  title: string
): Uint8Array {
  const encoder = new TextEncoder();
  const pageWidthPt = 595.28;
  const pageHeightPt = 841.89;

  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let totalLength = 0;

  const pushStr = (s: string) => {
    const bytes = encoder.encode(s);
    chunks.push(bytes);
    totalLength += bytes.length;
  };

  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    totalLength += b.length;
  };

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  offsets.push(totalLength);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  const pageCount = pageJpegs.length;
  const pageObjectIds: number[] = [];
  for (let i = 0; i < pageCount; i += 1) {
    pageObjectIds.push(4 + i * 3);
  }

  offsets.push(totalLength);
  pushStr(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjectIds
      .map((id) => `${id} 0 R`)
      .join(' ')}] /Count ${pageCount} >>\nendobj\n`
  );

  offsets.push(totalLength);
  pushStr(
    `3 0 obj\n<< /Title (${escapePdfLiteral(title)}) /Author (Special English Coaching Centre) >>\nendobj\n`
  );

  for (let i = 0; i < pageCount; i += 1) {
    const pageObjId = 4 + i * 3;
    const contentObjId = 5 + i * 3;
    const imageObjId = 6 + i * 3;
    const jpegBytes = pageJpegs[i];

    offsets.push(totalLength);
    pushStr(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt.toFixed(
        2
      )} ${pageHeightPt.toFixed(
        2
      )}] /Resources << /XObject << /Im${i} ${imageObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );

    const contentStream = `q\n${pageWidthPt.toFixed(2)} 0 0 ${pageHeightPt.toFixed(
      2
    )} 0 0 cm\n/Im${i} Do\nQ\n`;
    offsets.push(totalLength);
    pushStr(
      `${contentObjId} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
    );

    offsets.push(totalLength);
    pushStr(
      `${imageObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${widthPx} /Height ${heightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
    );
    pushBytes(jpegBytes);
    pushStr('\nendstream\nendobj\n');
  }

  const xrefStart = totalLength;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    const padded = String(offsets[i]).padStart(10, '0');
    pushStr(`${padded} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
  );

  const output = new Uint8Array(totalLength);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  return output;
}

function createA4Canvas(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas for PDF generation.');
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
  return { canvas, ctx };
}

function canvasToJpegBytes(canvas: HTMLCanvasElement): Uint8Array {
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const base64 = dataUrl.split(',')[1];
  const rawBinary = atob(base64);
  const jpegBytes = new Uint8Array(rawBinary.length);
  for (let i = 0; i < rawBinary.length; i += 1) {
    jpegBytes[i] = rawBinary.charCodeAt(i);
  }
  return jpegBytes;
}

function triggerFileDownload(href: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function downloadBoardPaperPdf(
  item: BoardExamItem,
  kind: 'question' | 'solution'
): Promise<void> {
  const safeSubject = item.subjectName.replace(/[^a-zA-Z0-9]+/g, '_');
  const defaultFileName = `${item.level}_${safeSubject}_${item.board}_${item.year}_${kind === 'question' ? 'Question' : 'Solution'}.pdf`;

  const uploadedDataUrl =
    kind === 'question' ? item.questionPdfDataUrl : item.solutionPdfDataUrl;
  const uploadedName =
    kind === 'question' ? item.questionPdfName : item.solutionPdfName;

  if (uploadedDataUrl) {
    triggerFileDownload(uploadedDataUrl, uploadedName || defaultFileName);
    return;
  }

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const rawText =
    kind === 'question' ? item.questionText?.trim() : item.solutionText?.trim();
  const rawLink =
    kind === 'question' ? item.questionLink?.trim() : item.solutionLink?.trim();

  const textLines = rawText
    ? rawText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

  const existingSections =
    kind === 'question' ? item.questionSections : item.solutionSections;

  const sections: BoardExamContentSection[] =
    textLines.length > 0
      ? [
          {
            heading:
              kind === 'question'
                ? 'Board Question Paper'
                : 'Board Exam Solution',
            items: rawLink
              ? [...textLines, `Reference Link: ${rawLink}`]
              : textLines,
          },
        ]
      : existingSections && existingSections.length > 0
        ? existingSections
        : [
            {
              heading:
                kind === 'question'
                  ? 'Board Question Paper'
                  : 'Board Exam Solution',
              items: rawLink
                ? [
                    `${item.level} ${item.subjectName} (${item.subjectCode}) — ${item.board} Board ${item.year}.`,
                    `Resource URL: ${rawLink}`,
                  ]
                : [
                    `${item.level} ${item.subjectName} (${item.subjectCode}) — ${item.board} Board ${item.year}.`,
                  ],
            },
          ];

  const pages: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }[] = [];
  let current = createA4Canvas();
  pages.push(current);

  const ctx0 = current.ctx;
  ctx0.fillStyle = '#111113';
  ctx0.fillRect(0, 0, PAGE_WIDTH, 180);
  ctx0.fillStyle = '#F59E0B';
  ctx0.fillRect(0, 180, PAGE_WIDTH, 8);

  ctx0.fillStyle = '#FFFFFF';
  ctx0.font = 'bold 34px "Oswald", "Hind Siliguri", sans-serif';
  ctx0.fillText('SPECIAL ENGLISH COACHING CENTRE', 70, 72);

  ctx0.fillStyle = '#F59E0B';
  ctx0.font = 'bold 22px "Hind Siliguri", sans-serif';
  ctx0.fillText(
    `${item.level} - ${item.subjectName} (${kind === 'question' ? 'Board Question Paper' : 'Board Solution'})`,
    70,
    114
  );

  ctx0.fillStyle = '#D4D4D8';
  ctx0.font = '500 18px "Hind Siliguri", sans-serif';
  ctx0.fillText(
    `চতুর বাড়িয়া বাজার, শালিখা - মাগুরা · মোবাইল: 01571236697`,
    70,
    154
  );

  let y = 240;
  ctx0.fillStyle = '#F8FAFC';
  ctx0.fillRect(70, y - 28, 1100, 66);
  ctx0.strokeStyle = '#E2E8F0';
  ctx0.lineWidth = 2;
  ctx0.strokeRect(70, y - 28, 1100, 66);

  ctx0.fillStyle = '#0F172A';
  ctx0.font = 'bold 22px "Hind Siliguri", sans-serif';
  ctx0.fillText(
    `Board: ${item.board} Board   ·   Year: ${item.year}   ·   Subject Code: ${item.subjectCode}`,
    90,
    y + 12
  );

  y += 74;
  ctx0.fillStyle = '#043628';
  ctx0.font = 'bold 28px "Hind Siliguri", sans-serif';
  ctx0.fillText(
    item.examTitle || `${item.level} Examination ${item.year} — ${item.board} Board`,
    70,
    y
  );

  if (item.marksAndTime) {
    y += 38;
    ctx0.fillStyle = '#B45309';
    ctx0.font = 'bold 19px "Hind Siliguri", sans-serif';
    ctx0.fillText(item.marksAndTime, 70, y);
  }

  y += 46;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > BOTTOM_SAFE_Y) {
      current = createA4Canvas();
      pages.push(current);
      current.ctx.fillStyle = '#111113';
      current.ctx.fillRect(0, 0, PAGE_WIDTH, 96);
      current.ctx.fillStyle = '#F59E0B';
      current.ctx.fillRect(0, 96, PAGE_WIDTH, 5);
      current.ctx.fillStyle = '#FFFFFF';
      current.ctx.font = 'bold 24px "Oswald", "Hind Siliguri", sans-serif';
      current.ctx.fillText(
        `${item.level} ${item.subjectName} — ${item.board} ${item.year} (Page ${pages.length})`,
        70,
        60
      );
      y = 156;
    }
  };

  sections.forEach((sec) => {
    ensureSpace(110);
    current.ctx.fillStyle = '#111113';
    current.ctx.fillRect(70, y - 28, 1100, 44);
    current.ctx.fillStyle = '#F59E0B';
    current.ctx.font = 'bold 21px "Hind Siliguri", sans-serif';
    current.ctx.fillText(sec.heading, 90, y + 2);
    y += 48;

    sec.items.forEach((lineItem) => {
      current.ctx.font = '500 20px "Hind Siliguri", sans-serif';
      const estimatedH = measureWrappedHeight(current.ctx, lineItem, 1060, 31);
      ensureSpace(estimatedH + 22);
      current.ctx.fillStyle = '#0F172A';
      y = wrapCanvasText(current.ctx, lineItem, 84, y, 1060, 31);
      y += 42;
    });

    y += 18;
  });

  pages.forEach((pageObj, idx) => {
    const pCtx = pageObj.ctx;
    pCtx.fillStyle = '#0F172A';
    pCtx.fillRect(0, PAGE_HEIGHT - 84, PAGE_WIDTH, 84);
    pCtx.fillStyle = '#F59E0B';
    pCtx.fillRect(0, PAGE_HEIGHT - 84, PAGE_WIDTH, 4);
    pCtx.fillStyle = '#F8FAFC';
    pCtx.font = '600 17px "Hind Siliguri", sans-serif';
    pCtx.fillText(
      `Special English Coaching Centre · ${item.level} ${item.subjectName} (${item.board} ${item.year}) · Page ${idx + 1}`,
      70,
      PAGE_HEIGHT - 36
    );
  });

  const pageJpegs = pages.map((p) => canvasToJpegBytes(p.canvas));
  const pdfBytes = buildPdfFromJpegPages(
    pageJpegs,
    PAGE_WIDTH,
    PAGE_HEIGHT,
    `${item.level} ${item.subjectName} ${item.board} ${item.year}`
  );

  const pdfBuffer = pdfBytes.buffer.slice(
    pdfBytes.byteOffset,
    pdfBytes.byteOffset + pdfBytes.byteLength
  ) as ArrayBuffer;
  const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);
  triggerFileDownload(blobUrl, defaultFileName);

  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 5000);
}
