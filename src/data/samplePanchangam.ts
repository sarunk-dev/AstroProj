import { PanchangamRecord, TemplateConfig, SocialConfig, DraggableFieldId, FieldPosition } from '../types';

export interface FieldMetaItem {
  id: DraggableFieldId;
  labelTe: string;
  labelEn: string;
  align: 'center' | 'left';
  width: number;
  height: number;
}

export const FIELD_METADATA: FieldMetaItem[] = [
  { id: 'dateHeader', labelTe: 'తేదీ & వారం', labelEn: 'Date & Weekday', align: 'center', width: 620, height: 44 },
  { id: 'subHeader', labelTe: 'సంవత్సర / మాస వివరాలు', labelEn: 'Year / Month Header', align: 'center', width: 680, height: 36 },
  { id: 'sunrise', labelTe: 'సూర్యోదయం', labelEn: 'Sunrise', align: 'left', width: 280, height: 56 },
  { id: 'sunset', labelTe: 'సూర్యాస్తమయం', labelEn: 'Sunset', align: 'left', width: 280, height: 56 },
  { id: 'tithi', labelTe: 'తిథి', labelEn: 'Tithi', align: 'left', width: 280, height: 56 },
  { id: 'nakshatram', labelTe: 'నక్షత్రములు', labelEn: 'Nakshatram', align: 'left', width: 280, height: 56 },
  { id: 'yogam', labelTe: 'యోగాలు', labelEn: 'Yogam', align: 'left', width: 280, height: 56 },
  { id: 'karanam', labelTe: 'కరణములు', labelEn: 'Karanam', align: 'left', width: 280, height: 80 },
  { id: 'rahuKalam', labelTe: 'రాహు కాలం', labelEn: 'Rahu Kalam', align: 'left', width: 280, height: 56 },
  { id: 'gulikaKalam', labelTe: 'గుళిక కాలం', labelEn: 'Gulika Kalam', align: 'left', width: 280, height: 56 },
  { id: 'yamagandam', labelTe: 'యమగండము', labelEn: 'Yamagandam', align: 'left', width: 280, height: 56 },
  { id: 'abhijit', labelTe: 'అభిజిత్', labelEn: 'Abhijit', align: 'left', width: 280, height: 56 },
  { id: 'durmuhurtham', labelTe: 'దుర్ముహూర్తములు', labelEn: 'Durmuhurtham', align: 'left', width: 280, height: 80 },
  { id: 'amritakalam', labelTe: 'అమృతకాలము', labelEn: 'Amritakalam', align: 'left', width: 280, height: 56 },
  { id: 'varjyam', labelTe: 'వర్జ్యం', labelEn: 'Varjyam', align: 'left', width: 280, height: 56 }
];

export const DEFAULT_FIELD_POSITIONS: Record<DraggableFieldId, FieldPosition> = {
  dateHeader: { x: 446, y: 319 },
  subHeader: { x: 450, y: 395 },
  sunrise: { x: 140, y: 474 },
  sunset: { x: 140, y: 583 },
  tithi: { x: 140, y: 691 },
  nakshatram: { x: 140, y: 805 },
  yogam: { x: 140, y: 914 },
  karanam: { x: 140, y: 1020 },
  rahuKalam: { x: 570, y: 481 },
  gulikaKalam: { x: 570, y: 584 },
  yamagandam: { x: 570, y: 688 },
  abhijit: { x: 570, y: 782 },
  durmuhurtham: { x: 570, y: 878 },
  amritakalam: { x: 570, y: 984 },
  varjyam: { x: 570, y: 1060 }
};

export { DEFAULT_HORIZONTAL_FIELD_POSITIONS } from './horizontalTemplateConfig';

export const INITIAL_PANCHANGAM_DATA: PanchangamRecord[] = [
  {
    id: 'p-19-06-2026',
    date: '2026-06-19',
    displayDate: '19 జూన్ 2026',
    weekday: 'శుక్రవారము',
    samvatsaram: 'శ్రీ పరాభవ నామ సంవత్సర',
    ayanam: 'ఉత్తరాయణం',
    masam: 'జ్యేష్ఠము (అధిక)',
    paksham: 'కృష్ణ పక్షం',
    sunrise: 'ఉ. 05:41',
    sunset: 'సా. 06:52',
    tithi: 'ద్వాదశి రా.11:48 వరకు',
    nakshatram: 'రోహిణి ఉ.06:31 వరకు',
    yogam: 'ధృతి రా.09:43 వరకు',
    karanam: 'గర ఉ.08:29 వరకు, వణిజ రా.11:48 వరకు',
    rahuKalam: 'ఉ. 10:38 - 12:17',
    gulikaKalam: 'ఉ. 07:20 - 08:59',
    yamagandam: 'సా. 03:34 - 05:12',
    abhijit: 'ఉ. 11:51 - 12:43',
    durmuhurtham: 'ఉ. 08:20 - 09:13, మ. 12:43 - 01:36',
    amritakalam: 'మ. 12:21 - 01:46',
    varjyam: 'మ. 12:59 - 02:25'
  },
  {
    id: 'p-01-08-2026',
    date: '2026-08-01',
    displayDate: '01 ఆగష్టు 2026',
    weekday: 'శనివారము',
    samvatsaram: 'శ్రీ పరాభవ నామ సంవత్సరం',
    ayanam: 'ఉత్తరాయణం',
    masam: 'ఆషాఢము',
    paksham: 'కృష్ణ పక్షం',
    sunrise: 'ఉ.05:55',
    sunset: 'సా.06:49',
    tithi: 'తదియ రా.11:07 వరకు',
    nakshatram: 'శతభిషం రా.08:45 వరకు',
    yogam: 'శోభన రా.11:23 వరకు',
    karanam: 'వణిజ ఉ.10:52 వరకు, విష్టి రా.11:07 వరకు',
    rahuKalam: 'ఉ.09:09 - 10:46',
    gulikaKalam: 'ఉ.05:55 - 07:32',
    yamagandam: 'మ.01:59 - 03:36',
    abhijit: 'ఉ.11:57 - 12:48',
    durmuhurtham: 'ఉ.05:55 - 06:47, ఉ.06:47 - 07:39',
    amritakalam: 'మ.01:09 - 02:51',
    varjyam: 'రా.తె.03:23 - 05:02'
  },
  {
    id: 'p-02-08-2026',
    date: '2026-08-02',
    displayDate: '02 ఆగష్టు 2026',
    weekday: 'ఆదివారము',
    samvatsaram: 'శ్రీ పరాభవ నామ సంవత్సరం',
    ayanam: 'ఉత్తరాయణం',
    masam: 'ఆషాఢము',
    paksham: 'కృష్ణ పక్షం',
    sunrise: 'ఉ.05:56',
    sunset: 'సా.06:49',
    tithi: 'చవితి రా.11:15 వరకు',
    nakshatram: 'పూర్వాభాద్ర రా.09:37 వరకు',
    yogam: 'అతిగండ రా.10:30 వరకు',
    karanam: 'బవ ఉ.11:14 వరకు, బాలవ రా.11:15 వరకు',
    rahuKalam: 'సా.05:12 - 06:49',
    gulikaKalam: 'మ.03:36 - 05:12',
    yamagandam: 'మ.12:22 - 01:59',
    abhijit: 'ఉ.11:57 - 12:48',
    durmuhurtham: 'సా.05:06 - 05:57',
    amritakalam: 'మ.01:19 - 02:59',
    varjyam: 'లేదు'
  },
  {
    id: 'p-03-08-2026',
    date: '2026-08-03',
    displayDate: '03 ఆగష్టు 2026',
    weekday: 'సోమవారము',
    samvatsaram: 'శ్రీ పరాభవ నామ సంవత్సరం',
    ayanam: 'ఉత్తరాయణం',
    masam: 'ఆషాఢము',
    paksham: 'కృష్ణ పక్షం',
    sunrise: 'ఉ.05:56',
    sunset: 'సా.06:49',
    tithi: 'పంచమి రా.10:54 వరకు',
    nakshatram: 'ఉత్తరాభాద్ర రా.10:00 వరకు',
    yogam: 'సుకర్మా రా.09:13 వరకు',
    karanam: 'కౌలవ ఉ.11:08 వరకు, తైతిల రా.10:54 వరకు',
    rahuKalam: 'ఉ.07:33 - 09:09',
    gulikaKalam: 'మ.01:59 - 03:35',
    yamagandam: 'ఉ.10:46 - 12:22',
    abhijit: 'ఉ.11:57 - 12:48',
    durmuhurtham: 'మ.12:48 - 01:40, మ.03:23 - 04:14',
    amritakalam: 'సా.05:07 - 06:45',
    varjyam: 'ఉ.07:22 - 08:59'
  },
  {
    id: 'p-04-08-2026',
    date: '2026-08-04',
    displayDate: '04 ఆగష్టు 2026',
    weekday: 'మంగళవారము',
    samvatsaram: 'శ్రీ పరాభవ నామ సంవత్సరం',
    ayanam: 'ఉత్తరాయణం',
    masam: 'ఆషాఢము',
    paksham: 'కృష్ణ పక్షం',
    sunrise: 'ఉ.05:56',
    sunset: 'సా.06:48',
    tithi: 'షష్ఠి రా.10:03 వరకు',
    nakshatram: 'రేవతి రా.09:54 వరకు',
    yogam: 'ధృతి రా.07:33 వరకు',
    karanam: 'గర ఉ.10:32 వరకు, వణిజ రా.10:03 వరకు',
    rahuKalam: 'మ.03:35 - 05:12',
    gulikaKalam: 'మ.12:22 - 01:59',
    yamagandam: 'ఉ.09:09 - 10:46',
    abhijit: 'ఉ.11:56 - 12:48',
    durmuhurtham: 'ఉ.08:31 - 09:22, రా.11:15 - 12:00',
    amritakalam: 'రా.07:30 - 09:06',
    varjyam: 'ఉ.09:57 - 11:32'
  },
  {
    id: 'p-05-08-2026',
    date: '2026-08-05',
    displayDate: '05 ఆగష్టు 2026',
    weekday: 'బుధవారము',
    samvatsaram: 'శ్రీ పరాభవ నామ సంవత్సరం',
    ayanam: 'ఉత్తరాయణం',
    masam: 'ఆషాఢము',
    paksham: 'కృష్ణ పక్షం',
    sunrise: 'ఉ.05:57',
    sunset: 'సా.06:48',
    tithi: 'సప్తమి రా.08:42 వరకు',
    nakshatram: 'అశ్విని రా.09:18 వరకు',
    yogam: 'శూల సా.05:29 వరకు',
    karanam: 'విష్టి ఉ.09:26 వరకు, బవ రా.08:42 వరకు',
    rahuKalam: 'మ.12:22 - 01:58',
    gulikaKalam: 'ఉ.10:46 - 12:22',
    yamagandam: 'ఉ.07:33 - 09:09',
    abhijit: 'ఏదీకాదు',
    durmuhurtham: 'ఉ.11:56 - 12:48',
    amritakalam: 'మ.02:16 - 03:50',
    varjyam: 'సా.05:24 - 06:57'
  },
  {
    id: 'p-06-08-2026',
    date: '2026-08-06',
    displayDate: '06 ఆగష్టు 2026',
    weekday: 'గురువారము',
    samvatsaram: 'శ్రీ పరాభవ నామ సంవత్సరం',
    ayanam: 'ఉత్తరాయణం',
    masam: 'ఆషాఢము',
    paksham: 'కృష్ణ పక్షం',
    sunrise: 'ఉ.05:57',
    sunset: 'సా.06:47',
    tithi: 'అష్టమి సా.06:52 వరకు',
    nakshatram: 'భరణి రా.08:13 వరకు',
    yogam: 'గండ మ.03:01 వరకు',
    karanam: 'బాలవ ఉ.07:50 వరకు, కౌలవ సా.06:52 వరకు',
    rahuKalam: 'మ.01:58 - 03:35',
    gulikaKalam: 'ఉ.09:09 - 10:46',
    yamagandam: 'ఉ.05:57 - 07:33',
    abhijit: 'ఉ.11:56 - 12:48',
    durmuhurtham: 'ఉ.10:14 - 11:05, మ.03:22 - 04:13',
    amritakalam: 'మ.03:38 - 05:10',
    varjyam: 'ఉ.06:28 - 08:00'
  },
  {
    id: 'p-07-08-2026',
    date: '2026-08-07',
    displayDate: '07 ఆగష్టు 2026',
    weekday: 'శుక్రవారము',
    samvatsaram: 'శ్రీ పరాభవ నామ సంవత్సరం',
    ayanam: 'ఉత్తరాయణం',
    masam: 'ఆషాఢము',
    paksham: 'కృష్ణ పక్షం',
    sunrise: 'ఉ.05:57',
    sunset: 'సా.06:47',
    tithi: 'నవమి సా.04:36 వరకు',
    nakshatram: 'కృత్తిక సా.06:43 వరకు',
    yogam: 'వృద్ధి మ.12:11 వరకు',
    karanam: 'బవ సా.04:36 వరకు, వణిజ రా.తే.03:20 వరకు',
    rahuKalam: 'ఉ.10:46 - 12:22',
    gulikaKalam: 'ఉ.07:33 - 09:09',
    yamagandam: 'మ.03:34 - 05:10',
    abhijit: 'ఉ.11:56 - 12:48',
    durmuhurtham: 'ఉ.08:31 - 09:22, మ.12:48 - 01:39',
    amritakalam: 'సా.04:28 - 05:58',
    varjyam: 'ఉ.07:28 - 08:58'
  }
];

export const DEFAULT_TEMPLATE_CONFIG: TemplateConfig = {
  bgImageUrl: '/Template.png', // Base template image matching user uploaded Template.png
  width: 900,
  height: 1350,
  fontFamily: 'Noto Sans Telugu, Ramabhadra, sans-serif',
  dateHeaderFontColor: '#FFFFFF',
  subHeaderFontColor: '#7E0F0F',
  labelFontColor: '#701414',
  valueFontColor: '#0A0A0A',
  dateFontSize: 34,
  subHeaderFontSize: 26,
  labelFontSize: 24,
  valueFontSize: 25,
  labelValueSpacing: 36,
  labelValueLayout: 'vertical',
  showLabels: true,
  hideDatePillMask: true, // Template.png already has the maroon date banner
  fieldPositions: { ...DEFAULT_FIELD_POSITIONS },
  dateBarY: 319,
  subHeaderY: 395,
  leftColX: 140,
  rightColX: 570,
  leftColStartY: 474,
  rightColStartY: 481,
  rowGapY: 100
};

export const DEFAULT_SOCIAL_CONFIG: SocialConfig = {
  fbPageId: '',
  fbAccessToken: '',
  instaAccountId: '',
  autoPostEnabled: false,
  postTimeOfDay: '06:00',
  hashtags: '#పంచాంగం #Panchangam #DailyPanchangam #TeluguCalendar #TodayPanchangam #Subhadinam #Padmamukhi',
  captionTemplate: `🌸 నేటి పంచాంగం - {DISPLAY_DATE} ({WEEKDAY}) 🌸

✨ {SAMVATSARAM} {AYANAM}
✨ {MASAM} - {PAKSHAM}

☀️ సూర్యోదయం : {SUNRISE}
🌅 సూర్యాస్తమయం : {SUNSET}
🌙 తిథి : {TITHI}
⭐ నక్షత్రం : {NAKSHATRAM}
🕉️ యోగాలు : {YOGAM}
🏺 కరణములు : {KARANAM}

⚠️ రాహు కాలం : {RAHU_KALAM}
⏳ గుళిక కాలం : {GULIKA_KALAM}
👹 యమగండము : {YAMAGANDAM}
☸️ అభిజిత్ : {ABHIJIT}
⚡ దుర్ముహూర్తము : {DURMUHURTHAM}
✨ అమృతకాలము : {AMRITAKALAM}
❌ వర్జ్యం : {VARJYAM}

డా॥ ఈడుపుగంటి పద్మజారాణి
🌐 www.padmamukhi.com

{HASHTAGS}`
};
