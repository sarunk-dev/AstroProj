import JSZip from 'jszip';
import { PanchangamRecord, TemplateConfig } from '../types';
import { renderPanchangamToCanvas, exportCanvasAsBlob, getTemplateImage } from './canvasRenderer';
import { renderHorizontalPanchangamToCanvas, exportHorizontalCanvasAsBlob, getHorizontalTemplateImage } from './horizontalCanvasRenderer';

async function ensurePosterFontsReady(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  await Promise.all([
    document.fonts.load('700 34px "Ramaraja"'),
    document.fonts.load('700 39px "Ramaraja"'),
    document.fonts.ready
  ]).catch(() => {});
}

/**
 * Bulk renders all Panchangam records onto canvases and zips them into a downloadable ZIP file.
 */
export async function generateAllPostersZip(
  records: PanchangamRecord[],
  config: TemplateConfig,
  onProgress?: (current: number, total: number) => void
): Promise<Blob> {
  await ensurePosterFontsReady();
  const zip = new JSZip();
  const folder = zip.folder('Telugu_Panchangam_Posters');

  const canvas = document.createElement('canvas');
  canvas.width = config.width || 900;
  canvas.height = config.height || 1350;

  const targetUrl = config.bgImageUrl || '/template/Template.png';
  const bgImg = await getTemplateImage(targetUrl);

  for (let i = 0; i < records.length; i++) {
    const rec = records[i];
    renderPanchangamToCanvas(canvas, rec, config, bgImg);

    const blob = await exportCanvasAsBlob(canvas, 'image/png');
    if (blob && folder) {
      const safeDate = (rec.date || `day_${i + 1}`).replace(/[/\\?%*:|"<>]/g, '_');
      folder.file(`Panchangam_${safeDate}.png`, blob);
    }

    if (onProgress) {
      onProgress(i + 1, records.length);
    }
  }

  return zip.generateAsync({ type: 'blob' });
}

/**
 * Bulk renders all Panchangam records onto 16:9 horizontal canvases and zips them into a downloadable ZIP file.
 */
export async function generateAllHorizontalPostersZip(
  records: PanchangamRecord[],
  config: TemplateConfig,
  onProgress?: (current: number, total: number) => void
): Promise<Blob> {
  await ensurePosterFontsReady();
  const zip = new JSZip();
  const folder = zip.folder('Horizontal_Panchangam_16x9');

  const canvas = document.createElement('canvas');
  canvas.width = config.width || 1920;
  canvas.height = config.height || 1080;

  let bgImg: HTMLImageElement | null = null;
  const targetUrl = config.bgImageUrl || '/New_template.png';
  bgImg = await getHorizontalTemplateImage(targetUrl);
  if (!bgImg && targetUrl !== '/New_template.png') {
    bgImg = await getHorizontalTemplateImage('/New_template.png');
  }

  for (let i = 0; i < records.length; i++) {
    const rec = records[i];
    renderHorizontalPanchangamToCanvas(canvas, rec, config, bgImg);

    const blob = await exportHorizontalCanvasAsBlob(canvas, 'image/png');
    if (blob && folder) {
      const safeDate = (rec.date || `day_${i + 1}`).replace(/[/\\?%*:|"<>]/g, '_');
      folder.file(`Horizontal_Panchangam_${safeDate}_1920x1080.png`, blob);
    }

    if (onProgress) {
      onProgress(i + 1, records.length);
    }
  }

  return zip.generateAsync({ type: 'blob' });
}
