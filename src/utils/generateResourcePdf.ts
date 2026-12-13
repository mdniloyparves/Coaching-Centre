import type { LectureResource } from '../data/resourcesData';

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

function buildPdfFromJpeg(jpegBytes: Uint8Array, widthPx: number, heightPx: number): Uint8Array {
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

  offsets.push(totalLength);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  offsets.push(totalLength);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt.toFixed(2)} ${pageHeightPt.toFixed(
      2
    )}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>\nendobj\n`
  );

  const contentStream = `q\n${pageWidthPt.toFixed(2)} 0 0 ${pageHeightPt.toFixed(
    2
  )} 0 0 cm\n/Im0 Do\nQ\n`;
  offsets.push(totalLength);
  pushStr(
    `4 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  offsets.push(totalLength);
  pushStr(
    `5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${widthPx} /Height ${heightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  const xrefStart = totalLength;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    const padded = String(offsets[i]).padStart(10, '0');
    pushStr(`${padded} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
  );

  const output = new Uint8Array(totalLength);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  return output;
}

export async function downloadResourcePdf(resource: LectureResource): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1240;
  const height = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas for PDF generation.');
  }

  // Crisp A4 Paper Base
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Header Band
  ctx.fillStyle = '#111113';
  ctx.fillRect(0, 0, width, 200);

  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(0, 200, width, 10);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 38px "Oswald", "Hind Siliguri", sans-serif';
  ctx.fillText('SPECIAL ENGLISH COACHING CENTRE', 70, 82);

  ctx.fillStyle = '#F59E0B';
  ctx.font = 'bold 24px "Hind Siliguri", sans-serif';
  ctx.fillText('স্পেশাল লেকচার শিট ও নোটস লাইব্রেরি  ·  শিক্ষা, প্রগতি ও সাফল্য', 70, 128);

  ctx.fillStyle = '#D4D4D8';
  ctx.font = '500 20px "Hind Siliguri", sans-serif';
  ctx.fillText(
    'চতুর বাড়িয়া বাজার  ·  ফোন / WhatsApp: 01571236697  ·  ১০০% পাশের নিশ্চয়তা',
    70,
    170
  );

  // Metadata Strip
  let y = 265;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(70, y - 35, 1100, 62);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(70, y - 35, 1100, 62);

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 21px "Hind Siliguri", sans-serif';
  ctx.fillText(
    `${resource.categoryLabel}   ·   ${resource.classLevel}   ·   ${resource.chapterTag}   ·   আপডেট: ${resource.updatedLabel}`,
    92,
    y + 4
  );

  // Lecture Sheet Title & Subtitle
  y += 88;
  ctx.fillStyle = '#043628';
  ctx.font = 'bold 34px "Hind Siliguri", sans-serif';
  y = wrapCanvasText(ctx, resource.title, 70, y, 1100, 46);

  y += 38;
  ctx.fillStyle = '#B45309';
  ctx.font = 'bold 22px "Hind Siliguri", sans-serif';
  y = wrapCanvasText(ctx, resource.subtitle, 70, y, 1100, 32);

  y += 38;
  ctx.fillStyle = '#334155';
  ctx.font = '500 21px "Hind Siliguri", sans-serif';
  y = wrapCanvasText(ctx, resource.summary, 70, y, 1100, 32);

  // Divider
  y += 34;
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(70, y);
  ctx.lineTo(1170, y);
  ctx.stroke();

  // Content Sections
  y += 52;
  resource.sections.forEach((sec, secIdx) => {
    ctx.fillStyle = '#111113';
    ctx.fillRect(70, y - 30, 1100, 48);

    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 23px "Hind Siliguri", sans-serif';
    ctx.fillText(`${secIdx + 1}. ${sec.heading}`, 90, y + 3);

    y += 52;

    sec.points.forEach((point, ptIdx) => {
      ctx.fillStyle = '#0F172A';
      ctx.font = '500 21px "Hind Siliguri", sans-serif';
      const bulletLine = `•  (${ptIdx + 1}) ${point}`;
      y = wrapCanvasText(ctx, bulletLine, 88, y, 1065, 32);
      y += 42;
    });

    y += 20;
  });

  // Exam Tip Box
  const tipBoxY = Math.min(Math.max(y + 10, 1380), 1490);
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(70, tipBoxY, 1100, 130);
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 2;
  ctx.strokeRect(70, tipBoxY, 1100, 130);

  ctx.fillStyle = '#92400E';
  ctx.font = 'bold 22px "Hind Siliguri", sans-serif';
  ctx.fillText('পরীক্ষার্থীদের জন্য বিশেষ টিপস (Teacher Note):', 94, tipBoxY + 42);

  ctx.fillStyle = '#1E293B';
  ctx.font = '500 20px "Hind Siliguri", sans-serif';
  wrapCanvasText(ctx, resource.examTip, 94, tipBoxY + 80, 1050, 30);

  // Footer Band
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(0, height - 80, width, 80);
  ctx.fillStyle = '#475569';
  ctx.font = '500 18px "Hind Siliguri", sans-serif';
  ctx.fillText(
    'Special English Coaching Centre · চতুর বাড়িয়া বাজার · শিক্ষার্থীদের বিনামূল্যে অনুশীলনের জন্য প্রকাশিত',
    70,
    height - 34
  );

  // Convert to PDF
  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  const base64 = dataUrl.split(',')[1];
  const rawBinary = atob(base64);
  const jpegBytes = new Uint8Array(rawBinary.length);
  for (let i = 0; i < rawBinary.length; i += 1) {
    jpegBytes[i] = rawBinary.charCodeAt(i);
  }

  const pdfBytes = buildPdfFromJpeg(jpegBytes, width, height);
  const pdfBuffer = pdfBytes.buffer.slice(
    pdfBytes.byteOffset,
    pdfBytes.byteOffset + pdfBytes.byteLength
  ) as ArrayBuffer;
  const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = resource.fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 5000);
}
