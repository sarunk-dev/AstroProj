import { PanchangamRecord } from '../types';

/**
 * Parses CSV or tab-separated text copied from Excel/Google Sheets into PanchangamRecord array
 */
export function parsePanchangamSpreadsheetText(rawText: string): PanchangamRecord[] {
  if (!rawText || !rawText.trim()) return [];

  const lines = rawText.trim().split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length === 0) return [];

  // Determine delimiter: tab (\t) or comma (,)
  const firstLine = lines[0];
  const delimiter = firstLine.includes('\t') ? '\t' : ',';

  // Extract header row if present
  let startIndex = 0;
  const headerCols = firstLine.split(delimiter).map(c => c.trim().toLowerCase());
  
  const isHeaderRow = headerCols.some(col => 
    col.includes('date') || col.includes('తేదీ') || col.includes('సూర్యోదయం') || col.includes('శక')
  );

  if (isHeaderRow) {
    startIndex = 1;
  }

  const records: PanchangamRecord[] = [];

  for (let i = startIndex; i < lines.length; i++) {
    const cols = lines[i].split(delimiter).map(c => c.trim());
    if (cols.length < 3) continue;

    const rawDate = cols[0] || `0${i}-08-26`;
    const formattedDate = parseDateToIso(rawDate);

    // Map columns matching Image 3 format
    // Cols: Date, Sunrise, Sunset, Saka, Chandramana, Weekday, Paksham, Tithulu, Nakshatram 1, Nakshatram 2, Yogalu 1, Yogalu 2, Karanam 1, Karanam 2, Karanam 3, Rahu, Gulika, Yamagandam, Abhijit, Durmuhurtham 1, Durmuhurtham 2, Amritakalam, Varjyam 1, Varjyam 2
    
    const sunrise = cols[1] || 'ఉ.05:55';
    const sunset = cols[2] || 'సా.06:49';
    const samvatsaram = cols[3] ? `శ్రీ ${cols[3]} నామ సంవత్సరం` : 'శ్రీ పరాభవ నామ సంవత్సరం';
    const ayanam = 'ఉత్తరాయణం';
    const masam = cols[4] || 'ఆషాఢము';
    const weekday = cols[5] || 'శనివారము';
    const paksham = cols[6] || 'కృష్ణ పక్షం';
    const tithi = cols[7] || '';
    
    // Combine multi-column fields if present
    const nakshatram = combineFields(cols[8], cols[9]);
    const yogam = combineFields(cols[10], cols[11]);
    const karanam = combineFields(cols[12], cols[13], cols[14]);
    
    const rahuKalam = cols[15] || '';
    const gulikaKalam = cols[16] || '';
    const yamagandam = cols[17] || '';
    const abhijit = cols[18] || '';
    const durmuhurtham = combineFields(cols[19], cols[20]);
    const amritakalam = cols[21] || '';
    const varjyam = combineFields(cols[22], cols[23]);

    records.push({
      id: `p-${formattedDate}-${Math.random().toString(36).substring(2, 7)}`,
      date: formattedDate,
      displayDate: formatDisplayDate(rawDate),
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
      varjyam
    });
  }

  return records;
}

function combineFields(...fields: (string | undefined)[]): string {
  return fields.filter(f => f && f.trim() && f.trim() !== 'లేదు' && f.trim() !== '-').join(', ');
}

function parseDateToIso(dateStr: string): string {
  if (!dateStr) return '2026-08-01';
  // DD-MM-YY or DD-MM-YYYY
  const parts = dateStr.split(/[-/.]/);
  if (parts.length === 3) {
    let day = parts[0].padStart(2, '0');
    let month = parts[1].padStart(2, '0');
    let year = parts[2];
    if (year.length === 2) year = `20${year}`;
    return `${year}-${month}-${day}`;
  }
  return '2026-08-01';
}

function formatDisplayDate(dateStr: string): string {
  const teluguMonths: Record<string, string> = {
    '01': 'జనవరి', '02': 'ఫిబ్రవరి', '03': 'మార్చి', '04': 'ఏప్రిల్',
    '05': 'మే', '06': 'జూన్', '07': 'జూలై', '08': 'ఆగష్టు',
    '09': 'సెప్టెంబర్', '10': 'అక్టోబర్', '11': 'నవంబర్', '12': 'డిసెంబర్'
  };

  const parts = dateStr.split(/[-/.]/);
  if (parts.length === 3) {
    const day = parts[0].padStart(2, '0');
    const monthKey = parts[1].padStart(2, '0');
    let year = parts[2];
    if (year.length === 2) year = `20${year}`;
    const monthTelugu = teluguMonths[monthKey] || 'ఆగష్టు';
    return `${day} ${monthTelugu} ${year}`;
  }
  return dateStr;
}
