import type { PublishedExamResult } from '../types/coaching';

const PAGE_WIDTH = 1240;
const PAGE_HEIGHT = 1754;

function escapePdfLiteral(value: string): string {
  const ascii = value.replace(/[^\x20-\x7E]/g, '?');
  return ascii.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : ['—'];
}

function buildSinglePagePdf(jpegBytes: Uint8Array, title: string): Uint8Array {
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

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  offsets.push(totalLength);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets.push(totalLength);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [4 0 R] /Count 1 >>\nendobj\n');

  offsets.push(totalLength);
  pushStr(
    `3 0 obj\n<< /Title (${escapePdfLiteral(title)}) /Author (Special English Coaching Centre) >>\nendobj\n`
  );

  offsets.push(totalLength);
  pushStr(
    `4 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidthPt.toFixed(
      2
    )} ${pageHeightPt.toFixed(
      2
    )}] /Resources << /XObject << /Im0 6 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  const contentStream = `q\n${pageWidthPt.toFixed(2)} 0 0 ${pageHeightPt.toFixed(
    2
  )} 0 0 cm\n/Im0 Do\nQ\n`;
  offsets.push(totalLength);
  pushStr(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  offsets.push(totalLength);
  pushStr(
    `6 0 obj\n<< /Type /XObject /Subtype /Image /Width ${PAGE_WIDTH} /Height ${PAGE_HEIGHT} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  chunks.push(jpegBytes);
  totalLength += jpegBytes.length;
  pushStr('\nendstream\nendobj\n');

  const xrefStart = totalLength;
  pushStr(`xref\n0 ${offsets.length}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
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

export async function downloadMarkSheetPdf(
  result: PublishedExamResult
): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clean White Paper Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  // Subtle Outer Border Frame
  ctx.strokeStyle = '#043628';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 48, PAGE_WIDTH - 96, PAGE_HEIGHT - 96);
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(58, 58, PAGE_WIDTH - 116, PAGE_HEIGHT - 116);

  // Header Banner
  ctx.fillStyle = '#043628';
  ctx.fillRect(70, 70, PAGE_WIDTH - 140, 170);

  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(70, 232, PAGE_WIDTH - 140, 8);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 40px "Oswald", "Hind Siliguri", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPECIAL ENGLISH COACHING CENTRE', PAGE_WIDTH / 2, 134);

  ctx.fillStyle = '#E5E7EB';
  ctx.font = '22px "Hind Siliguri", Arial, sans-serif';
  ctx.fillText(
    'চতুর বাড়িয়া বাজার, শালিখা - মাগুরা  |  যোগাযোগ: 01571236697',
    PAGE_WIDTH / 2,
    174
  );

  ctx.fillStyle = '#F59E0B';
  ctx.font = 'bold 21px "Space Mono", monospace';
  ctx.fillText('OFFICIAL ACADEMIC MARK SHEET', PAGE_WIDTH / 2, 212);

  // Student Information Box
  ctx.textAlign = 'left';
  ctx.fillStyle = '#F9FAFB';
  ctx.fillRect(90, 278, PAGE_WIDTH - 180, 185);
  ctx.strokeStyle = '#D1D5DB';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(90, 278, PAGE_WIDTH - 180, 185);

  const infoRows: Array<[string, string, string, string]> = [
    [
      'Student Name:',
      result.studentName,
      'Roll / ID:',
      result.studentId ? `${result.rollNo} (${result.studentId})` : result.rollNo,
    ],
    [
      'Class / Level:',
      result.studentClass,
      'Exam Name:',
      result.examName,
    ],
    [
      'Exam Date:',
      result.examDate,
      'Published On:',
      result.updatedAtLabel,
    ],
  ];

  infoRows.forEach(([l1, v1, l2, v2], idx) => {
    const y = 328 + idx * 52;
    ctx.fillStyle = '#6B7280';
    ctx.font = 'bold 20px "Hind Siliguri", Arial, sans-serif';
    ctx.fillText(l1, 118, y);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 22px "Hind Siliguri", Arial, sans-serif';
    ctx.fillText(v1, 275, y);

    ctx.fillStyle = '#6B7280';
    ctx.font = 'bold 20px "Hind Siliguri", Arial, sans-serif';
    ctx.fillText(l2, 660, y);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 22px "Hind Siliguri", Arial, sans-serif';
    ctx.fillText(v2, 815, y);
  });

  // Table Header
  let tableY = 505;
  ctx.fillStyle = '#111827';
  ctx.fillRect(90, tableY, PAGE_WIDTH - 180, 56);

  ctx.fillStyle = '#F59E0B';
  ctx.font = 'bold 20px "Hind Siliguri", Arial, sans-serif';
  ctx.fillText('#', 112, tableY + 36);
  ctx.fillText('Subject Name (বিষয়)', 175, tableY + 36);
  ctx.textAlign = 'right';
  ctx.fillText('Obtained', 790, tableY + 36);
  ctx.fillText('Full Marks', 955, tableY + 36);
  ctx.fillText('Grade', 1120, tableY + 36);
  ctx.textAlign = 'left';

  tableY += 56;
  result.subjects.slice(0, 10).forEach((sub, idx) => {
    const rowH = 60;
    ctx.fillStyle = idx % 2 === 0 ? '#FFFFFF' : '#F9FAFB';
    ctx.fillRect(90, tableY, PAGE_WIDTH - 180, rowH);
    ctx.strokeStyle = '#E5E7EB';
    ctx.lineWidth = 1;
    ctx.strokeRect(90, tableY, PAGE_WIDTH - 180, rowH);

    ctx.fillStyle = '#4B5563';
    ctx.font = '20px "Space Mono", monospace';
    ctx.fillText(String(idx + 1).padStart(2, '0'), 112, tableY + 38);

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 21px "Hind Siliguri", Arial, sans-serif';
    ctx.fillText(sub.subject.slice(0, 42), 175, tableY + 38);

    ctx.textAlign = 'right';
    ctx.font = 'bold 21px "Space Mono", monospace';
    ctx.fillText(String(sub.obtainedMarks), 790, tableY + 38);
    ctx.fillStyle = '#4B5563';
    ctx.font = '21px "Space Mono", monospace';
    ctx.fillText(String(sub.totalMarks), 955, tableY + 38);
    ctx.fillStyle = '#043628';
    ctx.font = 'bold 22px "Space Mono", monospace';
    ctx.fillText(sub.grade || '—', 1120, tableY + 38);
    ctx.textAlign = 'left';

    tableY += rowH;
  });

  // Summary Boxes
  const summaryY = tableY + 36;
  const boxW = (PAGE_WIDTH - 220) / 3;
  const summaryCards = [
    {
      label: 'TOTAL MARKS',
      value: `${result.totalObtained} / ${result.totalMaxMarks}`,
    },
    {
      label: 'PERCENTAGE',
      value: `${result.percentage}%`,
    },
    {
      label: 'FINAL GRADE',
      value: result.grade,
    },
  ];

  summaryCards.forEach((card, idx) => {
    const bx = 90 + idx * (boxW + 20);
    ctx.fillStyle = idx === 2 ? '#043628' : '#F9FAFB';
    ctx.fillRect(bx, summaryY, boxW, 118);
    ctx.strokeStyle = idx === 2 ? '#043628' : '#D1D5DB';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, summaryY, boxW, 118);

    ctx.fillStyle = idx === 2 ? '#F59E0B' : '#6B7280';
    ctx.font = 'bold 18px "Space Mono", monospace';
    ctx.fillText(card.label, bx + 24, summaryY + 42);

    ctx.fillStyle = idx === 2 ? '#FFFFFF' : '#111827';
    ctx.font = 'bold 34px "Space Mono", monospace';
    ctx.fillText(card.value, bx + 24, summaryY + 90);
  });

  // Teacher's Remarks Box
  const remarksY = summaryY + 150;
  ctx.fillStyle = '#FFFBEB';
  ctx.fillRect(90, remarksY, PAGE_WIDTH - 180, 170);
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(90, remarksY, PAGE_WIDTH - 180, 170);

  ctx.fillStyle = '#B45309';
  ctx.font = 'bold 20px "Hind Siliguri", Arial, sans-serif';
  ctx.fillText("Teacher's Remarks (শিক্ষকের মন্তব্য):", 118, remarksY + 42);

  ctx.fillStyle = '#1F2937';
  ctx.font = '22px "Hind Siliguri", Arial, sans-serif';
  const remarkLines = wrapTextLines(ctx, result.teacherRemarks, PAGE_WIDTH - 240);
  remarkLines.slice(0, 3).forEach((line, idx) => {
    ctx.fillText(line, 118, remarksY + 84 + idx * 34);
  });

  // Signatures Row
  const sigY = PAGE_HEIGHT - 165;
  ctx.strokeStyle = '#6B7280';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(120, sigY);
  ctx.lineTo(420, sigY);
  ctx.moveTo(PAGE_WIDTH - 420, sigY);
  ctx.lineTo(PAGE_WIDTH - 120, sigY);
  ctx.stroke();

  ctx.fillStyle = '#374151';
  ctx.font = '19px "Hind Siliguri", Arial, sans-serif';
  ctx.fillText("Guardian's Signature", 170, sigY + 32);
  ctx.fillText('Principal / Academic Coordinator', PAGE_WIDTH - 405, sigY + 32);

  // Subtle Footer
  ctx.fillStyle = '#6B7280';
  ctx.font = '16px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    'Generated by Special English Coaching Centre · Chaturbaria Bazar, Shalikha, Magura · 01571236697',
    PAGE_WIDTH / 2,
    PAGE_HEIGHT - 78
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.92)
  );
  if (!blob) return;

  const jpegBytes = new Uint8Array(await blob.arrayBuffer());
  const pdfBytes = buildSinglePagePdf(
    jpegBytes,
    `MarkSheet-${result.rollNo}-${result.examName}`
  );
  const safeArrayBuffer = pdfBytes.buffer.slice(
    pdfBytes.byteOffset,
    pdfBytes.byteOffset + pdfBytes.byteLength
  ) as ArrayBuffer;
  const pdfBlob = new Blob([safeArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(pdfBlob);

  const safeClass = result.studentClass.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const safeExam = result.examName.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  const link = document.createElement('a');
  link.href = url;
  link.download = `MarkSheet-Roll-${result.rollNo}-${safeClass}-${safeExam}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
