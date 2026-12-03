// Astronomical calculations for Drik Panchangam (Meeus / Lahiri Chitrapaksha)

export const DEFAULT_COORDINATES = {
  name: 'Hyderabad, India',
  lat: 17.385,
  lon: 78.4867,
  tzOffsetHours: 5.5
};

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const J2000 = 2451545.0;

export function normalizeDeg(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

/**
 * Signed angular difference (a - b) wrapped into (-180, +180]
 */
export function signedAngleDiff(a: number, b: number): number {
  let d = normalizeDeg(a - b);
  if (d > 180) d -= 360;
  return d;
}

/**
 * Converts a UTC Gregorian date + fractional hours to Julian Day (UT).
 */
export function dateToJD(year: number, month: number, day: number, utcHours = 0): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + utcHours / 24 + B - 1524.5;
}

/**
 * Converts a Julian Day (UT) to UTC Gregorian date + fractional hours.
 */
export function jdToUtcDate(jd: number): { year: number; month: number; day: number; hours: number } {
  const jdPlus = jd + 0.5;
  const Z = Math.floor(jdPlus);
  const F = jdPlus - Z;
  let A = Z;
  if (Z >= 2299161) {
    const alpha = Math.floor((Z - 1867216.25) / 36524.25);
    A = Z + 1 + alpha - Math.floor(alpha / 4);
  }
  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);

  const day = B - D - Math.floor(30.6001 * E);
  const month = E < 14 ? E - 1 : E - 13;
  const year = month > 2 ? C - 4716 : C - 4715;
  return { year, month, day, hours: F * 24 };
}

/**
 * Returns the Julian Day (UT) for local 00:00:00 on the given civil date.
 */
export function localMidnightJD(year: number, month: number, day: number, tzOffsetHours = DEFAULT_COORDINATES.tzOffsetHours): number {
  return dateToJD(year, month, day, 0) - tzOffsetHours / 24;
}

/**
 * Approximate Delta T = TT - UT in seconds (Espenak & Meeus).
 */
export function estimateDeltaTSeconds(jdUT: number): number {
  const year = 2000 + (jdUT - J2000) / 365.25;
  if (year >= 2005 && year <= 2050) {
    const t = year - 2000;
    // Slight adjustment: observed 2020–2026 Delta T stayed near ~69.2s
    if (year >= 2016 && year <= 2032) {
      return 69.2 + 0.15 * (year - 2024);
    }
    return 62.92 + 0.32217 * t + 0.005589 * t * t;
  }
  if (year > 2050 && year <= 2150) {
    const u = (year - 1820) / 100;
    return -20 + 32 * u * u - 0.5628 * (2150 - year);
  }
  const t = (year - 2000) / 100;
  return 64 + 32 * t * t;
}

function jdToTT(jdUT: number): number {
  return jdUT + estimateDeltaTSeconds(jdUT) / 86400;
}

/**
 * Computes Nutation in longitude (deltaPsi, deg), Nutation in obliquity (deltaEps, deg),
 * and true obliquity of the ecliptic (epsTrue, deg) per Meeus Ch. 22.
 */
export function computeNutationAndObliquity(jdUT: number): {
  deltaPsi: number;
  deltaEps: number;
  eps0: number;
  epsTrue: number;
} {
  const jdTT = jdToTT(jdUT);
  const T = (jdTT - J2000) / 36525.0;
  const T2 = T * T;
  const T3 = T2 * T;

  const omega = normalizeDeg(125.04452 - 1934.136261 * T + 0.0020708 * T2 + T3 / 450000);
  const L = normalizeDeg(280.4665 + 36000.7698 * T);
  const Lp = normalizeDeg(218.3165 + 481267.8813 * T);

  const omR = omega * DEG2RAD;
  const lR = L * DEG2RAD;
  const lpR = Lp * DEG2RAD;

  // Arcseconds
  const deltaPsiArcSec =
    -17.2 * Math.sin(omR) -
    1.32 * Math.sin(2 * lR) -
    0.23 * Math.sin(2 * lpR) +
    0.21 * Math.sin(2 * omR);
  const deltaEpsArcSec =
    9.2 * Math.cos(omR) +
    0.57 * Math.cos(2 * lR) +
    0.1 * Math.cos(2 * lpR) -
    0.09 * Math.cos(2 * omR);

  const deltaPsi = deltaPsiArcSec / 3600;
  const deltaEps = deltaEpsArcSec / 3600;

  const eps0 =
    23 +
    26 / 60 +
    (21.448 - 46.815 * T - 0.00059 * T2 + 0.001813 * T3) / 3600;

  return {
    deltaPsi,
    deltaEps,
    eps0,
    epsTrue: eps0 + deltaEps
  };
}

/**
 * Apparent Tropical Geocentric Longitude of the Sun in degrees (Meeus Ch. 25).
 */
export function sunTropicalLongitude(jdUT: number): number {
  const jdTT = jdToTT(jdUT);
  const T = (jdTT - J2000) / 36525.0;
  const T2 = T * T;

  const L0 = normalizeDeg(280.46646 + 36000.76983 * T + 0.0003032 * T2);
  const M = normalizeDeg(357.52911 + 35999.05029 * T - 0.0001537 * T2);
  const Mr = M * DEG2RAD;

  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T2) * Math.sin(Mr) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * Mr) +
    0.000289 * Math.sin(3 * Mr);

  const trueLon = L0 + C;
  const omega = (125.04 - 1934.136 * T) * DEG2RAD;
  const apparentLon = trueLon - 0.00569 - 0.00478 * Math.sin(omega);

  return normalizeDeg(apparentLon);
}

// Meeus Table 47.A periodic terms for Moon's longitude: [D, M, Mp, F, coeff (0.000001 deg)]
const MOON_LON_TERMS: [number, number, number, number, number][] = [
  [0, 0, 1, 0, 6288774],
  [2, 0, -1, 0, 1274027],
  [2, 0, 0, 0, 658314],
  [0, 0, 2, 0, 213618],
  [0, 1, 0, 0, -185116],
  [0, 0, 0, 2, -114332],
  [2, 0, -2, 0, 58793],
  [2, -1, -1, 0, 57066],
  [2, 0, 1, 0, 53322],
  [2, -1, 0, 0, 45758],
  [0, 1, -1, 0, -40923],
  [1, 0, 0, 0, -34720],
  [0, 1, 1, 0, -30383],
  [2, 0, 0, -2, 15327],
  [0, 0, 1, 2, -12528],
  [0, 0, 1, -2, 10980],
  [4, 0, -1, 0, 10675],
  [0, 0, 3, 0, 10034],
  [4, 0, -2, 0, 8548],
  [2, 1, -1, 0, -7888],
  [2, 1, 0, 0, -6766],
  [1, 0, -1, 0, -5163],
  [1, 1, 0, 0, 4987],
  [2, -1, 1, 0, 4036],
  [2, 0, 2, 0, 3994],
  [4, 0, 0, 0, 3861],
  [2, 0, -3, 0, 3665],
  [0, 1, -2, 0, -2689],
  [2, 0, -1, 2, -2602],
  [2, -1, -2, 0, 2390],
  [1, 0, 1, 0, -2348],
  [2, -2, 0, 0, 2236],
  [0, 1, 2, 0, -2120],
  [0, 2, 0, 0, -2069],
  [2, -2, -1, 0, 2048],
  [2, 0, 1, -2, -1773],
  [2, 0, 0, 2, -1595],
  [4, -1, -1, 0, 1215],
  [0, 0, 2, 2, -1110],
  [3, 0, -1, 0, -892],
  [2, 1, 1, 0, -810],
  [4, -1, -2, 0, 759],
  [0, 2, -1, 0, -713],
  [2, 2, -1, 0, -700],
  [2, 1, -2, 0, 691],
  [2, -1, 0, -2, 596],
  [4, 0, 1, 0, 549],
  [0, 0, 4, 0, 537],
  [4, -1, 0, 0, 520],
  [1, 0, -2, 0, -487],
  [2, 1, 0, -2, -399],
  [0, 0, 2, -2, -381],
  [1, 1, 1, 0, 351],
  [3, 0, -2, 0, -340],
  [4, 0, -3, 0, 330],
  [2, -1, 2, 0, 327],
  [0, 2, 1, 0, -323],
  [1, 1, -1, 0, 299],
  [2, 0, 3, 0, 294]
];

/**
 * Apparent Tropical Geocentric Longitude of the Moon in degrees (Meeus Ch. 47).
 */
export function moonTropicalLongitude(jdUT: number): number {
  const jdTT = jdToTT(jdUT);
  const T = (jdTT - J2000) / 36525.0;
  const T2 = T * T;
  const T3 = T2 * T;
  const T4 = T3 * T;

  const Lp = normalizeDeg(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000);
  const D = normalizeDeg(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000);
  const M = normalizeDeg(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000);
  const Mp = normalizeDeg(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000);
  const F = normalizeDeg(93.272095 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000);

  const A1 = normalizeDeg(119.75 + 131.849 * T) * DEG2RAD;
  const A2 = normalizeDeg(53.09 + 479264.29 * T) * DEG2RAD;

  const E = 1 - 0.002516 * T - 0.0000074 * T2;
  const E2 = E * E;

  const Dr = D * DEG2RAD;
  const Mr = M * DEG2RAD;
  const Mpr = Mp * DEG2RAD;
  const Fr = F * DEG2RAD;
  const Lpr = Lp * DEG2RAD;

  let sumL = 0;
  for (let i = 0; i < MOON_LON_TERMS.length; i++) {
    const [d, m, mp, f, coeff] = MOON_LON_TERMS[i];
    const arg = d * Dr + m * Mr + mp * Mpr + f * Fr;
    let term = coeff * Math.sin(arg);
    const absM = Math.abs(m);
    if (absM === 1) term *= E;
    else if (absM === 2) term *= E2;
    sumL += term;
  }

  // Additive planetary & flattening terms (Meeus Ch. 47)
  sumL += 3958 * Math.sin(A1) + 1962 * Math.sin(Lpr - Fr) + 318 * Math.sin(A2);

  const { deltaPsi } = computeNutationAndObliquity(jdUT);
  return normalizeDeg(Lp + sumL / 1000000 + deltaPsi);
}

/**
 * Lahiri (Chitrapaksha) Ayanamsa in degrees at Julian Day UT.
 * Standard Indian Ephemeris value at J2000.0: 23° 51' 25.5324" (23.85709233°),
 * adjusted with nutation in longitude for true sidereal coordinates.
 */
export function calculateLahiriAyanamsa(jdUT: number): number {
  const jdTT = jdToTT(jdUT);
  const T = (jdTT - J2000) / 36525.0;
  // Mean Lahiri Ayanamsa (Chitrapaksha: Spica fixed at 180°00'00" sidereal)
  const meanAyanamsa =
    23.85709233 +
    (5028.796195 * T + 1.1054348 * T * T) / 3600;
  const { deltaPsi } = computeNutationAndObliquity(jdUT);
  return meanAyanamsa + deltaPsi;
}

export function sunSiderealLongitude(jdUT: number): number {
  return normalizeDeg(sunTropicalLongitude(jdUT) - calculateLahiriAyanamsa(jdUT));
}

export function moonSiderealLongitude(jdUT: number): number {
  return normalizeDeg(moonTropicalLongitude(jdUT) - calculateLahiriAyanamsa(jdUT));
}

/**
 * Computes Topocentric Sunrise & Sunset Julian Days (UT) for a given local date.
 * Zenith angle = 90.833333° (90°50': standard 34' atmospheric refraction + 16' solar semi-diameter).
 */
export function calculateSunriseSunset(
  year: number,
  month: number,
  day: number,
  lat = DEFAULT_COORDINATES.lat,
  lon = DEFAULT_COORDINATES.lon,
  tzOffsetHours = DEFAULT_COORDINATES.tzOffsetHours
): { jdSunrise: number; jdSunset: number; sunriseLocalHours: number; sunsetLocalHours: number } {
  const midnightJd = localMidnightJD(year, month, day, tzOffsetHours);
  const noonApproxJd = midnightJd + 0.5;
  const latR = lat * DEG2RAD;
  const cosZenith = Math.cos(90.833333 * DEG2RAD);

  const computeEvent = (isSunrise: boolean): number => {
    // Initial estimate: 06:00 or 18:00 local time
    let jd = midnightJd + (isSunrise ? 6 : 18) / 24;

    for (let iter = 0; iter < 5; iter++) {
      const sunLon = sunTropicalLongitude(jd) * DEG2RAD;
      const { epsTrue } = computeNutationAndObliquity(jd);
      const epsR = epsTrue * DEG2RAD;

      // Apparent RA & Dec of the Sun (beta_sun ~ 0)
      const sinDec = Math.sin(epsR) * Math.sin(sunLon);
      const dec = Math.asin(sinDec);
      const ra = normalizeDeg(Math.atan2(Math.cos(epsR) * Math.sin(sunLon), Math.cos(sunLon)) * RAD2DEG);

      // Apparent Greenwich Sidereal Time at 0h UT of jd's UT day, or at jd directly:
      const T = (jd - J2000) / 36525.0;
      const gmstDeg = normalizeDeg(
        280.46061837 +
          360.98564736629 * (jd - J2000) +
          0.000387933 * T * T -
          (T * T * T) / 38710000
      );
      const { deltaPsi } = computeNutationAndObliquity(jd);
      const gastDeg = normalizeDeg(gmstDeg + deltaPsi * Math.cos(epsR));

      // Local Hour Angle H = GAST + lon - RA
      const cosH0 = (cosZenith - Math.sin(latR) * Math.sin(dec)) / (Math.cos(latR) * Math.cos(dec));
      const clampedCosH0 = Math.max(-1, Math.min(1, cosH0));
      const H0Deg = Math.acos(clampedCosH0) * RAD2DEG;

      const targetH = isSunrise ? -H0Deg : H0Deg;
      const currentH = gastDeg + lon - ra;
      const dH = signedAngleDiff(targetH, currentH);
      // Solar sidereal advance rate ~ 360° / 1.0027379... ~ 360° per 24h solar day relative to Sun
      jd += dH / 360.0;
    }
    return jd;
  };

  // Refine around local noon
  const jdSunrise = computeEvent(true);
  const jdSunset = computeEvent(false);

  // Guard if noonApproxJd was unused
  void noonApproxJd;

  return {
    jdSunrise,
    jdSunset,
    sunriseLocalHours: (jdSunrise - midnightJd) * 24,
    sunsetLocalHours: (jdSunset - midnightJd) * 24
  };
}

/**
 * Finds the Julian Day within [startJd, endJd] where an increasing modular angular function
 * (mod 360) crosses `targetDeg` in the positive (forward) direction.
 */
export function findAngularCrossing(
  angleFn: (jd: number) => number,
  targetDeg: number,
  startJd: number,
  endJd: number,
  stepDays = 1 / 24
): number | null {
  const target = normalizeDeg(targetDeg);
  let prevJd = startJd;
  let prevDiff = signedAngleDiff(angleFn(prevJd), target);

  const steps = Math.max(1, Math.ceil((endJd - startJd) / stepDays));
  const actualStep = (endJd - startJd) / steps;

  for (let i = 1; i <= steps; i++) {
    const currJd = i === steps ? endJd : startJd + i * actualStep;
    const currDiff = signedAngleDiff(angleFn(currJd), target);

    // Forward crossing: prevDiff <= 0 and currDiff >= 0 (and not jumping across +-180)
    if (prevDiff <= 0 && currDiff >= 0 && currDiff - prevDiff < 180) {
      let lo = prevJd;
      let hi = currJd;
      let fLo = prevDiff;

      for (let iter = 0; iter < 42; iter++) {
        const mid = 0.5 * (lo + hi);
        const fMid = signedAngleDiff(angleFn(mid), target);
        if (Math.abs(fMid) < 1e-7 || hi - lo < 1e-7) {
          return mid;
        }
        if ((fLo <= 0 && fMid <= 0) || (fLo > 0 && fMid > 0)) {
          lo = mid;
          fLo = fMid;
        } else {
          hi = mid;
        }
      }
      return 0.5 * (lo + hi);
    }

    prevJd = currJd;
    prevDiff = currDiff;
  }

  return null;
}

/**
 * Searches backward from `endJd` up to `maxLookbackDays` to find the most recent
 * forward crossing of `targetDeg`.
 */
export function findAngularCrossingBackward(
  angleFn: (jd: number) => number,
  targetDeg: number,
  endJd: number,
  maxLookbackDays = 32,
  stepDays = 0.25
): number | null {
  const target = normalizeDeg(targetDeg);
  let hiJd = endJd;
  let hiDiff = signedAngleDiff(angleFn(hiJd), target);

  const steps = Math.max(1, Math.ceil(maxLookbackDays / stepDays));
  for (let i = 1; i <= steps; i++) {
    const loJd = endJd - i * stepDays;
    const loDiff = signedAngleDiff(angleFn(loJd), target);

    if (loDiff <= 0 && hiDiff >= 0 && hiDiff - loDiff < 180) {
      let lo = loJd;
      let hi = hiJd;
      let fLo = loDiff;
      for (let iter = 0; iter < 42; iter++) {
        const mid = 0.5 * (lo + hi);
        const fMid = signedAngleDiff(angleFn(mid), target);
        if (Math.abs(fMid) < 1e-7 || hi - lo < 1e-7) {
          return mid;
        }
        if (fLo <= 0 && fMid <= 0) {
          lo = mid;
          fLo = fMid;
        } else {
          hi = mid;
        }
      }
      return 0.5 * (lo + hi);
    }

    hiJd = loJd;
    hiDiff = loDiff;
  }

  return null;
}
