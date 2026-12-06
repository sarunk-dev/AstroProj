import { PanchangamRecord, TemplateConfig } from '../types';

let cachedHorizontalTemplateImage: HTMLImageElement | null = null;

export function getCachedHorizontalTemplateImage(): HTMLImageElement | null {
  return cachedHorizontalTemplateImage;
}

export function setCachedHorizontalTemplateImage(img: HTMLImageElement | null): void {
  cachedHorizontalTemplateImage = img;
}

/**
 * Loads an image by URL or data URI and caches it
 */
export function getHorizontalTemplateImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (cachedHorizontalTemplateImage && cachedHorizontalTemplateImage.src === url) {
      resolve(cachedHorizontalTemplateImage);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      cachedHorizontalTemplateImage = img;
      resolve(img);
    };
    img.onerror = () => {
      resolve(null);
    };
    img.src = url;
  });
}

/**
 * Draws the complete procedural 16:9 HD horizontal template artwork (1920 × 1080)
 * Matching the Telugu calendar broadcast style with temple deities, lamps, parchment card, and 4 columns of icons
 */
export function drawProceduralHorizontalBackground(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.save();

  // 1. Navy Blue Deep Vignette Background
  const bgGrad = ctx.createRadialGradient(width / 2, height / 2, 200, width / 2, height / 2, 1100);
  bgGrad.addColorStop(0, '#0a1d48');
  bgGrad.addColorStop(0.6, '#061333');
  bgGrad.addColorStop(1, '#020718');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle golden ornate border frame
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, width - 32, height - 32);

  ctx.strokeStyle = '#854d0e';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(24, 24, width - 48, height - 48);

  // Corner ornaments
  const drawCorner = (cx: number, cy: number, rot: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(28, 28, 20, Math.PI, 1.5 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(32, 32, 4, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  };
  drawCorner(20, 20, 0);
  drawCorner(width - 20, 20, Math.PI / 2);
  drawCorner(width - 20, height - 20, Math.PI);
  drawCorner(20, height - 20, -Math.PI / 2);

  // Hanging Oil Lamps (దీపాలు) on Top
  const drawLamp = (lx: number, ly: number) => {
    ctx.save();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    // Chain
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    // Bell/Lamp body
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(lx, ly + 14, 14, 0, Math.PI);
    ctx.fill();
    // Flame
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(lx - 5, ly + 14);
    ctx.quadraticCurveTo(lx, ly - 4, lx, ly - 8);
    ctx.quadraticCurveTo(lx, ly - 4, lx + 5, ly + 14);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(lx, ly + 6, 3, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  };
  drawLamp(560, 95);
  drawLamp(1360, 95);

  // Top Left Shrine: Sri Venkateswara Arch
  ctx.save();
  ctx.translate(110, 160);
  ctx.fillStyle = 'rgba(234, 179, 8, 0.15)';
  ctx.beginPath();
  ctx.arc(0, 0, 90, 0, 2 * Math.PI);
  ctx.fill();
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -10, 65, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 50px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🛕', 0, -10);
  ctx.restore();

  // Top Right: Padmaja Rani / Namaste Icon
  ctx.save();
  ctx.translate(1780, 160);
  ctx.fillStyle = 'rgba(234, 179, 8, 0.15)';
  ctx.beginPath();
  ctx.arc(0, 0, 80, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 45px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🙏', 0, -5);
  ctx.restore();

  // Top Center Header Titles
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Subhadinam (శుభదినం)
  ctx.font = '600 32px "Noto Sans Telugu", sans-serif';
  ctx.fillStyle = '#fef9c3';
  ctx.shadowColor = '#ca8a04';
  ctx.shadowBlur = 10;
  ctx.fillText('✦  శుభదినం  ✦', width / 2, 58);
  ctx.shadowBlur = 0;

  // Neti Panchangam (నేటి పంచాంగం) in Large Radiant Gold
  ctx.font = 'bold 64px "Noto Sans Telugu", sans-serif';
  ctx.fillStyle = '#fef08a';
  ctx.shadowColor = '#06b6d4';
  ctx.shadowBlur = 16;
  ctx.fillText('నేటి పంచాంగం', width / 2, 130);
  ctx.shadowBlur = 0;

  // Decorative filigree ribbon under title
  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 180, 185);
  ctx.lineTo(width / 2 - 30, 185);
  ctx.arc(width / 2, 185, 12, Math.PI, 0);
  ctx.moveTo(width / 2 + 30, 185);
  ctx.lineTo(width / 2 + 180, 185);
  ctx.stroke();

  // 2. Central Dark Maroon Plaque for Date & Year Header
  const plaqueX = width / 2 - 420;
  const plaqueY = 230;
  const plaqueW = 840;
  const plaqueH = 110;
  const plaqueR = 24;

  // Plaque drop shadow
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;

  // Plaque background (Deep rich maroon)
  ctx.fillStyle = '#3f060a';
  roundRect(ctx, plaqueX, plaqueY, plaqueW, plaqueH, plaqueR);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Plaque gold ornamental border
  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 3.5;
  roundRect(ctx, plaqueX, plaqueY, plaqueW, plaqueH, plaqueR);
  ctx.stroke();

  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.2;
  roundRect(ctx, plaqueX + 5, plaqueY + 5, plaqueW - 10, plaqueH - 10, plaqueR - 4);
  ctx.stroke();

  // 3. Central Cream Parchment Card (Holds 4 Columns)
  const cardX = 40;
  const cardY = 365;
  const cardW = width - 80;
  const cardH = 610;
  const cardR = 24;

  ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;

  // Cream parchment fill
  ctx.fillStyle = '#faf3e3';
  roundRect(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Card double border
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2.5;
  roundRect(ctx, cardX, cardY, cardW, cardH, cardR);
  ctx.stroke();

  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 1.5;
  roundRect(ctx, cardX + 6, cardY + 6, cardW - 12, cardH - 12, cardR - 4);
  ctx.stroke();

  // 3 Vertical Dividers between 4 columns
  const dividerPositions = [
    cardX + cardW * 0.25,
    cardX + cardW * 0.50,
    cardX + cardW * 0.75
  ];

  dividerPositions.forEach(divX => {
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(divX, cardY + 20);
    ctx.lineTo(divX, cardY + cardH - 20);
    ctx.stroke();

    // Floral Diamond Pin at center
    ctx.fillStyle = '#d97706';
    ctx.save();
    ctx.translate(divX, cardY + cardH / 2);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  });

  // 4. Golden Icon Medallions & Underline Fields in the 4 Columns
  const iconsData = [
    // Column 1
    { x: 130, y: 442, emoji: '☀️', lineStartX: 200, lineEndX: 460 },
    { x: 130, y: 572, emoji: '🌅', lineStartX: 200, lineEndX: 460 },
    { x: 130, y: 702, emoji: '🌙', lineStartX: 200, lineEndX: 460 },

    // Column 2
    { x: 590, y: 442, emoji: '🕉️', lineStartX: 660, lineEndX: 920 },
    { x: 590, y: 572, emoji: '🏺', lineStartX: 660, lineEndX: 920 },
    { x: 590, y: 702, emoji: '🐍', lineStartX: 660, lineEndX: 920 },

    // Column 3
    { x: 1050, y: 442, emoji: '🪨', lineStartX: 1120, lineEndX: 1380 },
    { x: 1050, y: 572, emoji: '👑', lineStartX: 1120, lineEndX: 1380 },
    { x: 1050, y: 702, emoji: '☸️', lineStartX: 1120, lineEndX: 1380 },

    // Column 4
    { x: 1515, y: 442, emoji: '⏳', lineStartX: 1585, lineEndX: 1845 },
    { x: 1515, y: 572, emoji: '🏺', lineStartX: 1585, lineEndX: 1845 },
    { x: 1515, y: 702, emoji: '❌', lineStartX: 1585, lineEndX: 1845 },
    { x: 1450, y: 940, emoji: '⭐', lineStartX: 1510, lineEndX: 1780 }
  ];

  iconsData.forEach(item => {
    // Golden Circle Badge
    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(item.x, item.y, 24, 0, 2 * Math.PI);
    ctx.fill();

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(item.x, item.y, 24, 0, 2 * Math.PI);
    ctx.stroke();

    // Emoji / Icon
    ctx.font = '24px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.emoji, item.x, item.y + 1);

    // Golden Underline Path
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(item.lineStartX, item.y + 16);
    ctx.lineTo(item.lineEndX, item.y + 16);
    ctx.stroke();
  });

  // Center Bottom Decorative Star
  ctx.save();
  ctx.translate(width / 2, 840);
  ctx.fillStyle = '#1e3a8a';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  drawStar(ctx, 0, 0, 5, 26, 12);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 5. Bottom Social Footer Bar
  // Website Center Pill
  const pillW = 440;
  const pillH = 44;
  const pillX = width / 2 - pillW / 2;
  const pillY = height - 70;
  ctx.fillStyle = '#fffbeb';
  roundRect(ctx, pillX, pillY, pillW, pillH, 22);
  ctx.fill();
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2;
  roundRect(ctx, pillX, pillY, pillW, pillH, 22);
  ctx.stroke();

  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 22px "Noto Sans Telugu", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌐 www.padmamukhi.com', width / 2, pillY + 22);

  // YouTube handle (Left)
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px "Noto Sans Telugu", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('▶ @edupugantipadmarani', 160, pillY + 22);

  // Facebook handle (Right)
  ctx.textAlign = 'right';
  ctx.fillText('f Edupuganti Padmaja Rani', width - 160, pillY + 22);

  ctx.restore();
}

/**
 * Draws a star polygon
 */
function drawStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number) {
  let rot = (Math.PI / 2) * 3;
  let x = cx;
  let y = cy;
  const step = Math.PI / spikes;

  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    x = cx + Math.cos(rot) * outerRadius;
    y = cy + Math.sin(rot) * outerRadius;
    ctx.lineTo(x, y);
    rot += step;

    x = cx + Math.cos(rot) * innerRadius;
    y = cy + Math.sin(rot) * innerRadius;
    ctx.lineTo(x, y);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
}

/**
 * Draws a rounded rectangle
 */
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Renders complete Panchangam data onto a 1920 × 1080 canvas
 */
export function renderHorizontalPanchangamToCanvas(
  canvas: HTMLCanvasElement,
  record: PanchangamRecord,
  config: TemplateConfig,
  bgImage?: HTMLImageElement | null
): void {
  const width = config.width || 1920;
  const height = config.height || 1080;

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, width, height);

  // 1. Draw Background: Either user's custom uploaded image or procedural artwork
  const actualBg = (bgImage && bgImage.complete && bgImage.naturalWidth > 0)
    ? bgImage
    : (cachedHorizontalTemplateImage && cachedHorizontalTemplateImage.complete && cachedHorizontalTemplateImage.naturalWidth > 0)
      ? cachedHorizontalTemplateImage
      : null;

  if (actualBg) {
    ctx.drawImage(actualBg, 0, 0, width, height);
  } else {
    drawProceduralHorizontalBackground(ctx, width, height);
  }

  // Helper to extract lines for multi-line edge cases (uniformly across all fields including Tithi)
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

  // 2. Render Top Maroon Plaque Headers
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Subheader (Directly above the maroon plaque, optional stylish background box)
  const subPos = config.fieldPositions?.subHeader || { x: 960, y: 236 };
  const subText = `${record.samvatsaram} ${record.ayanam} • ${record.masam} • ${record.paksham}`;
  const subFontSize = config.subHeaderFontSize || 22;
  ctx.font = `bold ${subFontSize}px 'Noto Sans Telugu', 'Ramabhadra', sans-serif`;

  if (config.showSubHeaderBox !== false) {
    const textMetrics = ctx.measureText(subText);
    const padX = config.subHeaderBoxPaddingX ?? 24;
    const padY = config.subHeaderBoxPaddingY ?? 6;
    const boxW = textMetrics.width + padX * 2;
    const boxH = subFontSize + padY * 2 + 6;
    const boxX = subPos.x - boxW / 2;
    const boxY = subPos.y - boxH / 2;
    const radius = config.subHeaderBoxRadius ?? 14;

    ctx.save();
    ctx.beginPath();
    if (typeof (ctx as any).roundRect === 'function') {
      (ctx as any).roundRect(boxX, boxY, boxW, boxH, radius);
    } else {
      ctx.rect(boxX, boxY, boxW, boxH);
    }
    ctx.fillStyle = config.subHeaderBoxBgColor || '#3a080c';
    ctx.fill();

    if (config.subHeaderBoxBorderColor && config.subHeaderBoxBorderColor !== 'transparent') {
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = config.subHeaderBoxBorderColor || '#ca8a04';
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.fillStyle = config.subHeaderFontColor || (config.showSubHeaderBox !== false ? '#fef08a' : '#701414');
  ctx.fillText(subText, subPos.x, subPos.y);

  // Date Header (Inside Top Maroon Plaque)
  const datePos = config.fieldPositions?.dateHeader || { x: 960, y: 319 };
  const dateText = `${record.displayDate} - ${record.weekday}`;
  ctx.font = `700 ${config.dateFontSize || 39}px 'Ramaraja', 'Noto Sans Telugu', 'Ramabhadra', sans-serif`;
  ctx.fillStyle = config.dateHeaderFontColor || '#ffffff';
  ctx.fillText(dateText, datePos.x, datePos.y);
  ctx.restore();

  // 3. Render 13 Daily Fields in the 4 Parchment Columns + Star Position
  const showLabels = config.showLabels !== false;
  const isHorizontal = config.labelValueLayout === 'horizontal';
  const spacingX = config.labelValueSpacingX ?? config.labelValueSpacing ?? 8;
  const spacingY = config.labelValueSpacingY ?? config.labelValueSpacing ?? 26;
  const labelFont = `bold ${config.labelFontSize || 27}px 'Noto Sans Telugu', sans-serif`;
  const labelColor = config.labelFontColor || '#701414';
  const valueColor = config.valueFontColor || '#000000';

  const fieldsList = [
    // Column 1 (Icons: Sun, Sunset on water, Crescent Moon)
    { id: 'sunrise', label: 'సూర్యోదయం :', value: record.sunrise || '', defaultPos: { x: 195, y: 451 } },
    { id: 'sunset', label: 'సూర్యాస్తమయం :', value: record.sunset || '', defaultPos: { x: 195, y: 600 } },
    { id: 'tithi', label: 'తిథి :', value: record.tithi || '', defaultPos: { x: 195, y: 744 } },

    // Column 2 (Icons: Green Om, Kalasham, Serpent)
    { id: 'yogam', label: 'యోగాలు :', value: record.yogam || '', defaultPos: { x: 665, y: 442 } },
    { id: 'karanam', label: 'కరణములు :', value: record.karanam || '', defaultPos: { x: 665, y: 585 } },
    { id: 'rahuKalam', label: 'రాహు కాలం :', value: record.rahuKalam || '', defaultPos: { x: 665, y: 744 } },

    // Column 3 (Icons: Shiva Lingam, Devi face, Sudarshana Chakra)
    { id: 'gulikaKalam', label: 'గుళిక కాలం :', value: record.gulikaKalam || '', defaultPos: { x: 1135, y: 442 } },
    { id: 'yamagandam', label: 'యమగండము :', value: record.yamagandam || '', defaultPos: { x: 1135, y: 606 } },
    { id: 'abhijit', label: 'అభిజిత్ :', value: record.abhijit || '', defaultPos: { x: 1135, y: 744 } },

    // Column 4 (Icons: Hourglass, Puja Kalasham, Red X)
    { id: 'durmuhurtham', label: 'దుర్ముహూర్తములు :', value: record.durmuhurtham || '', defaultPos: { x: 1595, y: 442 } },
    { id: 'amritakalam', label: 'అమృతకాలము :', value: record.amritakalam || '', defaultPos: { x: 1595, y: 606 } },
    { id: 'varjyam', label: 'వర్జ్యం :', value: record.varjyam || '', defaultPos: { x: 1595, y: 741 } },

    // Column 4 / Star (Next to Star ⭐ icon at bottom right)
    { id: 'nakshatram', label: 'నక్షత్రములు :', value: record.nakshatram || '', defaultPos: { x: 1502, y: 880 } }
  ];

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const userInterSpacing = config.valueLineSpacing !== undefined ? config.valueLineSpacing : 30;

  const getColMaxWidth = (startX: number): number => {
    const colBoundaries = [490, 950, 1410, 1875];
    for (const bound of colBoundaries) {
      if (startX < bound) {
        return Math.max(140, bound - startX);
      }
    }
    return 280;
  };

  const drawFittedHorizLine = (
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

  fieldsList.forEach(item => {
    const pos = (config.fieldPositions as any)?.[item.id] || item.defaultPos;
    const x = pos.x;
    const y = pos.y;
    const lines = getItemLines(item.id, item.value);
    const lineCount = lines.length;

    let effectiveFontSize = config.valueFontSize || 25;
    let lineSpacing = userInterSpacing;
    let yOffset = 0;

    if (lineCount >= 3) {
      effectiveFontSize = Math.max(16, (config.valueFontSize || 25) - 3);
      lineSpacing = Math.max(18, userInterSpacing - 3);
      yOffset = -8;
    } else if (lineCount === 2) {
      effectiveFontSize = Math.max(17, (config.valueFontSize || 25) - 2);
      lineSpacing = userInterSpacing;
      yOffset = -4;
    } else {
      effectiveFontSize = config.valueFontSize || 25;
      lineSpacing = userInterSpacing;
      yOffset = 0;
    }

    if (showLabels) {
      ctx.font = labelFont;
      ctx.fillStyle = labelColor;
      ctx.fillText(item.label, x, y);

      ctx.fillStyle = valueColor;

      if (isHorizontal) {
        // Inline Horizontal (Side-by-side with spacingX gap)
        const labelWidth = ctx.measureText(item.label).width;
        const valX = x + labelWidth + spacingX;
        const startY = y + yOffset * 0.5;
        const maxW = getColMaxWidth(valX);

        lines.forEach((lineText, idx) => {
          drawFittedHorizLine(lineText, valX, startY + idx * lineSpacing, effectiveFontSize, maxW);
        });
      } else {
        // Stacked Vertical: Label on top, Value underneath with spacingY gap
        const startY = y + spacingY + yOffset;
        const maxW = getColMaxWidth(x);
        lines.forEach((lineText, idx) => {
          drawFittedHorizLine(lineText, x, startY + idx * lineSpacing, effectiveFontSize, maxW);
        });
      }
    } else {
      // Value Only (Placed directly on coordinate / underline)
      ctx.fillStyle = valueColor;
      const maxW = getColMaxWidth(x);

      let startY = y;
      if (lineCount === 2) {
        startY = y - 12;
      } else if (lineCount >= 3) {
        startY = y - 22;
      }

      lines.forEach((lineText, idx) => {
        drawFittedHorizLine(lineText, x, startY + idx * lineSpacing, effectiveFontSize, maxW);
      });
    }
  });

  ctx.restore();
}

/**
 * Export canvas to data URL (PNG)
 */
export function exportHorizontalCanvasAsDataURL(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/png', 1.0);
}

/**
 * Export canvas as Blob
 */
export function exportHorizontalCanvasAsBlob(canvas: HTMLCanvasElement, type: string = 'image/png'): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      resolve(blob);
    }, type, 1.0);
  });
}
