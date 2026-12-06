import JSZip from 'jszip';
import { PanchangamRecord } from '../types';
import { TarabalamPosterData } from '../types/tarabalam';
import { PanchangLocation } from './panchangCalculations';
import { buildTarabalamPosterData } from './tarabalamCalculations';

const POSTER_WIDTH = 2235;
const POSTER_HEIGHT = 1583;
export const DEFAULT_TARABALAM_TEMPLATE_URL = '/assets/panchang/tara_template_2.png';

let cachedTemplateImage: HTMLImageElement | null = null;
let cachedTemplateUrl: string | null = null;

async function loadTarabalamTemplateImage(
  imageUrl: string = DEFAULT_TARABALAM_TEMPLATE_URL
): Promise<HTMLImageElement> {
  const targetUrl = imageUrl || DEFAULT_TARABALAM_TEMPLATE_URL;
  if (
    cachedTemplateImage &&
    cachedTemplateImage.complete &&
    cachedTemplateImage.naturalWidth > 0 &&
    cachedTemplateUrl === targetUrl
  ) {
    return cachedTemplateImage;
  }

  const loadSingle = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = (e) => reject(e);
      img.src = src;
    });

  let img: HTMLImageElement;
  try {
    img = await loadSingle(targetUrl);
  } catch (err) {
    if (targetUrl !== DEFAULT_TARABALAM_TEMPLATE_URL) {
      img = await loadSingle(DEFAULT_TARABALAM_TEMPLATE_URL);
    } else {
      throw err;
    }
  }

  if (typeof img.decode === 'function') {
    await img.decode().catch(() => {});
  }
  cachedTemplateImage = img;
  cachedTemplateUrl = targetUrl;
  return img;
}

async function ensureTarabalamFontsReady(): Promise<void> {
  await Promise.all([
    document.fonts.load('400 46px "Ramaraja"'),
    document.fonts.load('700 46px "Ramaraja"'),
    document.fonts.load('700 26px "Priyaanka"'),
    document.fonts.load('800 28px "Priyaanka"'),
    document.fonts.load('400 31px "Sree Krushnadevaraya"'),
    document.fonts.load('700 31px "Sree Krushnadevaraya"'),
    document.fonts.load('700 46px "Ramabhadra"'),
    document.fonts.load('700 32px "Anek Telugu"'),
    document.fonts.load('800 32px "Anek Telugu"'),
    document.fonts.ready
  ]).catch(() => {});
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function drawCenteredSegments(
  ctx: CanvasRenderingContext2D,
  segments: Array<{ text: string; color: string; font?: string }>,
  centerX: number,
  centerY: number,
  baseFont: string,
  maxWidth?: number
) {
  let totalWidth = 0;
  const widths = segments.map((seg) => {
    ctx.font = seg.font ?? baseFont;
    const w = ctx.measureText(seg.text).width;
    totalWidth += w;
    return w;
  });

  const scale = maxWidth && totalWidth > maxWidth ? maxWidth / totalWidth : 1;

  ctx.save();
  ctx.translate(centerX, centerY);
  if (scale < 1) {
    ctx.scale(scale, scale);
  }

  let cursorX = -totalWidth / 2;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  segments.forEach((seg, idx) => {
    ctx.font = seg.font ?? baseFont;
    ctx.fillStyle = seg.color;
    ctx.fillText(seg.text, cursorX, 0);
    cursorX += widths[idx];
  });
  ctx.restore();
}

/**
 * Renders the complete Tarabalam poster directly onto a native 2235x1583 Canvas
 * using the lossless HD PNG template and real loaded Google Fonts.
 */
export async function renderTarabalamPosterToCanvas(
  data: TarabalamPosterData,
  customTime?: string,
  templateUrl: string = DEFAULT_TARABALAM_TEMPLATE_URL
): Promise<HTMLCanvasElement> {
  const [templateImg] = await Promise.all([
    loadTarabalamTemplateImage(templateUrl),
    ensureTarabalamFontsReady()
  ]);

  const canvas = document.createElement('canvas');
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context');
  }

  // 1. Draw lossless 2235x1583 HD base template 1:1
  ctx.drawImage(templateImg, 0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  const displayTime =
    customTime && customTime.trim() !== '' ? customTime.trim() : data.dayNakshatraEndTimeStr;
  const revDate = data.dateStr.split('-').reverse().join('.');

  // 2. Maroon Ribbon Title: "నక్షత్ర బలము  -  DD.MM.YYYY"
  ctx.save();
  ctx.font = '700 46px "Ramaraja", "Ramabhadra", "Anek Telugu", "Noto Sans Telugu", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe57f';
  ctx.shadowColor = 'rgba(20, 0, 0, 0.95)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 3;
  ctx.fillText(`మీ నక్షత్ర ఫలములు - ${revDate}`, 1120, 352);
  ctx.restore();

  // 3. Panchang Details Strip vertically centered between top divider and table top
  const stripY = 487;
  const prefixText = `${data.samvatsaraTelugu}  ${data.ayanaTelugu}  ${data.masaTelugu}  ${data.pakshaTelugu}  ${data.vaaraTelugu}  `;
  const sunriseText = `సూర్యోదయము:${data.sunriseTimeStr}`;
  drawCenteredSegments(
    ctx,
    [
      {
        text: prefixText,
        color: '#4a0e0e',
        font: '700 31.5px "Anek Telugu", "Noto Sans Telugu", sans-serif'
      },
      {
        text: sunriseText,
        color: '#7c1d13',
        font: '800 31.5px "Anek Telugu", "Noto Sans Telugu", sans-serif'
      }
    ],
    POSTER_WIDTH / 2,
    stripY,
    '700 31.5px "Anek Telugu", "Noto Sans Telugu", sans-serif',
    POSTER_WIDTH - 120
  );

  // 4. Tarabalam Table Geometry inside Cream Frame
  const tableX = 69;
  const tableY = 528;
  const tableW = 2097;
  const tableH = 920;
  const headerH = Math.round(tableH * 0.11); // 101px
  const rowH = (tableH - headerH) / 9;

  const colGroupW = Math.round(tableW * 0.04); // 84px
  const colNakW = (tableW * 0.28) / 3;
  const colBirthTotalW = colGroupW + colNakW * 3;
  const colTaraW = Math.round(tableW * 0.28); // 587px
  const colPhalamW = tableW - colBirthTotalW - colTaraW;

  const xBirthEnd = tableX + colBirthTotalW;
  const xTaraEnd = xBirthEnd + colTaraW;

  ctx.fillStyle = 'rgba(255, 250, 243, 0.86)';
  ctx.fillRect(tableX, tableY, tableW, tableH);

  const headerGrad = ctx.createLinearGradient(0, tableY, 0, tableY + headerH);
  headerGrad.addColorStop(0, '#fde8cc');
  headerGrad.addColorStop(1, '#f9d8b4');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(tableX, tableY, tableW, headerH);

  const headerCenterY = tableY + headerH / 2 + 5;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#3f0d0c';
  ctx.font = '800 31px "Anek Telugu", "Noto Sans Telugu", sans-serif';
  ctx.fillText('చంద్రభం', tableX + colBirthTotalW / 2, headerCenterY);

  drawCenteredSegments(
    ctx,
    [
      {
        text: 'దిన నక్షత్రం: ',
        color: '#3f0d0c',
        font: '800 29px "Anek Telugu", "Noto Sans Telugu", sans-serif'
      },
      {
        text: `${data.dayNakshatra.teluguName} ${displayTime}`,
        color: '#991b1b',
        font: '800 29px "Anek Telugu", "Noto Sans Telugu", sans-serif'
      }
    ],
    xBirthEnd + colTaraW / 2,
    headerCenterY,
    '800 29px "Anek Telugu", "Noto Sans Telugu", sans-serif',
    colTaraW - 24
  );

  ctx.textAlign = 'center';
  ctx.fillStyle = '#3f0d0c';
  ctx.font = '800 31px "Anek Telugu", "Noto Sans Telugu", sans-serif';
  ctx.fillText('ప్రభావం', xTaraEnd + colPhalamW / 2, headerCenterY);

  // 5. Draw 9 Data Rows
  data.trioRows.forEach((row, idx) => {
    const ry = tableY + headerH + idx * rowH;
    const rCenterY = ry + rowH / 2 + 3;

    ctx.fillStyle = idx % 2 === 0 ? 'rgba(255, 252, 247, 0.86)' : 'rgba(253, 242, 228, 0.86)';
    ctx.fillRect(tableX, ry, tableW, rowH);

    if (idx > 0) {
      ctx.strokeStyle = 'rgba(126, 34, 206, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tableX, ry);
      ctx.lineTo(tableX + tableW, ry);
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#4a0e0e';
    ctx.font = '800 25.5px "Priyaanka", "Anek Telugu", "Noto Sans Telugu", sans-serif';
    ctx.fillText(String(row.groupId), tableX + colGroupW / 2, rCenterY);

    const naks = [row.nakshatra1, row.nakshatra2, row.nakshatra3];
    ctx.fillStyle = '#111827';
    ctx.font = '700 25.5px "Priyaanka", "Anek Telugu", "Noto Sans Telugu", sans-serif';
    naks.forEach((nak, nIdx) => {
      const cx = tableX + colGroupW + nIdx * colNakW + colNakW / 2;
      ctx.fillText(nak.teluguName, cx, rCenterY);
    });

    ctx.fillStyle = row.tara.isFavourable ? '#15803d' : '#b91c1c';
    ctx.font = '800 27.5px "Priyaanka", "Anek Telugu", "Noto Sans Telugu", sans-serif';
    ctx.fillText(row.tara.teluguName, xBirthEnd + colTaraW / 2, rCenterY);

    const phalamParts = row.tara.phalamTelugu.split(',');
    const phalamSegments: Array<{ text: string; color: string; font?: string }> = [];
    phalamParts.forEach((part, pIdx) => {
      phalamSegments.push({
        text: part,
        color: '#1e3a8a',
        font: '700 26px "Priyaanka", "Anek Telugu", "Noto Sans Telugu", sans-serif'
      });
      if (pIdx < phalamParts.length - 1) {
        phalamSegments.push({
          text: ',',
          color: '#800000',
          font: '800 26px "Priyaanka", "Anek Telugu", "Noto Sans Telugu", sans-serif'
        });
      }
    });

    drawCenteredSegments(
      ctx,
      phalamSegments,
      xTaraEnd + colPhalamW / 2,
      rCenterY,
      '700 26px "Priyaanka", "Anek Telugu", "Noto Sans Telugu", sans-serif',
      colPhalamW - 28
    );
  });

  // 6. Crisp Vector Borders
  ctx.strokeStyle = 'rgba(126, 34, 206, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(tableX + colGroupW, tableY + headerH);
  ctx.lineTo(tableX + colGroupW, tableY + tableH);
  ctx.stroke();

  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(tableX, tableY, tableW, tableH);

  ctx.beginPath();
  ctx.moveTo(tableX, tableY + headerH);
  ctx.lineTo(tableX + tableW, tableY + headerH);
  ctx.moveTo(xBirthEnd, tableY);
  ctx.lineTo(xBirthEnd, tableY + tableH);
  ctx.moveTo(xTaraEnd, tableY);
  ctx.lineTo(xTaraEnd, tableY + tableH);
  ctx.stroke();

  return canvas;
}

/**
 * Independent single-day Tarabalam PNG export (2235x1583).
 */
export async function exportTarabalamPosterAsPng(
  data: TarabalamPosterData,
  customTime?: string,
  filename?: string,
  templateUrl: string = DEFAULT_TARABALAM_TEMPLATE_URL
): Promise<void> {
  const canvas = await renderTarabalamPosterToCanvas(data, customTime, templateUrl);
  const safeDate = (data.dateStr || 'tarabalam').replace(/[/\\?%*:|"<>]/g, '_');
  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename || `tarabalam_${safeDate}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Independent full-month Tarabalam ZIP export (2235x1583 lossless PNGs),
 * completely separate from Panchangam ZIP exports, using synchronized records.
 */
export async function exportTarabalamMonthZip(
  records: PanchangamRecord[],
  location: PanchangLocation,
  year: number,
  month: number,
  onProgress?: (current: number, total: number, message: string) => void,
  templateUrl: string = DEFAULT_TARABALAM_TEMPLATE_URL
): Promise<void> {
  if (records.length === 0) return;

  const zip = new JSZip();
  const folder = zip.folder('Tarabalam_Posters');

  for (let i = 0; i < records.length; i++) {
    const rec = records[i];
    const data = buildTarabalamPosterData(rec, location);

    if (onProgress) {
      onProgress(
        i + 1,
        records.length,
        `Rendering Tarabalam poster for ${rec.date} (${i + 1}/${records.length})...`
      );
    }

    const canvas = await renderTarabalamPosterToCanvas(data, undefined, templateUrl);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (blob && folder) {
      const safeDate = (rec.date || `day_${i + 1}`).replace(/[/\\?%*:|"<>]/g, '_');
      folder.file(`tarabalam_${safeDate}.png`, blob);
    }
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const zipFilename = `Telugu_Tarabalam_${year}-${String(month).padStart(2, '0')}.zip`;
  downloadBlob(zipBlob, zipFilename);
}
