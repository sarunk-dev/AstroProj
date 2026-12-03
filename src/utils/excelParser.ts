import * as XLSX from 'xlsx';
import { PanchangamRecord } from '../types';

const TELUGU_MONTHS = [
  'జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్',
  'జూలై', 'ఆగష్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్'
];

const TELUGU_WEEKDAYS = [
  'ఆదివారము', 'సోమవారము', 'మంగళవారము', 'బుధవారము',
  'గురువారము', 'శుక్రవారము', 'శనివారము'
];

/**
 * Converts Excel date serial number or date string into ISO date and Telugu display date
 */
export function formatExcelDate(rawDate: any): { dateIso: string; displayDate: string; weekday: string } {
  if (typeof rawDate === 'number' && !isNaN(rawDate)) {
    // Excel epoch calculation: 25569 days between 1899-12-30 and 1970-01-01
    const ms = Math.round((rawDate - 25569) * 86400 * 1000);
    const date = new Date(ms);
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();
    const day = date.getUTCDate();
    const weekdayIdx = date.getUTCDay();

    const dayStr = String(day).padStart(2, '0');
    const monthStr = String(month + 1).padStart(2, '0');
    const dateIso = `${year}-${monthStr}-${dayStr}`;
    const displayDate = `${dayStr} ${TELUGU_MONTHS[month]} ${year}`;
    const weekday = TELUGU_WEEKDAYS[weekdayIdx];

    return { dateIso, displayDate, weekday };
  }

  const str = String(rawDate || '').trim();
  if (!str) {
    return { dateIso: '2026-08-01', displayDate: '01 ఆగష్టు 2026', weekday: 'శనివారము' };
  }

  // Check if string is a numeric string (e.g. "46235")
  const numVal = Number(str);
  if (!isNaN(numVal) && numVal > 30000 && numVal < 70000) {
    return formatExcelDate(numVal);
  }

  // Parse DD-MM-YYYY or YYYY-MM-DD
  const parts = str.split(/[-/.]/);
  if (parts.length === 3) {
    let year = 2026;
    let month = 7; // 0-indexed (August)
    let day = 1;

    if (parts[0].length === 4) {
      // YYYY-MM-DD
      year = parseInt(parts[0], 10);
      month = Math.max(0, parseInt(parts[1], 10) - 1);
      day = parseInt(parts[2], 10);
    } else {
      // DD-MM-YYYY or DD-MM-YY
      day = parseInt(parts[0], 10);
      month = Math.max(0, parseInt(parts[1], 10) - 1);
      year = parseInt(parts[2], 10);
      if (year < 100) year += 2000;
    }

    const d = new Date(Date.UTC(year, month, day));
    const dayStr = String(day).padStart(2, '0');
    const monthStr = String(month + 1).padStart(2, '0');
    const dateIso = `${year}-${monthStr}-${dayStr}`;
    const displayDate = `${dayStr} ${TELUGU_MONTHS[month] || 'ఆగష్టు'} ${year}`;
    const weekday = TELUGU_WEEKDAYS[d.getUTCDay()];

    return { dateIso, displayDate, weekday };
  }

  return { dateIso: '2026-08-01', displayDate: str, weekday: 'శనివారము' };
}

/**
 * Normalizes cell value to trimmed string, filtering out empty or "-" or "none"
 */
function cleanVal(v: any): string {
  if (v === null || v === undefined) return '';
  const s = String(v).trim();
  if (s === '-' || s === '--' || s === 'null' || s === 'undefined') return '';
  return s;
}

/**
 * Finds column value by checking multiple candidate header names or index
 */
function getCol(row: any, candidates: string[], fallbackIdx?: number, rowArr?: any[]): string {
  for (const c of candidates) {
    if (row[c] !== undefined && row[c] !== null && String(row[c]).trim() !== '') {
      return cleanVal(row[c]);
    }
  }
  // Try case-insensitive / trimmed match
  const keys = Object.keys(row);
  for (const c of candidates) {
    const cleanCand = c.replace(/\s+/g, '').toLowerCase();
    for (const k of keys) {
      if (k.replace(/\s+/g, '').toLowerCase() === cleanCand) {
        if (row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== '') {
          return cleanVal(row[k]);
        }
      }
    }
  }
  if (fallbackIdx !== undefined && rowArr && rowArr[fallbackIdx] !== undefined) {
    return cleanVal(rowArr[fallbackIdx]);
  }
  return '';
}

/**
 * Combines multiple edge case field values (e.g. Nakshatram 1 and 2)
 */
function extractEdgeCaseList(...values: (string | undefined)[]): string[] {
  const result: string[] = [];
  for (const v of values) {
    const cleaned = cleanVal(v);
    if (cleaned && cleaned !== 'లేదు' && cleaned !== 'ఏదీకాదు') {
      result.push(cleaned);
    }
  }
  return result;
}

/**
 * Parses an Excel file (.xlsx, .xls) buffer into an array of PanchangamRecords
 * with full support for edge cases:
 * - Nakshatram 1 & 2
 * - Yogam 1 & 2
 * - Karanam 1, 2, & 3
 * - Durmuhurtham 1 & 2
 * - Varjyam 1 & 2
 */
export function parsePanchangamExcelBuffer(arrayBuffer: ArrayBuffer | Uint8Array): PanchangamRecord[] {
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('Excel file has no sheets.');
  }

  // Pick first sheet
  const firstSheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[firstSheetName];
  if (!sheet) {
    throw new Error('Could not access worksheet data.');
  }

  // Get as objects
  const rawRows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: '' });
  // Also get as 2D array for indexed column fallback
  const rawArray: any[][] = XLSX.utils.sheet_to_json(sheet, { header: 1 });

  if (rawRows.length === 0 && rawArray.length <= 1) {
    return [];
  }

  const records: PanchangamRecord[] = [];

  for (let i = 0; i < rawRows.length; i++) {
    const row = rawRows[i];
    const rowArr = rawArray[i + 1] || []; // 0 is header

    // 1. Date
    const rawDate = row['Date'] ?? row['date'] ?? row['తేదీ'] ?? rowArr[0];
    const dateParsed = formatExcelDate(rawDate);

    // 2. Weekday
    const weekdayCell = getCol(row, ['వారంలో రోజు', 'వారం', 'weekday', 'day'], 5, rowArr);
    const weekday = weekdayCell || dateParsed.weekday;

    // 3. Sun timings
    const sunrise = getCol(row, ['సూర్యోదయము', 'సూర్యోదయం', 'sunrise'], 1, rowArr) || 'ఉ.05:55';
    const sunset = getCol(row, ['సూర్యాస్తమయము', 'సూర్యాస్తమయం', 'sunset'], 2, rowArr) || 'సా.06:49';

    // 4. Header details (Samvatsaram, Ayanam, Masam, Paksham)
    let saka = getCol(row, ['శక సంవత్', 'సంవత్సరము', 'సంవత్సరం', 'samvatsaram'], 3, rowArr);
    if (saka && !saka.includes('సంవత్సర')) {
      saka = `శ్రీ ${saka} నామ సంవత్సరం`;
    }
    const samvatsaram = saka || 'శ్రీ పరాభవ నామ సంవత్సరం';

    // Ayanam: August is Dakshinayanam (Southward sun course)
    const ayanam = 'దక్షిణాయణం';
    const masam = getCol(row, ['చాంద్రమాసం', 'మాసం', 'masam'], 4, rowArr) || 'ఆషాఢము';
    const paksham = getCol(row, ['పక్షములు', 'పక్షం', 'paksham'], 6, rowArr) || 'కృష్ణ పక్షం';

    // 5. Tithi (Tithi is ALWAYS 1 line only, read strictly from 'తిథులు')
    const tithi = getCol(row, ['తిథులు', 'తిథి', 'tithi'], 7, rowArr) || '';

    // 6. Nakshatram (Edge Case: Nakshatram 1 & Nakshatram 2)
    const nak1 = getCol(row, ['నక్షత్రములు', 'నక్షత్రం', 'nakshatram'], 8, rowArr);
    const nak2 = getCol(row, ['నక్షత్రములు 2', 'నక్షత్రం 2', 'nakshatram 2', 'nakshatram2'], 9, rowArr);
    const nakshatramList = extractEdgeCaseList(nak1, nak2);
    const nakshatram = nakshatramList.length > 0 ? nakshatramList.join(', ') : (nak1 || '');

    // 7. Yogam (Edge Case: Yogam 1 & Yogam 2)
    const yog1 = getCol(row, ['యోగాలు', 'యోగం', 'yogam'], 10, rowArr);
    const yog2 = getCol(row, ['యోగాలు 2', 'యోగం 2', 'yogam 2', 'yogam2'], 11, rowArr);
    const yogamList = extractEdgeCaseList(yog1, yog2);
    const yogam = yogamList.length > 0 ? yogamList.join(', ') : (yog1 || '');

    // 8. Karanam (Edge Case: Karanam 1, Karanam 2, and Karanam 3)
    const kar1 = getCol(row, ['కరణములు', 'కరణం', 'karanam'], 12, rowArr);
    const kar2 = getCol(row, ['కరణములు 2', 'కరణం 2', 'karanam 2', 'karanam2'], 13, rowArr);
    const kar3 = getCol(row, ['కరణములు 3', 'కరణం 3', 'karanam 3', 'karanam3'], 14, rowArr);
    const karanamList = extractEdgeCaseList(kar1, kar2, kar3);
    const karanam = karanamList.length > 0 ? karanamList.join(', ') : (kar1 || '');

    // 9. Rahu, Gulika, Yamagandam, Abhijit
    const rahuKalam = getCol(row, ['రాహు కాలం', 'రాహుకాలం', 'rahu'], 15, rowArr) || '';
    const gulikaKalam = getCol(row, ['గుళిక కాలం', 'గుళికకాలం', 'gulika'], 16, rowArr) || '';
    const yamagandam = getCol(row, ['యమగండము', 'యమగండం', 'yamagandam'], 17, rowArr) || '';
    const abhijit = getCol(row, ['అభిజిత్', 'abhijit'], 18, rowArr) || 'ఏదీకాదు';

    // 10. Durmuhurtham (Edge Case: Durmuhurtham 1 & Durmuhurtham 2)
    const dur1 = getCol(row, ['దుర్ముహుర్తములు', 'దుర్ముహూర్తం', 'దుర్ముహూర్తములు', 'durmuhurtham'], 19, rowArr);
    const dur2 = getCol(row, ['దుర్ముహుర్తములు 2', 'దుర్ముహూర్తం 2', 'durmuhurtham 2', 'durmuhurtham2'], 20, rowArr);
    const durmuhurthamList = extractEdgeCaseList(dur1, dur2);
    const durmuhurtham = durmuhurthamList.length > 0 ? durmuhurthamList.join(', ') : (dur1 || '');

    // 11. Amritakalam
    const amritakalam = getCol(row, ['అమృతకాలము', 'అమృతకాలం', 'amritakalam'], 21, rowArr) || '';

    // 12. Varjyam (Edge Case: Varjyam 1 & Varjyam 2)
    const var1 = getCol(row, ['వర్జ్యం', 'వర్జ్యం 1', 'varjyam'], 22, rowArr);
    const var2 = getCol(row, ['వర్జ్యం 2', 'varjyam 2', 'varjyam2'], 23, rowArr);
    const varjyamList = extractEdgeCaseList(var1, var2);
    const varjyam = varjyamList.length > 0 ? varjyamList.join(', ') : (cleanVal(var1) || 'లేదు');

    const id = `p-${dateParsed.dateIso}-${i + 1}`;

    records.push({
      id,
      date: dateParsed.dateIso,
      displayDate: dateParsed.displayDate,
      weekday,
      samvatsaram,
      ayanam,
      masam,
      paksham,
      sunrise,
      sunset,
      tithi,
      nakshatram,
      yogam,
      karanam,
      rahuKalam,
      gulikaKalam,
      yamagandam,
      abhijit,
      durmuhurtham,
      amritakalam,
      varjyam,
      // Attached edge-case lists for fine-grained multi-line rendering
      nakshatramList: nakshatramList.length > 1 ? nakshatramList : undefined,
      yogamList: yogamList.length > 1 ? yogamList : undefined,
      karanamList: karanamList.length > 1 ? karanamList : undefined,
      durmuhurthamList: durmuhurthamList.length > 1 ? durmuhurthamList : undefined,
      varjyamList: varjyamList.length > 1 ? varjyamList : undefined
    });
  }

  return records;
}

/**
 * Helper to parse a File object from an <input type="file"> event
 */
export async function parsePanchangamExcelFile(file: File): Promise<PanchangamRecord[]> {
  const buffer = await file.arrayBuffer();
  return parsePanchangamExcelBuffer(buffer);
}
