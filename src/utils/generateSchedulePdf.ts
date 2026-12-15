import { CLASS_ROUTINES, MODEL_TESTS } from '../constants/scheduleData';

function wrapText(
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

  // 1 0 obj: Catalog
  offsets.push(totalLength);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2 0 obj: Pages
  offsets.push(totalLength);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // 3 0 obj: Page
  offsets.push(totalLength);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt.toFixed(2)} ${pageHeightPt.toFixed(
      2
    )}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>\nendobj\n`
  );

  // 4 0 obj: Page content stream
  const contentStream = `q\n${pageWidthPt.toFixed(2)} 0 0 ${pageHeightPt.toFixed(
    2
  )} 0 0 cm\n/Im0 Do\nQ\n`;
  offsets.push(totalLength);
  pushStr(
    `4 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  // 5 0 obj: Image XObject
  offsets.push(totalLength);
  pushStr(
    `5 0 obj\n<< /Type /XObject /Subtype /Image /Width ${widthPx} /Height ${heightPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // xref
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

export async function downloadSchedulePdf(): Promise<void> {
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
    throw new Error('Could not initialize canvas for PDF export.');
  }

  // White paper background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Top Header Banner (Deep Emerald)
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(0, 0, width, 210);

  // Gold Accent Bar
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 210, width, 10);

  // Header Typography
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 42px "Poppins", "Hind Siliguri", sans-serif';
  ctx.fillText('Special English Coaching Centre', 70, 88);

  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 26px "Hind Siliguri", sans-serif';
  ctx.fillText('শিক্ষা, প্রগতি ও সাফল্য  |  ১০০% পাশের নিশ্চয়তা', 70, 134);

  ctx.fillStyle = '#d1fae5';
  ctx.font = '500 21px "Hind Siliguri", sans-serif';
  ctx.fillText(
    'ঠিকানা: চতুর বাড়িয়া বাজার   ·   ফোন / WhatsApp: 01571236697   ·   প্রতি ব্যাচে সর্বোচ্চ ২০ জন',
    70,
    178
  );

  // Section 1: Class Routine
  let y = 285;
  ctx.fillStyle = '#064e3b';
  ctx.font = 'bold 28px "Hind Siliguri", sans-serif';
  ctx.fillText('১. নিয়মিত ক্লাস রুটিন (নতুন ব্যাচ: ১লা জানুয়ারী থেকে)', 70, y);

  y += 26;
  const colX = [70, 265, 505, 725, 1045, 1170];
  const rowHeaderH = 52;

  ctx.fillStyle = '#18181b';
  ctx.fillRect(70, y, 1100, rowHeaderH);
  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
  ctx.fillText('শ্রেণি / ব্যাচ', colX[0] + 14, y + 34);
  ctx.fillText('নির্ধারিত দিন', colX[1] + 14, y + 34);
  ctx.fillText('সময়সূচি', colX[2] + 14, y + 34);
  ctx.fillText('বিষয়সমূহ', colX[3] + 14, y + 34);
  ctx.fillText('আসন', colX[4] + 14, y + 34);

  y += rowHeaderH;

  CLASS_ROUTINES.forEach((item, index) => {
    const rowH = 82;
    ctx.fillStyle = index % 2 === 0 ? '#f8fafc' : '#ffffff';
    ctx.fillRect(70, y, 1100, rowH);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.strokeRect(70, y, 1100, rowH);

    ctx.fillStyle = '#064e3b';
    ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
    ctx.fillText(item.batch, colX[0] + 14, y + 48);

    ctx.fillStyle = '#1e293b';
    ctx.font = '500 19px "Hind Siliguri", sans-serif';
    ctx.fillText(item.days, colX[1] + 14, y + 48);
    ctx.fillText(item.time, colX[2] + 14, y + 48);

    wrapText(ctx, item.subjects, colX[3] + 14, y + 34, 300, 26);

    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 18px "Hind Siliguri", sans-serif';
    ctx.fillText('২০ জন', colX[4] + 14, y + 48);

    y += rowH;
  });

  // Section 2: Upcoming Model Tests
  y += 72;
  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 28px "Hind Siliguri", sans-serif';
  ctx.fillText('২. আসন্ন মডেল টেস্ট সময়সূচি (বোর্ড পরীক্ষার অনুরূপ)', 70, y);

  y += 26;
  const mtColX = [70, 325, 515, 695, 1005];
  ctx.fillStyle = '#064e3b';
  ctx.fillRect(70, y, 1100, rowHeaderH);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
  ctx.fillText('তারিখ ও বার', mtColX[0] + 14, y + 34);
  ctx.fillText('সময়', mtColX[1] + 14, y + 34);
  ctx.fillText('ব্যাচ', mtColX[2] + 14, y + 34);
  ctx.fillText('বিষয় ও অধ্যায়', mtColX[3] + 14, y + 34);
  ctx.fillText('পূর্ণমান', mtColX[4] + 14, y + 34);

  y += rowHeaderH;

  MODEL_TESTS.forEach((item, index) => {
    const rowH = 84;
    ctx.fillStyle = index % 2 === 0 ? '#fffbeb' : '#ffffff';
    ctx.fillRect(70, y, 1100, rowH);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.strokeRect(70, y, 1100, rowH);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px "Hind Siliguri", sans-serif';
    wrapText(ctx, item.date, mtColX[0] + 14, y + 34, 235, 25);

    ctx.fillStyle = '#334155';
    ctx.font = '500 18px "Hind Siliguri", sans-serif';
    ctx.fillText(item.time, mtColX[1] + 14, y + 48);

    ctx.fillStyle = '#064e3b';
    ctx.font = 'bold 19px "Hind Siliguri", sans-serif';
    ctx.fillText(item.batch, mtColX[2] + 14, y + 48);

    ctx.fillStyle = '#1e293b';
    ctx.font = '500 18px "Hind Siliguri", sans-serif';
    wrapText(ctx, item.subjectAndTopic, mtColX[3] + 14, y + 34, 290, 26);

    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 17px "Hind Siliguri", sans-serif';
    wrapText(ctx, item.marksAndFormat, mtColX[4] + 14, y + 34, 155, 24);

    y += rowH;
  });

  // Important Notice & Footer Box
  y += 56;
  ctx.fillStyle = '#fef2f2';
  ctx.fillRect(70, y, 1100, 84);
  ctx.strokeStyle = '#fecaca';
  ctx.strokeRect(70, y, 1100, 84);

  ctx.fillStyle = '#991b1b';
  ctx.font = 'bold 20px "Hind Siliguri", sans-serif';
  ctx.fillText(
    'বিঃদ্রঃ স্কুল প্রোগ্রামে (৬ষ্ঠ–১০ম শ্রেণি) Science & Commerce গ্রুপের বিষয়সমূহ পড়ানো হয় না।',
    92,
    y + 36
  );
  ctx.fillStyle = '#334155';
  ctx.font = '500 18px "Hind Siliguri", sans-serif';
  ctx.fillText(
    'অনিবার্য কারণে রুটিন পরিবর্তন হলে কোচিং নোটিশ বোর্ড ও WhatsApp (01571236697)-এ জানানো হবে।',
    92,
    y + 66
  );

  // Convert to JPEG & package into PDF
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
  link.download = 'Special_English_Coaching_Routine_2027.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 5000);
}
