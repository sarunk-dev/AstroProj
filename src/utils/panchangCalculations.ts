import { PanchangamRecord } from '../types';
import {
  DEFAULT_COORDINATES,
  calculateLahiriAyanamsa,
  calculateSunriseSunset,
  dateToJD,
  findAngularCrossing,
  findAngularCrossingBackward,
  localMidnightJD,
  moonSiderealLongitude,
  moonTropicalLongitude,
  normalizeDeg,
  sunSiderealLongitude,
  sunTropicalLongitude
} from './astronomy';

export interface PanchangLocation {
  name: string;
  lat: number;
  lon: number;
  tzOffsetHours: number;
}

export const PRESET_LOCATIONS: PanchangLocation[] = [
  { name: 'Hyderabad, TS', lat: 17.385, lon: 78.4867, tzOffsetHours: 5.5 },
  { name: 'Vijayawada, AP', lat: 16.5062, lon: 80.648, tzOffsetHours: 5.5 },
  { name: 'Visakhapatnam, AP', lat: 17.6868, lon: 83.2185, tzOffsetHours: 5.5 },
  { name: 'Tirupati, AP', lat: 13.6288, lon: 79.4192, tzOffsetHours: 5.5 },
  { name: 'Warangal, TS', lat: 17.9689, lon: 79.5941, tzOffsetHours: 5.5 },
  { name: 'Bengaluru, KA', lat: 12.9716, lon: 77.5946, tzOffsetHours: 5.5 },
  { name: 'Chennai, TN', lat: 13.0827, lon: 80.2707, tzOffsetHours: 5.5 }
];

export const TELUGU_GREGORIAN_MONTHS = [
  'జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్',
  'జూలై', 'ఆగష్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్'
];

export const TELUGU_MONTHS = [
  'చైత్రము', 'వైశాఖము', 'జ్యేష్ఠము', 'ఆషాఢము',
  'శ్రావణము', 'భాద్రపదము', 'ఆశ్వయుజము', 'కార్తీకము',
  'మార్గశిరము', 'పుష్యము', 'మాఘము', 'ఫాల్గుణము'
];

export const TELUGU_VAARAS = [
  'ఆదివారము', 'సోమవారము', 'మంగళవారము', 'బుధవారము',
  'గురువారము', 'శుక్రవారము', 'శనివారము'
];

export const TELUGU_SAMVATSARAS = [
  'ప్రభవ', 'విభవ', 'శుక్ల', 'ప్రమోదూత', 'ప్రజోత్పత్తి',
  'అంగీరస', 'శ్రీముఖ', 'భావ', 'యువ', 'ధాత',
  'ఈశ్వర', 'బహుధాన్య', 'ప్రమాది', 'విక్రమ', 'వృష',
  'చిత్రభాను', 'స్వభాను', 'తారణ', 'పార్థివ', 'వ్యయ',
  'సర్వజిత్తు', 'సర్వధారి', 'విరోధి', 'వికృతి', 'ఖర',
  'నందన', 'విజయ', 'జయ', 'మన్మథ', 'దుర్ముఖి',
  'హేవళంబి', 'విళంబి', 'వికారి', 'శార్వరి', 'ప్లవ',
  'శుభకృతు', 'శోభకృతు', 'క్రోధి', 'విశ్వావసు', 'పరాభవ',
  'ప్లవంగ', 'కీలక', 'సౌమ్య', 'సాధారణ', 'విరోధికృతు',
  'పరీధావి', 'ప్రమాదీచ', 'ఆనంద', 'రాక్షస', 'నల',
  'పింగళ', 'కాళయుక్తి', 'సిద్ధార్థి', 'రౌద్రి', 'దుర్మతి',
  'దుందుభి', 'రుధిరోద్గారి', 'రక్తాక్షి', 'క్రోధన', 'అక్షయ'
];

const TELUGU_TITHIS = [
  'పాడ్యమి', 'విదియ', 'తదియ', 'చవితి', 'పంచమి',
  'షష్టి', 'సప్తమి', 'అష్టమి', 'నవమి', 'దశమి',
  'ఏకాదశి', 'ద్వాదశి', 'త్రయోదశి', 'చతుర్దశి', 'పూర్ణిమ',
  'పాడ్యమి', 'విదియ', 'తదియ', 'చవితి', 'పంచమి',
  'షష్టి', 'సప్తమి', 'అష్టమి', 'నవమి', 'దశమి',
  'ఏకాదశి', 'ద్వాదశి', 'త్రయోదశి', 'చతుర్దశి', 'అమావాస్య'
];

const TELUGU_NAKSHATRAS = [
  'అశ్విని', 'భరణి', 'కృత్తిక', 'రోహిణి', 'మృగశిర',
  'ఆరుద్ర', 'పునర్వసు', 'పుష్యమి', 'ఆశ్లేష', 'మఘ',
  'పుబ్బ', 'ఉత్తర', 'హస్త', 'చిత్త', 'స్వాతి',
  'విశాఖ', 'అనూరాధ', 'జ్యేష్ఠ', 'మూల', 'పూర్వాషాఢ',
  'ఉత్తరాషాఢ', 'శ్రవణం', 'ధనిష్ఠ', 'శతభిషం', 'పూర్వాభాద్ర',
  'ఉత్తరాభాద్ర', 'రేవతి'
];

const TELUGU_YOGAS = [
  'విష్కంభ', 'ప్రీతి', 'ఆయుష్మాన్', 'సౌభాగ్య', 'శోభన',
  'అతిగండ', 'సుకర్మా', 'ధృతి', 'శూల', 'గండ',
  'వృద్ధి', 'ధృవ', 'వ్యాఘాత', 'హర్షణ', 'వజ్ర',
  'సిద్ధి', 'వ్యతీపాత', 'వరీయాన్', 'పరిఘ', 'శివ',
  'సిద్ధ', 'సాధ్య', 'శుభ', 'శుక్ల', 'బ్రహ్మ',
  'ఇంద్ర', 'వైధృతి'
];

const MOVABLE_KARANAS = ['బవ', 'బాలవ', 'కౌలవ', 'తైతిల', 'గర', 'వణిజ', 'విష్టి'];

// 8-part daylight indices by weekday (0=Sun ... 6=Sat)
const RAHU_PARTS = [7, 1, 6, 4, 5, 3, 2];
const GULIKA_PARTS = [6, 5, 4, 3, 2, 1, 0];
const YAMAGANDA_PARTS = [4, 3, 2, 1, 0, 6, 5];

// 15-part daylight/nighttime Durmuhurtham indices by weekday (0=Sun ... 6=Sat)
const DURMUHURTHAM_DAY_PARTS: number[][] = [
  [13],    // Sun
  [8, 11], // Mon
  [3],     // Tue (+ night part 6)
  [7],     // Wed
  [5, 11], // Thu
  [3, 8],  // Fri
  [0, 1]   // Sat
];

// Canonical starting Ghatikas (out of 60) for each Nakshatra (0..26), 4-Ghatika span.
// Moola (index 18) has two classical Varjyam windows: 20 Ghatikas and 56 Ghatikas.
const VARJYAM_START_GHATIKAS: number[][] = [
  [50], [24], [30], [40], [14], [21], [30], [20], [32],
  [30], [20], [18], [21], [20], [14], [14], [10], [14],
  [20, 56], [24], [20], [10], [10], [18], [16], [24], [30]
];

const AMRITA_START_GHATIKAS = [
  42, 48, 54, 52, 38, 35, 54, 44, 56,
  54, 44, 42, 45, 44, 38, 38, 34, 38,
  48, 48, 44, 34, 34, 42, 40, 48, 54
];

function getKaranaName(halfTithiIndex: number): string {
  const idx = ((halfTithiIndex % 60) + 60) % 60;
  if (idx === 0) return 'కింస్తుఘ్న';
  if (idx === 57) return 'శకుని';
  if (idx === 58) return 'చతుష్పాద';
  if (idx === 59) return 'నాగ';
  return MOVABLE_KARANAS[(idx - 1) % 7];
}

function getTeluguTimeParts(
  localHours: number,
  forceNextMorningRaTe = false
): { prefix: string; hhmm: string } {
  const totalMins = Math.round(localHours * 60);
  const isAfterMidnight = totalMins >= 24 * 60;
  const h24 = ((Math.floor(totalMins / 60) % 24) + 24) % 24;
  const m = ((totalMins % 60) + 60) % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const hhmm = `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

  let prefix: string;
  if (h24 < 5 || (forceNextMorningRaTe && isAfterMidnight)) {
    prefix = 'రా.తె.';
  } else if (h24 < 12) {
    prefix = 'ఉ.';
  } else if (h24 < 16) {
    prefix = 'మ.';
  } else if (h24 < 19) {
    prefix = 'సా.';
  } else {
    prefix = 'రా.';
  }

  return { prefix, hhmm };
}

export function formatTeluguTime(localHours: number, forceNextMorningRaTe = false): string {
  const { prefix, hhmm } = getTeluguTimeParts(localHours, forceNextMorningRaTe);
  return `${prefix}${hhmm}`;
}

export function formatTeluguInterval(
  startHours: number,
  endHours: number,
  forceNextMorningRaTe = false
): string {
  const start = getTeluguTimeParts(startHours, forceNextMorningRaTe);
  const end = getTeluguTimeParts(endHours, forceNextMorningRaTe);
  return `${start.prefix}${start.hhmm} - ${end.hhmm}`;
}

function tithiAngleFn(jd: number): number {
  return normalizeDeg(moonTropicalLongitude(jd) - sunTropicalLongitude(jd));
}

function yogaAngleFn(jd: number): number {
  return normalizeDeg(sunSiderealLongitude(jd) + moonSiderealLongitude(jd));
}

function getNextCivilDate(year: number, month: number, day: number): { year: number; month: number; day: number } {
  const d = new Date(Date.UTC(year, month - 1, day + 1));
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth() + 1,
    day: d.getUTCDate()
  };
}

/**
 * Computes the complete Telugu PanchangamRecord for a single Gregorian civil date.
 */
export function calculateDailyPanchangam(
  year: number,
  month: number,
  day: number,
  location: PanchangLocation = DEFAULT_COORDINATES
): PanchangamRecord {
  const { lat, lon, tzOffsetHours } = location;
  const midnightJd = localMidnightJD(year, month, day, tzOffsetHours);
  const nextCivil = getNextCivilDate(year, month, day);

  const todaySun = calculateSunriseSunset(year, month, day, lat, lon, tzOffsetHours);
  const nextSun = calculateSunriseSunset(nextCivil.year, nextCivil.month, nextCivil.day, lat, lon, tzOffsetHours);

  const jdSunrise = todaySun.jdSunrise;
  const jdSunset = todaySun.jdSunset;
  const jdNextSunrise = nextSun.jdSunrise;

  const sunriseTotalHours = (jdSunrise - midnightJd) * 24;
  const sunsetTotalHours = (jdSunset - midnightJd) * 24;
  const nextSunriseTotalHours = (jdNextSunrise - midnightJd) * 24;

  // Daylight & Nighttime Divisions (Section 1)
  const dayLengthHours = (sunsetTotalHours - sunriseTotalHours + 24) % 24;
  const nightLengthHours = (nextSunriseTotalHours - sunsetTotalHours + 24) % 24;
  const p8 = dayLengthHours / 8;
  const p15 = dayLengthHours / 15;
  const nightP15 = nightLengthHours / 15;

  // Weekday (0=Sun ... 6=Sat)
  const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const weekday = TELUGU_VAARAS[dayOfWeek];

  // ISO & Display Dates
  const dateIso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const displayDate = `${String(day).padStart(2, '0')} ${TELUGU_GREGORIAN_MONTHS[month - 1]} ${year}`;

  // --- Section 2: Calendar Metadata ---
  // Chandramasa (Amanta System)
  const tithiDegAtSunrise = tithiAngleFn(jdSunrise);
  const jdPrevAmavasya = findAngularCrossingBackward(tithiAngleFn, 0, jdSunrise, 32, 0.25) ?? jdSunrise - 15;
  const sunSiderealAtAmavasya = normalizeDeg(
    sunTropicalLongitude(jdPrevAmavasya) - calculateLahiriAyanamsa(jdPrevAmavasya)
  );
  const amantaRasi = Math.floor(sunSiderealAtAmavasya / 30);
  const amantaMasaIndex = (amantaRasi + 1) % 12;

  // Check if Adhika Masam (next Amavasya occurs in the same sidereal solar Rasi)
  const jdNextAmavasya = findAngularCrossing(tithiAngleFn, 0, jdPrevAmavasya + 25, jdPrevAmavasya + 32, 0.25);
  let isAdhika = false;
  if (jdNextAmavasya !== null) {
    const sunSiderealAtNextAmavasya = normalizeDeg(
      sunTropicalLongitude(jdNextAmavasya) - calculateLahiriAyanamsa(jdNextAmavasya)
    );
    const nextAmantaRasi = Math.floor(sunSiderealAtNextAmavasya / 30);
    if (nextAmantaRasi === amantaRasi) {
      isAdhika = true;
    }
  }
  const masam = isAdhika ? `${TELUGU_MONTHS[amantaMasaIndex]} (అధిక)` : TELUGU_MONTHS[amantaMasaIndex];

  // Samvatsara (switches astronomically at Ugadi: Chaitra Shukla Pratipada)
  let samvatYear = year;
  if (month <= 2) {
    samvatYear = year - 1;
  } else if ((month === 3 || month === 4) && amantaMasaIndex >= 10) {
    samvatYear = year - 1;
  }
  const samvatIndex = ((samvatYear - 2025 + 38) % 60 + 60) % 60;
  const samvatsaram = `శ్రీ ${TELUGU_SAMVATSARAS[samvatIndex]} నామ సంవత్సరం`;

  // Ayana
  const isUttarayanam =
    (month > 1 || (month === 1 && day >= 14)) &&
    (month < 7 || (month === 7 && day < 16));
  const ayanam = isUttarayanam ? 'ఉత్తరాయణం' : 'దక్షిణాయణం';

  // --- Section 3: Panchanga Angas ---
  const toLocalHours = (jd: number) => (jd - midnightJd) * 24;

  // A. Tithi & Paksha
  const tithiIndex = Math.floor(tithiDegAtSunrise / 12) % 30;
  const paksham = tithiIndex < 15 ? 'శుక్ల పక్షం' : 'కృష్ణ పక్షం';
  const tithiEnd1 = findAngularCrossing(tithiAngleFn, (tithiIndex + 1) * 12, jdSunrise, jdNextSunrise);
  let tithiStr1: string;
  let tithiList: string[] | undefined;

  if (tithiEnd1 !== null && tithiEnd1 < jdNextSunrise) {
    tithiStr1 = `${TELUGU_TITHIS[tithiIndex]} ${formatTeluguTime(toLocalHours(tithiEnd1))} వరకు`;
    const nextTithiIdx = (tithiIndex + 1) % 30;
    const tithiEnd2 = findAngularCrossing(tithiAngleFn, (nextTithiIdx + 1) * 12, tithiEnd1 + 1e-4, jdNextSunrise);
    if (tithiEnd2 !== null && tithiEnd2 < jdNextSunrise) {
      const tithiStr2 = `${TELUGU_TITHIS[nextTithiIdx]} ${formatTeluguTime(toLocalHours(tithiEnd2))} వరకు`;
      tithiList = [tithiStr1, tithiStr2];
    }
  } else {
    tithiStr1 = `${TELUGU_TITHIS[tithiIndex]} పూర్తిగా`;
  }
  const tithi = tithiList ? tithiList.join(', ') : tithiStr1;

  // C. Nakshatram & Overflow (nakshatram2)
  const nakSpan = 360 / 27;
  const moonSidAtSunrise = moonSiderealLongitude(jdSunrise);
  const nakIndex = Math.floor(moonSidAtSunrise / nakSpan) % 27;
  const nakEnd1 = findAngularCrossing(moonSiderealLongitude, (nakIndex + 1) * nakSpan, jdSunrise, jdNextSunrise);
  const nakshatramList: string[] = [];

  if (nakEnd1 !== null && nakEnd1 < jdNextSunrise) {
    nakshatramList.push(`${TELUGU_NAKSHATRAS[nakIndex]} ${formatTeluguTime(toLocalHours(nakEnd1))} వరకు`);
    const nextNakIdx = (nakIndex + 1) % 27;
    const nakEnd2 = findAngularCrossing(moonSiderealLongitude, (nextNakIdx + 1) * nakSpan, nakEnd1 + 1e-4, jdNextSunrise);
    if (nakEnd2 !== null && nakEnd2 < jdNextSunrise) {
      nakshatramList.push(`${TELUGU_NAKSHATRAS[nextNakIdx]} ${formatTeluguTime(toLocalHours(nakEnd2))} వరకు`);
    }
  } else {
    nakshatramList.push(`${TELUGU_NAKSHATRAS[nakIndex]} పూర్తిగా`);
  }
  const nakshatram = nakshatramList.join(', ');

  // D. Yoga & Overflow (yoga2)
  const yogaDegAtSunrise = yogaAngleFn(jdSunrise);
  const yogaIndex = Math.floor(yogaDegAtSunrise / nakSpan) % 27;
  const yogaEnd1 = findAngularCrossing(yogaAngleFn, (yogaIndex + 1) * nakSpan, jdSunrise, jdNextSunrise);
  const yogamList: string[] = [];

  if (yogaEnd1 !== null && yogaEnd1 < jdNextSunrise) {
    yogamList.push(`${TELUGU_YOGAS[yogaIndex]} ${formatTeluguTime(toLocalHours(yogaEnd1))} వరకు`);
    const nextYogaIdx = (yogaIndex + 1) % 27;
    const yogaEnd2 = findAngularCrossing(yogaAngleFn, (nextYogaIdx + 1) * nakSpan, yogaEnd1 + 1e-4, jdNextSunrise);
    if (yogaEnd2 !== null && yogaEnd2 < jdNextSunrise) {
      yogamList.push(`${TELUGU_YOGAS[nextYogaIdx]} ${formatTeluguTime(toLocalHours(yogaEnd2))} వరకు`);
    }
  } else {
    yogamList.push(`${TELUGU_YOGAS[yogaIndex]} పూర్తిగా`);
  }
  const yogam = yogamList.join(', ');

  // E. Karanam (1, 2, & 3)
  const halfTithiIndex1 = Math.floor(tithiDegAtSunrise / 6) % 60;
  const halfTithiIndex2 = (halfTithiIndex1 + 1) % 60;
  const halfTithiIndex3 = (halfTithiIndex1 + 2) % 60;
  const karanamList: string[] = [];

  const karEnd1 = findAngularCrossing(tithiAngleFn, (halfTithiIndex1 + 1) * 6, jdSunrise, jdNextSunrise);
  if (karEnd1 !== null && karEnd1 < jdNextSunrise) {
    karanamList.push(`${getKaranaName(halfTithiIndex1)} ${formatTeluguTime(toLocalHours(karEnd1))} వరకు`);
    const karEnd2 = findAngularCrossing(tithiAngleFn, (halfTithiIndex2 + 1) * 6, karEnd1 + 1e-4, jdNextSunrise);
    if (karEnd2 !== null && karEnd2 < jdNextSunrise) {
      karanamList.push(`${getKaranaName(halfTithiIndex2)} ${formatTeluguTime(toLocalHours(karEnd2))} వరకు`);
      const karEnd3 = findAngularCrossing(tithiAngleFn, (halfTithiIndex3 + 1) * 6, karEnd2 + 1e-4, jdNextSunrise);
      if (karEnd3 !== null && karEnd3 < jdNextSunrise) {
        karanamList.push(`${getKaranaName(halfTithiIndex3)} ${formatTeluguTime(toLocalHours(karEnd3))} వరకు`);
      }
    } else {
      karanamList.push(`${getKaranaName(halfTithiIndex2)} పూర్తిగా`);
    }
  } else {
    karanamList.push(`${getKaranaName(halfTithiIndex1)} పూర్తిగా`);
  }
  const karanam = karanamList.join(', ');

  // --- Section 4: Solar & Muhurtha Divisions ---
  const formatDayPart = (partIdx: number) =>
    formatTeluguInterval(sunriseTotalHours + partIdx * p8, sunriseTotalHours + (partIdx + 1) * p8);

  const rahuKalam = formatDayPart(RAHU_PARTS[dayOfWeek]);
  const gulikaKalam = formatDayPart(GULIKA_PARTS[dayOfWeek]);
  const yamagandam = formatDayPart(YAMAGANDA_PARTS[dayOfWeek]);

  const abhijit =
    dayOfWeek === 3
      ? 'ఏదీకాదు'
      : formatTeluguInterval(sunriseTotalHours + 7 * p15, sunriseTotalHours + 8 * p15);

  const durmuhurthamList: string[] = DURMUHURTHAM_DAY_PARTS[dayOfWeek].map((partIdx) =>
    formatTeluguInterval(sunriseTotalHours + partIdx * p15, sunriseTotalHours + (partIdx + 1) * p15)
  );
  if (dayOfWeek === 2) {
    // Tuesday also includes nighttime 6th Muhurtha (sunset + 6 * nightP15 to sunset + 7 * nightP15)
    durmuhurthamList.push(
      formatTeluguInterval(sunsetTotalHours + 6 * nightP15, sunsetTotalHours + 7 * nightP15)
    );
  }
  const durmuhurtham = durmuhurthamList.join(', ');

  // --- Section 5: Varjyam & Amrita Kalam ---
  // Evaluate candidate Nakshatras overlapping today's Vedic day: nakIndex, +1, +2
  const candidateNaks: { idx: number; startJd: number; endJd: number }[] = [];
  const cand0Start =
    findAngularCrossingBackward(moonSiderealLongitude, nakIndex * nakSpan, jdSunrise, 2.0, 1 / 24) ??
    jdSunrise - 0.5;
  const cand0End =
    nakEnd1 ??
    findAngularCrossing(moonSiderealLongitude, (nakIndex + 1) * nakSpan, jdSunrise, jdSunrise + 2.0, 1 / 24) ??
    jdSunrise + 0.5;
  candidateNaks.push({ idx: nakIndex, startJd: cand0Start, endJd: cand0End });

  const idx1 = (nakIndex + 1) % 27;
  const cand1End =
    findAngularCrossing(moonSiderealLongitude, (idx1 + 1) * nakSpan, cand0End + 1e-4, cand0End + 2.0, 1 / 24) ??
    cand0End + 1.0;
  candidateNaks.push({ idx: idx1, startJd: cand0End, endJd: cand1End });

  const idx2 = (nakIndex + 2) % 27;
  const cand2End =
    findAngularCrossing(moonSiderealLongitude, (idx2 + 1) * nakSpan, cand1End + 1e-4, cand1End + 2.0, 1 / 24) ??
    cand1End + 1.0;
  candidateNaks.push({ idx: idx2, startJd: cand1End, endJd: cand2End });

  const varjyamList: string[] = [];
  const amritaList: string[] = [];

  for (const cand of candidateNaks) {
    const durDays = cand.endJd - cand.startJd;
    const spanDays = (4 / 60) * durDays;

    for (const vGhatika of VARJYAM_START_GHATIKAS[cand.idx]) {
      const vStartJd = cand.startJd + (vGhatika / 60) * durDays;
      if (vStartJd >= jdSunrise && vStartJd < jdNextSunrise) {
        varjyamList.push(
          formatTeluguInterval(toLocalHours(vStartJd), toLocalHours(vStartJd + spanDays), true)
        );
      }
    }

    const aStartJd = cand.startJd + (AMRITA_START_GHATIKAS[cand.idx] / 60) * durDays;
    if (aStartJd >= jdSunrise && aStartJd < jdNextSunrise) {
      amritaList.push(
        formatTeluguInterval(toLocalHours(aStartJd), toLocalHours(aStartJd + spanDays), true)
      );
    }
  }

  const varjyam = varjyamList.length > 0 ? varjyamList.join(', ') : 'లేదు';
  const amritakalam = amritaList.length > 0 ? amritaList.join(', ') : 'లేదు';

  return {
    id: `p-${dateIso}`,
    date: dateIso,
    displayDate,
    weekday,
    samvatsaram,
    ayanam,
    masam,
    paksham,
    sunrise: formatTeluguTime(sunriseTotalHours),
    sunset: formatTeluguTime(sunsetTotalHours),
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
    tithiList: tithiList && tithiList.length > 1 ? tithiList : undefined,
    nakshatramList: nakshatramList.length > 1 ? nakshatramList : undefined,
    yogamList: yogamList.length > 1 ? yogamList : undefined,
    karanamList: karanamList.length > 1 ? karanamList : undefined,
    durmuhurthamList: durmuhurthamList.length > 1 ? durmuhurthamList : undefined,
    varjyamList: varjyamList.length > 1 ? varjyamList : undefined
  };
}

/**
 * Generates PanchangamRecords for every day in a given Gregorian month (month: 1..12).
 */
export function generateMonthlyPanchangam(
  year: number,
  month: number,
  location: PanchangLocation = DEFAULT_COORDINATES
): PanchangamRecord[] {
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const records: PanchangamRecord[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    records.push(calculateDailyPanchangam(year, month, d, location));
  }
  return records;
}

/**
 * Generates PanchangamRecords for an inclusive Gregorian date range [startIso, endIso] (YYYY-MM-DD).
 */
export function generateDateRangePanchangam(
  startIso: string,
  endIso: string,
  location: PanchangLocation = DEFAULT_COORDINATES
): PanchangamRecord[] {
  const [sy, sm, sd] = startIso.split('-').map(Number);
  const [ey, em, ed] = endIso.split('-').map(Number);
  if (!sy || !sm || !sd || !ey || !em || !ed) return [];

  const startMs = Date.UTC(sy, sm - 1, sd);
  const endMs = Date.UTC(ey, em - 1, ed);
  if (endMs < startMs) return [];

  const records: PanchangamRecord[] = [];
  const maxDays = 366;
  let count = 0;
  for (let ms = startMs; ms <= endMs && count < maxDays; ms += 86400000, count++) {
    const dt = new Date(ms);
    records.push(
      calculateDailyPanchangam(
        dt.getUTCFullYear(),
        dt.getUTCMonth() + 1,
        dt.getUTCDate(),
        location
      )
    );
  }
  return records;
}
