export interface NakshatraInfo {
  index: number; // 0 to 26
  number: number; // 1 to 27
  teluguName: string;
  englishName: string;
  lordTelugu: string;
  lordEnglish: string;
  groupIndex: number; // 1 to 9 (Ketu to Mercury trio group)
  deityTelugu: string;
  spanStartDeg: number;
  spanEndDeg: number;
}

export interface TaraInfo {
  number: number; // 1 to 9
  teluguName: string;
  englishName: string;
  isFavourable: boolean;
  classificationTelugu: string;
  classificationEnglish: string;
  phalamTelugu: string;
  guidanceTelugu: string;
  colorClass: string;
}

export interface NakshatraTrioGroup {
  groupId: number; // 1 to 9
  lordTelugu: string;
  lordEnglish: string;
  nakshatras: [NakshatraInfo, NakshatraInfo, NakshatraInfo];
}

export interface TarabalamRow {
  birthNakshatra: NakshatraInfo;
  dayNakshatra: NakshatraInfo;
  count: number; // 1 to 27
  taraNumber: number; // 1 to 9
  paryaya: number; // 1 (Janma Paryaya), 2 (Anu-Janma), 3 (Trijanma)
  paryayaTelugu: string;
  tara: TaraInfo;
}

export interface TrioTarabalamRow {
  groupId: number; // 1 to 9
  nakshatra1: NakshatraInfo;
  nakshatra2: NakshatraInfo;
  nakshatra3: NakshatraInfo;
  lordTelugu: string;
  taraNumber: number; // 1 to 9
  tara: TaraInfo;
}

export interface TarabalamPosterData {
  dateStr: string; // YYYY-MM-DD
  samvatsaraTelugu: string;
  ayanaTelugu: string;
  masaTelugu: string;
  pakshaTelugu: string;
  vaaraTelugu: string;
  sunriseTimeStr: string;
  dayNakshatra: NakshatraInfo;
  dayNakshatraPada: number;
  dayNakshatraEndTimeStr: string; // e.g. "ఉ.10:23 వరకు" or "పూర్తిగా"
  trioRows: TrioTarabalamRow[];
  all27Rows: TarabalamRow[];
}

export const NAKSHATRAS: NakshatraInfo[] = [
  { index: 0, number: 1, teluguName: 'అశ్విని', englishName: 'Ashwini', lordTelugu: 'కేతువు', lordEnglish: 'Ketu', groupIndex: 1, deityTelugu: 'అశ్వినీ దేవతలు', spanStartDeg: 0, spanEndDeg: 13.333333 },
  { index: 1, number: 2, teluguName: 'భరణి', englishName: 'Bharani', lordTelugu: 'శుక్రుడు', lordEnglish: 'Venus', groupIndex: 2, deityTelugu: 'యముడు', spanStartDeg: 13.333333, spanEndDeg: 26.666667 },
  { index: 2, number: 3, teluguName: 'కృత్తిక', englishName: 'Krittika', lordTelugu: 'సూర్యుడు', lordEnglish: 'Sun', groupIndex: 3, deityTelugu: 'అగ్ని', spanStartDeg: 26.666667, spanEndDeg: 40.0 },
  { index: 3, number: 4, teluguName: 'రోహిణి', englishName: 'Rohini', lordTelugu: 'చంద్రుడు', lordEnglish: 'Moon', groupIndex: 4, deityTelugu: 'బ్రహ్మ / ప్రజాపతి', spanStartDeg: 40.0, spanEndDeg: 53.333333 },
  { index: 4, number: 5, teluguName: 'మృగశిర', englishName: 'Mrigashira', lordTelugu: 'కుజుడు', lordEnglish: 'Mars', groupIndex: 5, deityTelugu: 'సోముడు', spanStartDeg: 53.333333, spanEndDeg: 66.666667 },
  { index: 5, number: 6, teluguName: 'ఆరుద్ర', englishName: 'Ardra', lordTelugu: 'రాహువు', lordEnglish: 'Rahu', groupIndex: 6, deityTelugu: 'రుద్రుడు', spanStartDeg: 66.666667, spanEndDeg: 80.0 },
  { index: 6, number: 7, teluguName: 'పునర్వసు', englishName: 'Punarvasu', lordTelugu: 'గురువు', lordEnglish: 'Jupiter', groupIndex: 7, deityTelugu: 'అదితి', spanStartDeg: 80.0, spanEndDeg: 93.333333 },
  { index: 7, number: 8, teluguName: 'పుష్యమి', englishName: 'Pushya', lordTelugu: 'శని', lordEnglish: 'Saturn', groupIndex: 8, deityTelugu: 'బృహస్పతి', spanStartDeg: 93.333333, spanEndDeg: 106.666667 },
  { index: 8, number: 9, teluguName: 'ఆశ్లేష', englishName: 'Ashlesha', lordTelugu: 'బుధుడు', lordEnglish: 'Mercury', groupIndex: 9, deityTelugu: 'సర్పములు', spanStartDeg: 106.666667, spanEndDeg: 120.0 },

  { index: 9, number: 10, teluguName: 'మఖ', englishName: 'Makha', lordTelugu: 'కేతువు', lordEnglish: 'Ketu', groupIndex: 1, deityTelugu: 'పితృదేవతలు', spanStartDeg: 120.0, spanEndDeg: 133.333333 },
  { index: 10, number: 11, teluguName: 'పుబ్బ', englishName: 'Purva Phalguni', lordTelugu: 'శుక్రుడు', lordEnglish: 'Venus', groupIndex: 2, deityTelugu: 'భగుడు', spanStartDeg: 133.333333, spanEndDeg: 146.666667 },
  { index: 11, number: 12, teluguName: 'ఉత్తర', englishName: 'Uttara Phalguni', lordTelugu: 'సూర్యుడు', lordEnglish: 'Sun', groupIndex: 3, deityTelugu: 'అర్యముడు', spanStartDeg: 146.666667, spanEndDeg: 160.0 },
  { index: 12, number: 13, teluguName: 'హస్త', englishName: 'Hasta', lordTelugu: 'చంద్రుడు', lordEnglish: 'Moon', groupIndex: 4, deityTelugu: 'సవితృ', spanStartDeg: 160.0, spanEndDeg: 173.333333 },
  { index: 13, number: 14, teluguName: 'చిత్త', englishName: 'Chitra', lordTelugu: 'కుజుడు', lordEnglish: 'Mars', groupIndex: 5, deityTelugu: 'త్వష్ట', spanStartDeg: 173.333333, spanEndDeg: 186.666667 },
  { index: 14, number: 15, teluguName: 'స్వాతి', englishName: 'Swati', lordTelugu: 'రాహువు', lordEnglish: 'Rahu', groupIndex: 6, deityTelugu: 'వాయువు', spanStartDeg: 186.666667, spanEndDeg: 200.0 },
  { index: 15, number: 16, teluguName: 'విశాఖ', englishName: 'Vishakha', lordTelugu: 'గురువు', lordEnglish: 'Jupiter', groupIndex: 7, deityTelugu: 'ఇంద్రాగ్నులు', spanStartDeg: 200.0, spanEndDeg: 213.333333 },
  { index: 16, number: 17, teluguName: 'అనూరాధ', englishName: 'Anuradha', lordTelugu: 'శని', lordEnglish: 'Saturn', groupIndex: 8, deityTelugu: 'మిత్రుడు', spanStartDeg: 213.333333, spanEndDeg: 226.666667 },
  { index: 17, number: 18, teluguName: 'జ్యేష్ఠ', englishName: 'Jyeshtha', lordTelugu: 'బుధుడు', lordEnglish: 'Mercury', groupIndex: 9, deityTelugu: 'ఇంద్రుడు', spanStartDeg: 226.666667, spanEndDeg: 240.0 },

  { index: 18, number: 19, teluguName: 'మూల', englishName: 'Moola', lordTelugu: 'కేతువు', lordEnglish: 'Ketu', groupIndex: 1, deityTelugu: 'నిరృతి', spanStartDeg: 240.0, spanEndDeg: 253.333333 },
  { index: 19, number: 20, teluguName: 'పూర్వాషాఢ', englishName: 'Purva Ashadha', lordTelugu: 'శుక్రుడు', lordEnglish: 'Venus', groupIndex: 2, deityTelugu: 'జలదేవత / ఆపః', spanStartDeg: 253.333333, spanEndDeg: 266.666667 },
  { index: 20, number: 21, teluguName: 'ఉత్తరాషాఢ', englishName: 'Uttara Ashadha', lordTelugu: 'సూర్యుడు', lordEnglish: 'Sun', groupIndex: 3, deityTelugu: 'విశ్వేదేవతలు', spanStartDeg: 266.666667, spanEndDeg: 280.0 },
  { index: 21, number: 22, teluguName: 'శ్రవణం', englishName: 'Shravana', lordTelugu: 'చంద్రుడు', lordEnglish: 'Moon', groupIndex: 4, deityTelugu: 'విష్ణువు', spanStartDeg: 280.0, spanEndDeg: 293.333333 },
  { index: 22, number: 23, teluguName: 'ధనిష్ఠ', englishName: 'Dhanishta', lordTelugu: 'కుజుడు', lordEnglish: 'Mars', groupIndex: 5, deityTelugu: 'వసువులు', spanStartDeg: 293.333333, spanEndDeg: 306.666667 },
  { index: 23, number: 24, teluguName: 'శతభిషం', englishName: 'Shatabhisha', lordTelugu: 'రాహువు', lordEnglish: 'Rahu', groupIndex: 6, deityTelugu: 'వరుణుడు', spanStartDeg: 306.666667, spanEndDeg: 320.0 },
  { index: 24, number: 25, teluguName: 'పూర్వాభాద్ర', englishName: 'Purva Bhadrapada', lordTelugu: 'గురువు', lordEnglish: 'Jupiter', groupIndex: 7, deityTelugu: 'అజైకపాదుడు', spanStartDeg: 320.0, spanEndDeg: 333.333333 },
  { index: 25, number: 26, teluguName: 'ఉత్తరాభాద్ర', englishName: 'Uttara Bhadrapada', lordTelugu: 'శని', lordEnglish: 'Saturn', groupIndex: 8, deityTelugu: 'అహిర్బుధ్న్యుడు', spanStartDeg: 333.333333, spanEndDeg: 346.666667 },
  { index: 26, number: 27, teluguName: 'రేవతి', englishName: 'Revati', lordTelugu: 'బుధుడు', lordEnglish: 'Mercury', groupIndex: 9, deityTelugu: 'పూష', spanStartDeg: 346.666667, spanEndDeg: 360.0 },
];

export const TARAS: Record<number, TaraInfo> = {
  1: {
    number: 1,
    teluguName: 'జన్మతార',
    englishName: 'Janma',
    isFavourable: false,
    classificationTelugu: 'జాగ్రత్త వహించవలసినది',
    classificationEnglish: 'Traditionally treated with caution',
    phalamTelugu: 'కార్యాటంకములు, వ్యయప్రయాసలు, విరోధములు, అధికశ్రమ',
    guidanceTelugu: 'శరీర శ్రమ అధికం, ముఖ్యమైన కార్యములకు మధ్యమ ఫలము',
    colorClass: 'text-amber-500 border-amber-500/30 bg-amber-500/10 dark:text-amber-400',
  },
  2: {
    number: 2,
    teluguName: 'సంపత్తార',
    englishName: 'Sampat',
    isFavourable: true,
    classificationTelugu: 'అనుకూలమైనది',
    classificationEnglish: 'Generally favourable',
    phalamTelugu: 'సంపదలు వృద్ధి, అనుభవ యోగ్యత, ప్రయత్నకార్య జయము',
    guidanceTelugu: 'ధన లాభం, నూతన వస్తు సేకరణ, సర్వతోముఖ అభివృద్ధి',
    colorClass: 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10 dark:text-emerald-400',
  },
  3: {
    number: 3,
    teluguName: 'విపత్తార',
    englishName: 'Vipat',
    isFavourable: false,
    classificationTelugu: 'జాగ్రత్త వహించవలసినది',
    classificationEnglish: 'Traditionally treated with caution',
    phalamTelugu: 'అకారణ కలహములు, ఆరోగ్య భంగం, అనుకోని ఆపదలు, ఆటంకములు',
    guidanceTelugu: 'ప్రయాణాలలో ఆటంకాలు, వివాదాలకు దూరంగా ఉండాలి',
    colorClass: 'text-rose-500 border-rose-500/30 bg-rose-500/10 dark:text-rose-400',
  },
  4: {
    number: 4,
    teluguName: 'క్షేమతార',
    englishName: 'Kshema',
    isFavourable: true,
    classificationTelugu: 'అనుకూలమైనది',
    classificationEnglish: 'Generally favourable',
    phalamTelugu: 'కార్యాలు సానుకూలం, ఆరోగ్యం, మనశ్శాంతి, ఆత్మీయుల సహకారం',
    guidanceTelugu: 'సుఖసంతోషాలు, క్షేమము, పనులన్నీ సులువుగా పూర్తవుతాయి',
    colorClass: 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10 dark:text-emerald-400',
  },
  5: {
    number: 5,
    teluguName: 'ప్రత్యక్తార',
    englishName: 'Pratyak',
    isFavourable: false,
    classificationTelugu: 'జాగ్రత్త వహించవలసినది',
    classificationEnglish: 'Traditionally treated with caution',
    phalamTelugu: 'కార్యవిఘ్నాలు, అనుకోని ఆటంకములు, కలహములు, శ్రమ-ఒత్తిడి',
    guidanceTelugu: 'ఎదురుదెబ్బలు, శ్రమ వ్యర్థం, కొత్త పనులు ప్రారంభించరాదు',
    colorClass: 'text-amber-500 border-amber-500/30 bg-amber-500/10 dark:text-amber-400',
  },
  6: {
    number: 6,
    teluguName: 'సాధనతార',
    englishName: 'Sadhana',
    isFavourable: true,
    classificationTelugu: 'అనుకూలమైనది',
    classificationEnglish: 'Generally favourable',
    phalamTelugu: 'కార్య సాధన, మానసిక ప్రశాంతత, లాభ సిద్ధి, ఆశించిన ప్రయోజనాలు',
    guidanceTelugu: 'విజయం, సంకల్ప సిద్ధి, మిత్రుల సహకారం',
    colorClass: 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10 dark:text-emerald-400',
  },
  7: {
    number: 7,
    teluguName: 'నైధనతార',
    englishName: 'Naidhana',
    isFavourable: false,
    classificationTelugu: 'జాగ్రత్త వహించవలసినది',
    classificationEnglish: 'Traditionally treated with caution',
    phalamTelugu: 'ఆకస్మిక ఆపదలు, అనారోగ్యాలు, కలహాలు, వృధాశ్రమ, చిక్కులు',
    guidanceTelugu: 'ఆపత్కాలము, అశుభ కార్య నివారణ, దైవ ప్రార్థన శ్రేయస్కరం',
    colorClass: 'text-red-500 border-red-500/30 bg-red-500/10 dark:text-red-400',
  },
  8: {
    number: 8,
    teluguName: 'మిత్రతార',
    englishName: 'Mitra',
    isFavourable: true,
    classificationTelugu: 'అనుకూలమైనది',
    classificationEnglish: 'Generally favourable',
    phalamTelugu: 'స్నేహవృద్ధి, కార్య జయం, ప్రయోజన సిద్ధి, సౌఖ్యము, ధనలాభం',
    guidanceTelugu: 'స్నేహితుల మద్దతు, మానసిక ఉల్లాసం, శుభ ఫలితాలు',
    colorClass: 'text-emerald-500 border-emerald-500/30 bg-emerald-500/10 dark:text-emerald-400',
  },
  9: {
    number: 9,
    teluguName: 'పరమమిత్రతార',
    englishName: 'Parama Mitra',
    isFavourable: true,
    classificationTelugu: 'అనుకూలమైనది',
    classificationEnglish: 'Generally favourable',
    phalamTelugu: 'విశేష మైత్రి వృద్ధి, ఆర్థిక లాభము, కష్టం మీద ప్రయత్న సిద్ధి',
    guidanceTelugu: 'అత్యుత్తమ ఫలితాలు, ఉన్నత వ్యక్తుల పరిచయం, ఆనందం',
    colorClass: 'text-teal-500 border-teal-500/30 bg-teal-500/10 dark:text-teal-400',
  },
};

export const NAKSHATRA_TRIOS: NakshatraTrioGroup[] = [
  { groupId: 1, lordTelugu: 'కేతువు', lordEnglish: 'Ketu', nakshatras: [NAKSHATRAS[0], NAKSHATRAS[9], NAKSHATRAS[18]] },
  { groupId: 2, lordTelugu: 'శుక్రుడు', lordEnglish: 'Venus', nakshatras: [NAKSHATRAS[1], NAKSHATRAS[10], NAKSHATRAS[19]] },
  { groupId: 3, lordTelugu: 'సూర్యుడు', lordEnglish: 'Sun', nakshatras: [NAKSHATRAS[2], NAKSHATRAS[11], NAKSHATRAS[20]] },
  { groupId: 4, lordTelugu: 'చంద్రుడు', lordEnglish: 'Moon', nakshatras: [NAKSHATRAS[3], NAKSHATRAS[12], NAKSHATRAS[21]] },
  { groupId: 5, lordTelugu: 'కుజుడు', lordEnglish: 'Mars', nakshatras: [NAKSHATRAS[4], NAKSHATRAS[13], NAKSHATRAS[22]] },
  { groupId: 6, lordTelugu: 'రాహువు', lordEnglish: 'Rahu', nakshatras: [NAKSHATRAS[5], NAKSHATRAS[14], NAKSHATRAS[23]] },
  { groupId: 7, lordTelugu: 'గురువు', lordEnglish: 'Jupiter', nakshatras: [NAKSHATRAS[6], NAKSHATRAS[15], NAKSHATRAS[24]] },
  { groupId: 8, lordTelugu: 'శని', lordEnglish: 'Saturn', nakshatras: [NAKSHATRAS[7], NAKSHATRAS[16], NAKSHATRAS[25]] },
  { groupId: 9, lordTelugu: 'బుధుడు', lordEnglish: 'Mercury', nakshatras: [NAKSHATRAS[8], NAKSHATRAS[17], NAKSHATRAS[26]] },
];
