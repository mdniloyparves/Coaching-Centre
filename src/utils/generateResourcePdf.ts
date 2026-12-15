import {
  ensureMinimumTenRules,
  type LectureResource,
} from '../constants/resourcesData';
import type { SecureWatermarkStamp } from '../types/coaching';

const PAGE_WIDTH = 1240;
const PAGE_HEIGHT = 1754;
const BOTTOM_SAFE_Y = 1560;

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

function escapePdfLiteral(value: string): string {
  // Keep ASCII printable characters cleanly escaped for PDF Info dictionary
  const ascii = value.replace(/[^\x20-\x7E]/g, '?');
  return ascii.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function buildPdfFromJpegPages(
  pageJpegs: Uint8Array[],
  widthPx: number,
  heightPx: number,
  watermark: SecureWatermarkStamp,
  resource: LectureResource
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

  // Object 1: Catalog
  offsets.push(totalLength);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // Object 2: Pages root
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

  // Object 3: Secure Info Metadata
  offsets.push(totalLength);
  pushStr(
    `3 0 obj\n<< /Title (${escapePdfLiteral(resource.chapterTag)}) /Author (Special English Coaching Centre) /Subject (${escapePdfLiteral(
      `Licensed Student Copy - ID:${watermark.studentId} Roll:${watermark.rollNo}`
    )}) /Keywords (${escapePdfLiteral(
      `StudentID=${watermark.studentId};Roll=${watermark.rollNo};Verify=${watermark.verificationCode}`
    )}) >>\nendobj\n`
  );

  // Per-page objects: Page (4+i*3), Content stream (5+i*3), Image XObject (6+i*3)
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

function drawSecureStudentWatermarkOverlay(
  ctx: CanvasRenderingContext2D,
  watermark: SecureWatermarkStamp,
  pageNumber: number
): void {
  const customBrandText =
    watermark.customText?.trim() || 'SPECIAL ENGLISH COACHING CENTRE';
  const baseOpacity = Math.max(
    0.03,
    Math.min(0.4, Number.isFinite(watermark.opacity) ? watermark.opacity : 0.11)
  );
  const secondaryOpacity = Math.max(0.02, Number((baseOpacity * 0.78).toFixed(3)));
  const marginOpacity = Math.min(0.65, Number((baseOpacity * 3.5).toFixed(2)));

  // 1. Diagonal repeating tamper-resistant watermark across page body
  ctx.save();
  ctx.translate(PAGE_WIDTH / 2, PAGE_HEIGHT / 2);
  ctx.rotate((-31 * Math.PI) / 180);
  ctx.textAlign = 'center';

  const primaryLabel = `${customBrandText}`;
  const secondaryLabel = `${watermark.studentName}  ·  রোল: ${watermark.rollNo}  ·  ${watermark.studentId}  ·  ${watermark.verificationCode}`;

  for (let row = -900; row <= 900; row += 290) {
    for (let col = -950; col <= 950; col += 680) {
      const shiftX = Math.abs(row / 290) % 2 === 1 ? 210 : 0;
      ctx.font = 'bold 23px "Oswald", "Hind Siliguri", sans-serif';
      ctx.fillStyle = `rgba(180, 83, 9, ${baseOpacity})`;
      ctx.fillText(primaryLabel, col + shiftX, row);

      ctx.font = 'bold 16px "Hind Siliguri", sans-serif';
      ctx.fillStyle = `rgba(15, 23, 42, ${secondaryOpacity})`;
      ctx.fillText(secondaryLabel, col + shiftX, row + 26);
    }
  }
  ctx.restore();

  // 2. Vertical edge margin watermark (discourages cropping)
  ctx.save();
  ctx.translate(PAGE_WIDTH - 24, PAGE_HEIGHT / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.font = 'bold 13px "Hind Siliguri", sans-serif';
  ctx.fillStyle = `rgba(146, 64, 14, ${marginOpacity})`;
  ctx.fillText(
    `${customBrandText} · STUDENT: ${watermark.studentName} · ROLL: ${watermark.rollNo} · ID: ${watermark.studentId} · ${watermark.verificationCode}`,
    0,
    0
  );
  ctx.restore();

  // 3. Footer Security Stamp Bar on every page
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, PAGE_HEIGHT - 96, PAGE_WIDTH, 96);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(0, PAGE_HEIGHT - 96, PAGE_WIDTH, 4);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 18px "Hind Siliguri", sans-serif';
  ctx.fillText(
    `সুরক্ষিত শিক্ষার্থী কপি: ${watermark.studentName}   |   রোল: ${watermark.rollNo}   |   স্টুডেন্ট আইডি: ${watermark.studentId}   |   ${watermark.batch}`,
    65,
    PAGE_HEIGHT - 54
  );

  ctx.fillStyle = '#F59E0B';
  ctx.font = '600 15px "Hind Siliguri", sans-serif';
  ctx.fillText(
    `Verification: ${watermark.verificationCode}   ·   তারিখ: ${watermark.issuedAtDisplay}   ·   পৃষ্ঠা ${pageNumber}   ·   অননুমোদিত বিতরণ নিষিদ্ধ`,
    65,
    PAGE_HEIGHT - 24
  );
}

function drawStudentLicenseRibbon(
  ctx: CanvasRenderingContext2D,
  watermark: SecureWatermarkStamp,
  y: number
): void {
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(70, y, 1100, 56);
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 2;
  ctx.strokeRect(70, y, 1100, 56);

  ctx.fillStyle = '#92400E';
  ctx.font = 'bold 19px "Hind Siliguri", sans-serif';
  ctx.fillText(
    `নিবন্ধিত শিক্ষার্থী: ${watermark.studentName}   ·   রোল নম্বর: ${watermark.rollNo}   ·   আইডি: ${watermark.studentId}   ·   কোড: ${watermark.verificationCode}`,
    90,
    y + 35
  );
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

function drawContinuationHeader(
  ctx: CanvasRenderingContext2D,
  resource: LectureResource,
  watermark: SecureWatermarkStamp,
  pageNum: number
): number {
  ctx.fillStyle = '#111113';
  ctx.fillRect(0, 0, PAGE_WIDTH, 112);
  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(0, 112, PAGE_WIDTH, 6);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px "Oswald", "Hind Siliguri", sans-serif';
  ctx.fillText('SPECIAL ENGLISH COACHING CENTRE', 70, 52);

  ctx.fillStyle = '#F59E0B';
  ctx.font = 'bold 18px "Hind Siliguri", sans-serif';
  ctx.fillText(
    `${resource.title}  (পৃষ্ঠা ${pageNum})`,
    70,
    88
  );

  drawStudentLicenseRibbon(ctx, watermark, 138);
  return 236;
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

export async function downloadResourcePdf(
  resource: LectureResource,
  watermark: SecureWatermarkStamp
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  // Guarantee at least 10 rules about the chapter even for legacy objects
  const normalizedSections = ensureMinimumTenRules(
    resource.sections,
    resource.category
  );

  const pages: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }[] = [];
  let current = createA4Canvas();
  pages.push(current);

  const ctx0 = current.ctx;

  // Page 1 Header Band
  ctx0.fillStyle = '#111113';
  ctx0.fillRect(0, 0, PAGE_WIDTH, 185);
  ctx0.fillStyle = '#F59E0B';
  ctx0.fillRect(0, 185, PAGE_WIDTH, 8);

  ctx0.fillStyle = '#FFFFFF';
  ctx0.font = 'bold 36px "Oswald", "Hind Siliguri", sans-serif';
  ctx0.fillText('SPECIAL ENGLISH COACHING CENTRE', 70, 74);

  ctx0.fillStyle = '#F59E0B';
  ctx0.font = 'bold 22px "Hind Siliguri", sans-serif';
  ctx0.fillText('স্পেশাল লেকচার শিট ও নোটস লাইব্রেরি  ·  শিক্ষা, প্রগতি ও সাফল্য', 70, 118);

  ctx0.fillStyle = '#D4D4D8';
  ctx0.font = '500 18px "Hind Siliguri", sans-serif';
  ctx0.fillText(
    'চতুর বাড়িয়া বাজার, শালিখা - মাগুরা  ·  ফোন / WhatsApp: 01571236697  ·  ১০০% পাশের নিশ্চয়তা',
    70,
    158
  );

  // Prominent Top Student Attribution Banner
  drawStudentLicenseRibbon(ctx0, watermark, 214);

  // Metadata Strip
  let y = 308;
  ctx0.fillStyle = '#F8FAFC';
  ctx0.fillRect(70, y - 22, 1100, 52);
  ctx0.strokeStyle = '#E2E8F0';
  ctx0.lineWidth = 1.5;
  ctx0.strokeRect(70, y - 22, 1100, 52);

  ctx0.fillStyle = '#0F172A';
  ctx0.font = 'bold 20px "Hind Siliguri", sans-serif';
  ctx0.fillText(
    `${resource.categoryLabel}   ·   ${resource.classLevel}   ·   ${resource.chapterTag}   ·   আপডেট: ${resource.updatedLabel}`,
    90,
    y + 12
  );

  // Lecture Sheet Title & Subtitle
  y += 78;
  ctx0.fillStyle = '#043628';
  ctx0.font = 'bold 32px "Hind Siliguri", sans-serif';
  y = wrapCanvasText(ctx0, resource.title, 70, y, 1100, 42);

  y += 38;
  ctx0.fillStyle = '#B45309';
  ctx0.font = 'bold 21px "Hind Siliguri", sans-serif';
  y = wrapCanvasText(ctx0, resource.subtitle, 70, y, 1100, 30);

  y += 34;
  ctx0.fillStyle = '#334155';
  ctx0.font = '500 20px "Hind Siliguri", sans-serif';
  y = wrapCanvasText(ctx0, resource.summary, 70, y, 1100, 30);

  // Divider
  y += 28;
  ctx0.strokeStyle = '#CBD5E1';
  ctx0.lineWidth = 2;
  ctx0.beginPath();
  ctx0.moveTo(70, y);
  ctx0.lineTo(1170, y);
  ctx0.stroke();

  y += 46;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > BOTTOM_SAFE_Y) {
      current = createA4Canvas();
      pages.push(current);
      y = drawContinuationHeader(
        current.ctx,
        resource,
        watermark,
        pages.length
      );
    }
  };

  let runningRuleNumber = 0;

  normalizedSections.forEach((sec, secIdx) => {
    ensureSpace(120);
    const ctx = current.ctx;

    ctx.fillStyle = '#111113';
    ctx.fillRect(70, y - 28, 1100, 46);

    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 22px "Hind Siliguri", sans-serif';
    ctx.fillText(`${secIdx + 1}. ${sec.heading}`, 90, y + 3);

    y += 50;

    sec.points.forEach((point) => {
      runningRuleNumber += 1;
      const bulletLine = `Rule ${runningRuleNumber}: ${point}`;
      current.ctx.font = '500 20px "Hind Siliguri", sans-serif';
      const estimatedH = measureWrappedHeight(
        current.ctx,
        bulletLine,
        1060,
        30
      );

      ensureSpace(estimatedH + 22);

      current.ctx.fillStyle = '#0F172A';
      current.ctx.font = '500 20px "Hind Siliguri", sans-serif';
      y = wrapCanvasText(current.ctx, bulletLine, 84, y, 1060, 30);
      y += 40;
    });

    y += 18;
  });

  // Exam Tip Box
  ensureSpace(165);
  const tipCtx = current.ctx;
  const tipBoxY = Math.min(Math.max(y + 8, y), PAGE_HEIGHT - 275);
  tipCtx.fillStyle = '#FFFBEB';
  tipCtx.fillRect(70, tipBoxY, 1100, 134);
  tipCtx.strokeStyle = '#F59E0B';
  tipCtx.lineWidth = 2;
  tipCtx.strokeRect(70, tipBoxY, 1100, 134);

  tipCtx.fillStyle = '#92400E';
  tipCtx.font = 'bold 21px "Hind Siliguri", sans-serif';
  tipCtx.fillText('পরীক্ষার্থীদের জন্য বিশেষ টিপস (Teacher Note):', 94, tipBoxY + 38);

  tipCtx.fillStyle = '#1E293B';
  tipCtx.font = '500 19px "Hind Siliguri", sans-serif';
  wrapCanvasText(tipCtx, resource.examTip, 94, tipBoxY + 74, 1050, 28);

  // Stamp secure watermark + footer on EVERY page BEFORE finalizing JPEG bytes
  pages.forEach((pageObj, idx) => {
    drawSecureStudentWatermarkOverlay(pageObj.ctx, watermark, idx + 1);
  });

  const pageJpegs = pages.map((p) => canvasToJpegBytes(p.canvas));
  const pdfBytes = buildPdfFromJpegPages(
    pageJpegs,
    PAGE_WIDTH,
    PAGE_HEIGHT,
    watermark,
    resource
  );

  const pdfBuffer = pdfBytes.buffer.slice(
    pdfBytes.byteOffset,
    pdfBytes.byteOffset + pdfBytes.byteLength
  ) as ArrayBuffer;
  const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);

  const safeRoll = watermark.rollNo.replace(/[^a-zA-Z0-9_-]/g, '') || watermark.studentId;
  const downloadFileName = resource.fileName.replace(
    /\.pdf$/i,
    `_${safeRoll}.pdf`
  );

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = downloadFileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 5000);
}
