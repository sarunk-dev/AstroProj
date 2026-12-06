import { PanchangamRecord, TemplateConfig } from '../types';

// Cached Template Image instance
let cachedTemplateImage: HTMLImageElement | null = null;
let templateLoadingPromise: Promise<HTMLImageElement | null> | null = null;

/**
 * Preloads the Template.png into an HTMLImageElement
 */
export function getTemplateImage(imageUrl: string = '/template/Template.png'): Promise<HTMLImageElement | null> {
  if (
    cachedTemplateImage &&
    cachedTemplateImage.complete &&
    cachedTemplateImage.naturalWidth > 0 &&
    (cachedTemplateImage.src === imageUrl || cachedTemplateImage.src.endsWith(imageUrl))
  ) {
    return Promise.resolve(cachedTemplateImage);
  }

  if (templateLoadingPromise) {
    return templateLoadingPromise;
  }

  templateLoadingPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      cachedTemplateImage = img;
      templateLoadingPromise = null;
      resolve(img);
    };
    img.onerror = () => {
      // If /template/Template.png fails, try /Template.png
      if (imageUrl !== '/Template.png') {
        const fallbackImg = new Image();
        fallbackImg.crossOrigin = 'anonymous';
        fallbackImg.onload = () => {
          cachedTemplateImage = fallbackImg;
          templateLoadingPromise = null;
          resolve(fallbackImg);
        };
        fallbackImg.onerror = () => {
          templateLoadingPromise = null;
          resolve(null);
        };
        fallbackImg.src = '/Template.png';
      } else {
        templateLoadingPromise = null;
        resolve(null);
      }
    };
    img.src = imageUrl;
  });

  return templateLoadingPromise;
}

export function setCachedTemplateImage(img: HTMLImageElement | null) {
  cachedTemplateImage = img;
}

/**
 * Renders a complete Panchangam poster onto an HTML5 Canvas matching Template.png.
 * TWO LAYERS:
 * Layer 1: Base is template.png (900 x 1350)
 * Layer 2: Missing text fields placed directly on top of template.png
 */
export function renderPanchangamToCanvas(
  canvas: HTMLCanvasElement,
  record: PanchangamRecord,
  config: TemplateConfig,
  bgImageObj?: HTMLImageElement | null
): void {
  const width = config.width || 900;
  const height = config.height || 1350;

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clear canvas
  ctx.clearRect(0, 0, width, height);

  // ==========================================
  // LAYER 1: BASE TEMPLATE IMAGE (Template.png)
  // ==========================================
  const activeImg = bgImageObj || cachedTemplateImage;

  if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
    ctx.drawImage(activeImg, 0, 0, width, height);
  } else {
    // Attempt asynchronous load and redraw once ready
    const targetUrl = config.bgImageUrl || '/template/Template.png';
    getTemplateImage(targetUrl).then((loaded) => {
      if (loaded && loaded.complete && loaded.naturalWidth > 0) {
        renderPanchangamToCanvas(canvas, record, config, loaded);
      }
    });
    // Draw clean backdrop while image is loading
    drawCleanCanvasFallback(ctx, width, height);
  }

  // ==========================================
  // LAYER 2: MISSING TEXT FIELDS ON TOP
  // ==========================================

  // 1. Date Header Text (Placed on top of the date banner at Y=319)
  const datePos = config.fieldPositions?.dateHeader || { x: 446, y: config.dateBarY || 319 };
  const dateBarX = datePos.x;
  const dateBarY = datePos.y;

  ctx.save();
  // If user explicitly asks for an extra pill mask, draw it; otherwise Template.png's native ribbon is shown
  if (!config.hideDatePillMask) {
    const pillW = 620;
    const pillH = 46;
    const pillX = dateBarX - pillW / 2;
    const pillY = dateBarY - pillH / 2;
    const dateMaskGrad = ctx.createLinearGradient(pillX, 0, pillX + pillW, 0);
    dateMaskGrad.addColorStop(0, '#420606');
    dateMaskGrad.addColorStop(0.2, '#6B0F0F');
    dateMaskGrad.addColorStop(0.5, '#881515');
    dateMaskGrad.addColorStop(0.8, '#6B0F0F');
    dateMaskGrad.addColorStop(1, '#420606');
    ctx.fillStyle = dateMaskGrad;
    roundRect(ctx, pillX, pillY, pillW, pillH, 23, true, false);
  }

  // Render Date Text: White bold with drop shadow using Ramaraja
  const dateText = `${record.displayDate} - ${record.weekday}`;
  ctx.font = `700 ${config.dateFontSize || 34}px 'Ramaraja', Ramabhadra, 'Noto Sans Telugu', sans-serif`;
  ctx.fillStyle = config.dateHeaderFontColor || '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = 5;
  ctx.fillText(dateText, dateBarX, dateBarY);
  ctx.restore();

  // 2. Sub-Header Text (Samvatsaram, Ayanam, Masam, Paksham at Y=395)
  const subHeaderPos = config.fieldPositions?.subHeader || { x: 450, y: config.subHeaderY || 395 };
  const subHeaderText = `${record.samvatsaram} ${record.ayanam} • ${record.masam} • ${record.paksham}`;
  ctx.save();
  ctx.font = `bold ${config.subHeaderFontSize || 26}px 'Noto Sans Telugu', Ramabhadra, sans-serif`;
  ctx.fillStyle = config.subHeaderFontColor || '#7E0F0F';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(subHeaderText, subHeaderPos.x, subHeaderPos.y);
  ctx.restore();

  // 3. Render Left Column Text Fields (Next to the 6 Left Icons)
  const labelColor = config.labelFontColor || '#701414';
  const valueColor = config.valueFontColor || '#0A0A0A';
  const labelFont = `bold ${config.labelFontSize || 24}px 'Noto Sans Telugu', sans-serif`;
  const valueFont = `bold ${config.valueFontSize || 25}px 'Noto Sans Telugu', sans-serif`;
  const showLabels = config.showLabels !== false;
  const labelValueSpacing = config.labelValueSpacing !== undefined ? config.labelValueSpacing : 36;
  const isHorizontal = config.labelValueLayout === 'horizontal';

  // Helper to extract lines for edge case multi-fields (uniformly across all fields including Tithi)
  const getItemLines = (id: string, rawVal: string): string[] => {
    if (id === 'tithi' && record.tithiList && record.tithiList.length > 0) {
      return record.tithiList;
    }
    if (id === 'nakshatram' && record.nakshatramList && record.nakshatramList.length > 0) {
      return record.nakshatramList;
    }
    if (id === 'yogam' && record.yogamList && record.yogamList.length > 0) {
      return record.yogamList;
    }
    if (id === 'karanam' && record.karanamList && record.karanamList.length > 0) {
      return record.karanamList;
    }
    if (id === 'durmuhurtham' && record.durmuhurthamList && record.durmuhurthamList.length > 0) {
      return record.durmuhurthamList;
    }
    if (id === 'varjyam' && record.varjyamList && record.varjyamList.length > 0) {
      return record.varjyamList;
    }

    if (!rawVal || !rawVal.trim()) return [''];
    if (rawVal.trim() === 'లేదు' || rawVal.trim() === 'ఏదీకాదు') return [rawVal.trim()];

    if (rawVal.includes('\n')) {
      const parts = rawVal.split('\n').map(s => s.trim()).filter(Boolean);
      if (parts.length > 0) return parts;
    }

    if (rawVal.includes(',')) {
      const parts = rawVal.split(',').map(s => s.trim()).filter(Boolean);
      if (parts.length > 1) return parts;
    }

    return [rawVal.trim()];
  };

  const leftItems = [
    { 
      id: 'sunrise',
      label: 'సూర్యోదయం :', 
      value: record.sunrise || '', 
      pos: config.fieldPositions?.sunrise || { x: 140, y: 474 }
    },
    { 
      id: 'sunset',
      label: 'సూర్యాస్తమయం :', 
      value: record.sunset || '', 
      pos: config.fieldPositions?.sunset || { x: 140, y: 583 }
    },
    { 
      id: 'tithi',
      label: 'తిథి :', 
      value: record.tithi || '', 
      pos: config.fieldPositions?.tithi || { x: 140, y: 691 }
    },
    { 
      id: 'nakshatram',
      label: 'నక్షత్రములు :', 
      value: record.nakshatram || '', 
      pos: config.fieldPositions?.nakshatram || { x: 140, y: 805 }
    },
    { 
      id: 'yogam',
      label: 'యోగాలు :', 
      value: record.yogam || '', 
      pos: config.fieldPositions?.yogam || { x: 140, y: 914 }
    },
    { 
      id: 'karanam',
      label: 'కరణములు :', 
      value: record.karanam || '', 
      pos: config.fieldPositions?.karanam || { x: 140, y: 1020 }
    }
  ];

  const drawFittedLine = (
    text: string,
    xPos: number,
    yPos: number,
    baseSize: number,
    maxW: number
  ) => {
    let size = baseSize;
    ctx.font = `bold ${size}px 'Noto Sans Telugu', sans-serif`;
    while (size > 13 && ctx.measureText(text).width > maxW) {
      size -= 1;
      ctx.font = `bold ${size}px 'Noto Sans Telugu', sans-serif`;
    }
    ctx.fillText(text, xPos, yPos);
  };

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  leftItems.forEach((item) => {
    const x = item.pos.x;
    const y = item.pos.y;
    const lines = getItemLines(item.id, item.value);
    const lineCount = lines.length;

    // Dynamically adjust font size & position for edge cases with comfortable line spacing
    let effectiveFontSize = config.valueFontSize || 25;
    let lineSpacing = 28;
    let yOffset = 0;

    if (lineCount >= 3) {
      // 3 Lines (e.g. Karanam 1, 2, and 3): Keep font height just like 2 lines as requested
      effectiveFontSize = Math.max(15, (config.valueFontSize || 25) - 3);
      lineSpacing = 26; // Ample spacing so Telugu diacritics and sub-consonants never overlap
      yOffset = -15;
    } else if (lineCount === 2) {
      // 2 Lines (e.g. Tithi 1 & 2, Nakshatram 1 & 2, Yogam 1 & 2, Durmuhurtham 1 & 2, Varjyam 1 & 2)
      effectiveFontSize = Math.max(15, (config.valueFontSize || 25) - 3);
      lineSpacing = 28; // Increased further so upper matras and bottom sub-letters have zero overlap
      yOffset = -9;
    } else {
      // 1 Line (Standard): default font size & position
      effectiveFontSize = config.valueFontSize || 25;
      lineSpacing = 28;
      yOffset = 0;
    }

    if (showLabels) {
      // Draw Label
      ctx.font = labelFont;
      ctx.fillStyle = labelColor;
      ctx.fillText(item.label, x, y);

      ctx.fillStyle = valueColor;

      if (isHorizontal) {
        // Horizontal: label and value side-by-side with labelValueSpacing horizontal gap
        const labelWidth = ctx.measureText(item.label).width;
        const valX = x + labelWidth + labelValueSpacing;
        const startY = y + yOffset * 0.5;
        const maxW = Math.max(120, 485 - valX);

        lines.forEach((lineText, lineIdx) => {
          drawFittedLine(lineText, valX, startY + lineIdx * lineSpacing, effectiveFontSize, maxW);
        });
      } else {
        // Vertical: value below label with slightly adjusted startY to fit
        const startY = y + labelValueSpacing + yOffset;
        const maxW = Math.max(150, 485 - x);

        lines.forEach((lineText, lineIdx) => {
          drawFittedLine(lineText, x, startY + lineIdx * lineSpacing, effectiveFontSize, maxW);
        });
      }
    } else {
      // Value only
      ctx.fillStyle = valueColor;
      const maxW = Math.max(150, 485 - x);

      let startY = y;
      if (lineCount === 2) {
        startY = y - 13;
      } else if (lineCount >= 3) {
        startY = y - 24;
      }

      lines.forEach((lineText, lineIdx) => {
        drawFittedLine(lineText, x, startY + lineIdx * lineSpacing, effectiveFontSize, maxW);
      });
    }
  });
  ctx.restore();

  // 4. Render Right Column Text Fields (Next to the 7 Right Icons)
  const rightItems = [
    { 
      id: 'rahuKalam',
      label: 'రాహు కాలం :', 
      value: record.rahuKalam || '', 
      pos: config.fieldPositions?.rahuKalam || { x: 570, y: 481 }
    },
    { 
      id: 'gulikaKalam',
      label: 'గుళిక కాలం :', 
      value: record.gulikaKalam || '', 
      pos: config.fieldPositions?.gulikaKalam || { x: 570, y: 584 }
    },
    { 
      id: 'yamagandam',
      label: 'యమగండము :', 
      value: record.yamagandam || '', 
      pos: config.fieldPositions?.yamagandam || { x: 570, y: 688 }
    },
    { 
      id: 'abhijit',
      label: 'అభిజిత్ :', 
      value: record.abhijit || '', 
      pos: config.fieldPositions?.abhijit || { x: 570, y: 782 }
    },
    { 
      id: 'durmuhurtham',
      label: 'దుర్ముహూర్తములు :', 
      value: record.durmuhurtham || '', 
      pos: config.fieldPositions?.durmuhurtham || { x: 570, y: 878 }
    },
    { 
      id: 'amritakalam',
      label: 'అమృతకాలము :', 
      value: record.amritakalam || '', 
      pos: config.fieldPositions?.amritakalam || { x: 570, y: 984 }
    },
    { 
      id: 'varjyam',
      label: 'వర్జ్యం :', 
      value: record.varjyam || '', 
      pos: config.fieldPositions?.varjyam || { x: 570, y: 1060 }
    }
  ];

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  rightItems.forEach((item) => {
    const x = item.pos.x;
    const y = item.pos.y;
    const lines = getItemLines(item.id, item.value);
    const lineCount = lines.length;

    // Dynamically adjust font size & position for edge cases
    let effectiveFontSize = config.valueFontSize || 25;
    let lineSpacing = 28;
    let yOffset = 0;

    if (lineCount >= 3) {
      // 3 Lines: Keep font height just like 2 lines as requested
      effectiveFontSize = Math.max(15, (config.valueFontSize || 25) - 3);
      lineSpacing = 26;
      yOffset = -15;
    } else if (lineCount === 2) {
      // 2 Lines: slightly reduce font size & shift position up
      effectiveFontSize = Math.max(15, (config.valueFontSize || 25) - 3);
      lineSpacing = 28;
      yOffset = -9;
    } else {
      // 1 Line: standard
      effectiveFontSize = config.valueFontSize || 25;
      lineSpacing = 28;
      yOffset = 0;
    }

    const itemValueFont = `bold ${effectiveFontSize}px 'Noto Sans Telugu', sans-serif`;

    if (showLabels) {
      ctx.font = labelFont;
      ctx.fillStyle = labelColor;
      ctx.fillText(item.label, x, y);

      ctx.fillStyle = valueColor;

      if (isHorizontal) {
        // Horizontal: label and value side-by-side with labelValueSpacing horizontal gap
        const labelWidth = ctx.measureText(item.label).width;
        const valX = x + labelWidth + labelValueSpacing;
        const startY = y + yOffset * 0.5;
        const maxW = Math.max(120, width - valX - 28);

        lines.forEach((lineText, lineIdx) => {
          drawFittedLine(lineText, valX, startY + lineIdx * lineSpacing, effectiveFontSize, maxW);
        });
      } else {
        // Vertical: value below label with slightly adjusted startY to fit
        const startY = y + labelValueSpacing + yOffset;
        const maxW = Math.max(150, width - x - 28);

        lines.forEach((lineText, lineIdx) => {
          drawFittedLine(lineText, x, startY + lineIdx * lineSpacing, effectiveFontSize, maxW);
        });
      }
    } else {
      ctx.fillStyle = valueColor;
      const maxW = Math.max(150, width - x - 28);

      let startY = y;
      if (lineCount === 2) {
        startY = y - 13;
      } else if (lineCount >= 3) {
        startY = y - 24;
      }

      lines.forEach((lineText, lineIdx) => {
        drawFittedLine(lineText, x, startY + lineIdx * lineSpacing, effectiveFontSize, maxW);
      });
    }
  });
  ctx.restore();
}

/**
 * Draws rounded rectangle path
 */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  fill = false,
  stroke = true
): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}

/**
 * Clean canvas backdrop while Template.png loads
 */
function drawCleanCanvasFallback(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
): void {
  ctx.fillStyle = '#060E20';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, w - 24, h - 24);

  ctx.save();
  ctx.fillStyle = 'rgba(255, 248, 234, 0.95)';
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2;
  roundRect(ctx, 30, 360, w - 60, 760, 16, true, true);
  ctx.restore();
}

/**
 * Utility to convert canvas to data URL image
 */
export function exportCanvasAsDataURL(
  canvas: HTMLCanvasElement,
  type: 'image/png' | 'image/jpeg' = 'image/png',
  quality = 0.95
): string {
  return canvas.toDataURL(type, quality);
}

/**
 * Utility to convert canvas to Blob
 */
export function exportCanvasAsBlob(
  canvas: HTMLCanvasElement,
  type: 'image/png' | 'image/jpeg' = 'image/png',
  quality = 0.95
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        resolve(blob);
      },
      type,
      quality
    );
  });
}
