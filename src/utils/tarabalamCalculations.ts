import { PanchangamRecord } from '../types';
import {
  NAKSHATRAS,
  NAKSHATRA_TRIOS,
  NakshatraInfo,
  TARAS,
  TarabalamPosterData,
  TarabalamRow,
  TrioTarabalamRow
} from '../types/tarabalam';
import {
  DEFAULT_COORDINATES,
  calculateSunriseSunset,
  moonSiderealLongitude
} from './astronomy';
import { PanchangLocation } from './panchangCalculations';

/**
 * Universal Pure Mathematical Tarabalam Formula:
 * Count forward from Birth Nakshatra to Day Nakshatra (inclusive = 1).
 * Wraps seamlessly across all 27 Nakshatras and 9 Taras.
 */
export function calculateTarabalam(
  dayNakshatraIndex: number,
  birthNakshatraIndex: number
): {
  count: number;
  taraNumber: number;
  paryaya: number;
  paryayaTelugu: string;
} {
  const count = (((dayNakshatraIndex - birthNakshatraIndex) % 27 + 27) % 27) + 1;
  const taraNumber = ((count - 1) % 9) + 1;
  const paryaya = Math.floor((count - 1) / 9) + 1;

  let paryayaTelugu = 'ప్రథమ పర్యాయము (జన్మ చక్రం)';
  if (paryaya === 2) paryayaTelugu = 'ద్వితీయ పర్యాయము (అనుజన్మ చక్రం)';
  if (paryaya === 3) paryayaTelugu = 'తృతీయ పర్యాయము (త్రిజన్మ చక్రం)';

  return { count, taraNumber, paryaya, paryayaTelugu };
}

/**
 * Generates the 9-Trio grouped Tarabalam rows.
 */
export function generateTrioRows(dayNakshatra: NakshatraInfo): TrioTarabalamRow[] {
  return NAKSHATRA_TRIOS.map((group) => {
    const { taraNumber } = calculateTarabalam(dayNakshatra.index, group.nakshatras[0].index);
    const tara = TARAS[taraNumber];

    return {
      groupId: group.groupId,
      nakshatra1: group.nakshatras[0],
      nakshatra2: group.nakshatras[1],
      nakshatra3: group.nakshatras[2],
      lordTelugu: group.lordTelugu,
      taraNumber,
      tara
    };
  });
}

/**
 * Generates all 27 individual Birth Nakshatra Tarabalam rows.
 */
export function generateAll27Rows(dayNakshatra: NakshatraInfo): TarabalamRow[] {
  return NAKSHATRAS.map((birthNakshatra) => {
    const { count, taraNumber, paryaya, paryayaTelugu } = calculateTarabalam(
      dayNakshatra.index,
      birthNakshatra.index
    );
    const tara = TARAS[taraNumber];

    return {
      birthNakshatra,
      dayNakshatra,
      count,
      taraNumber,
      paryaya,
      paryayaTelugu,
      tara
    };
  });
}

const NAKSHATRA_ALIASES: Record<string, number> = {
  మఘ: 9,
  మఖ: 9,
  శతభిషం: 23,
  శతభిష: 23,
  శ్రవణ: 21,
  శ్రవణం: 21,
  ధనిష్ట: 22,
  ధనిష్ఠ: 22
};

/**
 * Extracts the primary sunrise Nakshatra and its end-time string from a PanchangamRecord,
 * falling back to astronomical calculation if needed so Tarabalam stays 100% synced.
 */
export function resolveDayNakshatraFromRecord(
  record: PanchangamRecord,
  location: PanchangLocation = DEFAULT_COORDINATES
): { dayNakshatra: NakshatraInfo; dayNakshatraPada: number; dayNakshatraEndTimeStr: string } {
  const primaryText = (record.nakshatramList?.[0] || record.nakshatram || '').split(',')[0].trim();

  // Compute astronomical Nakshatra & Pada at sunrise for fallback & pada info
  let astroIndex = 0;
  let astroPada = 1;
  const parts = (record.date || '').split('-').map(Number);
  if (parts.length === 3 && parts[0] && parts[1] && parts[2]) {
    const sun = calculateSunriseSunset(parts[0], parts[1], parts[2], location.lat, location.lon, location.tzOffsetHours);
    const moonSid = moonSiderealLongitude(sun.jdSunrise);
    const nakSpan = 360 / 27;
    astroIndex = Math.floor(moonSid / nakSpan) % 27;
    const elapsedDeg = moonSid - astroIndex * nakSpan;
    astroPada = Math.min(4, Math.floor(elapsedDeg / (nakSpan / 4)) + 1);
  }

  if (primaryText) {
    // Try exact prefix match against NAKSHATRAS (longer names first to avoid ఉత్తర vs ఉత్తరాషాఢ ambiguity)
    const sorted = [...NAKSHATRAS].sort((a, b) => b.teluguName.length - a.teluguName.length);
    for (const nak of sorted) {
      if (primaryText.startsWith(nak.teluguName)) {
        const rest = primaryText.slice(nak.teluguName.length).trim();
        return {
          dayNakshatra: nak,
          dayNakshatraPada: nak.index === astroIndex ? astroPada : 1,
          dayNakshatraEndTimeStr: rest || 'పూర్తి'
        };
      }
    }

    // Check known spelling aliases (e.g., మఘ vs మఖ)
    for (const [alias, idx] of Object.entries(NAKSHATRA_ALIASES)) {
      if (primaryText.startsWith(alias)) {
        const rest = primaryText.slice(alias.length).trim();
        return {
          dayNakshatra: NAKSHATRAS[idx],
          dayNakshatraPada: idx === astroIndex ? astroPada : 1,
          dayNakshatraEndTimeStr: rest || 'పూర్తి'
        };
      }
    }
  }

  return {
    dayNakshatra: NAKSHATRAS[astroIndex],
    dayNakshatraPada: astroPada,
    dayNakshatraEndTimeStr: primaryText || 'పూర్తి'
  };
}

/**
 * Builds complete, synchronized TarabalamPosterData directly from a PanchangamRecord.
 */
export function buildTarabalamPosterData(
  record: PanchangamRecord,
  location: PanchangLocation = DEFAULT_COORDINATES
): TarabalamPosterData {
  const { dayNakshatra, dayNakshatraPada, dayNakshatraEndTimeStr } = resolveDayNakshatraFromRecord(
    record,
    location
  );

  return {
    dateStr: record.date,
    samvatsaraTelugu: record.samvatsaram,
    ayanaTelugu: record.ayanam,
    masaTelugu: record.masam,
    pakshaTelugu: record.paksham,
    vaaraTelugu: record.weekday,
    sunriseTimeStr: record.sunrise,
    dayNakshatra,
    dayNakshatraPada,
    dayNakshatraEndTimeStr,
    trioRows: generateTrioRows(dayNakshatra),
    all27Rows: generateAll27Rows(dayNakshatra)
  };
}

/**
 * Verifies all 7 Tarabalam calculation rules (6 spec criteria + Trio invariance).
 */
export function runTarabalamVerificationTests(): {
  totalPassed: number;
  totalTests: number;
  failures: string[];
} {
  const failures: string[] = [];

  const r1 = calculateTarabalam(0, 0);
  if (!(r1.taraNumber === 1 && r1.count === 1)) failures.push('Rule 1 failed');

  const r2 = calculateTarabalam(1, 0);
  if (!(r2.taraNumber === 2 && r2.count === 2)) failures.push('Rule 2 failed');

  const r3 = calculateTarabalam(2, 0);
  if (!(r3.taraNumber === 3 && r3.count === 3)) failures.push('Rule 3 failed');

  const r4 = calculateTarabalam(8, 0);
  if (!(r4.taraNumber === 9 && r4.count === 9)) failures.push('Rule 4 failed');

  const r5 = calculateTarabalam(0, 26);
  if (!(r5.taraNumber === 2 && r5.count === 2)) failures.push('Rule 5 failed');

  const all27 = generateAll27Rows(NAKSHATRAS[0]);
  if (all27.length !== 27) failures.push('Rule 6 failed');

  for (let dayIdx = 0; dayIdx < 27; dayIdx++) {
    const a = calculateTarabalam(dayIdx, 0).taraNumber;
    const m = calculateTarabalam(dayIdx, 9).taraNumber;
    const mo = calculateTarabalam(dayIdx, 18).taraNumber;
    if (a !== m || m !== mo) {
      failures.push(`Rule 7 failed at dayIdx=${dayIdx}`);
      break;
    }
  }

  return {
    totalPassed: 7 - failures.length,
    totalTests: 7,
    failures
  };
}
