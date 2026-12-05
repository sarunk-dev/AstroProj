import { DraggableFieldId, FieldPosition, TemplateConfig, TemplatePreset } from '../types';

export const DEFAULT_HORIZONTAL_FIELD_POSITIONS: Record<DraggableFieldId, FieldPosition> = {
  // Top Maroon Banner Plaque (Centered at X = 960)
  dateHeader: { x: 960, y: 319 },
  // Subheader positioned right above the plaque
  subHeader: { x: 960, y: 236 },

  // Column 1 (Icons: Sun, Sunset on water, Crescent Moon)
  sunrise: { x: 195, y: 451 },       // Row 1: Sun icon -> సూర్యోదయం : (195, 451)
  sunset: { x: 195, y: 600 },        // Row 2: Sunset icon -> సూర్యాస్తమయం : (195, 600)
  tithi: { x: 195, y: 744 },         // Row 3: Crescent Moon icon -> తిథి : (195, 744)

  // Column 2 (Icons: Green Om, Puja Kalasham, Serpent)
  yogam: { x: 665, y: 442 },         // Row 1: Green Om medallion -> యోగాలు : (665, 442)
  karanam: { x: 665, y: 585 },       // Row 2: Kalasham pot -> కరణములు : (665, 585)
  rahuKalam: { x: 665, y: 744 },     // Row 3: Serpent icon -> రాహు కాలం : (665, 744)

  // Column 3 (Icons: Shiva Lingam, Devi face, Sudarshana Chakra)
  gulikaKalam: { x: 1135, y: 442 },  // Row 1: Shiva Lingam on lotus -> గుళిక కాలం : (1135, 442)
  yamagandam: { x: 1135, y: 606 },   // Row 2: Goddess Devi -> యమగండము : (1135, 606)
  abhijit: { x: 1135, y: 744 },      // Row 3: Sudarshana Chakra -> అభిజిత్ : (1135, 744)

  // Column 4 (Icons: Hourglass, Puja Kalasham, Red X)
  durmuhurtham: { x: 1595, y: 442 }, // Row 1: Hourglass icon -> దుర్ముహూర్తములు : (1595, 442)
  amritakalam: { x: 1595, y: 606 },  // Row 2: Puja Kalasham -> అమృతకాలము : (1595, 606)
  varjyam: { x: 1595, y: 741 },      // Row 3: Red Circle with Cross -> వర్జ్యం : (1595, 741)

  // Center-Bottom Star (Column 4 bottom next to Star ⭐ icon at X = 1502)
  nakshatram: { x: 1502, y: 880 }    // Star line -> నక్షత్రములు : (1502, 880)
};

export const DEFAULT_HORIZONTAL_TEMPLATE_CONFIG: TemplateConfig = {
  bgImageUrl: '/New_template.png',
  width: 1920,
  height: 1080,
  orientation: 'horizontal',
  fontFamily: "'Noto Sans Telugu', 'Ramabhadra', sans-serif",
  dateHeaderFontColor: '#ffffff', // Header (Plaque) white
  subHeaderFontColor: '#ffffff',   // Subheader Text white
  labelFontColor: '#701414',       // Labels Color #701414
  valueFontColor: '#000000',       // Values Color #000000
  dateFontSize: 39,                // Header (Date & Day): 39px
  subHeaderFontSize: 22,           // Subheader (Samvatsaram, Masam...): 22px
  labelFontSize: 27,               // Labels (సూర్యోదయం, తిథి...): 27px
  valueFontSize: 25,               // Values (Dynamic times & names): 25px
  fieldPositions: { ...DEFAULT_HORIZONTAL_FIELD_POSITIONS },
  showLabels: true,
  hideDatePillMask: true,
  labelValueSpacing: 33,
  labelValueSpacingX: 8,           // Horizontal Gap (Inline): 8px
  labelValueSpacingY: 33,          // Vertical Gap (Stacked): 33px
  valueLineSpacing: 30,            // Inter-value vertical spacing between multi-line values: 30px
  labelValueLayout: 'vertical',
  showSubHeaderBox: true,          // Box ON
  subHeaderBoxBgColor: '#0f172b',  // Box Background: #0f172b
  subHeaderBoxBorderColor: '#ca8a04', // Box Border: #ca8a04
  subHeaderBoxRadius: 5,           // Corner Radius: 5px
  subHeaderBoxPaddingX: 24,        // Pad X: 24px
  subHeaderBoxPaddingY: 6          // Pad Y: 6px
};

export const HORIZONTAL_BUILTIN_PRESETS: TemplatePreset[] = [
  {
    id: 'h-preset-standard',
    name: 'Reference Layout (Stacked)',
    description: 'Exact reference layout matching uploaded screenshot values and coordinates.',
    isBuiltIn: true,
    orientation: 'horizontal',
    createdAt: '2026-10-01',
    config: {
      fieldPositions: { ...DEFAULT_HORIZONTAL_FIELD_POSITIONS },
      valueFontSize: 25,
      dateFontSize: 39,
      subHeaderFontSize: 22,
      labelFontSize: 27,
      labelValueSpacing: 33,
      labelValueSpacingX: 8,
      labelValueSpacingY: 33,
      valueLineSpacing: 30,
      labelValueLayout: 'vertical',
      showLabels: true,
      showSubHeaderBox: true,
      subHeaderBoxBgColor: '#0f172b',
      subHeaderBoxBorderColor: '#ca8a04',
      subHeaderBoxRadius: 5,
      subHeaderBoxPaddingX: 24,
      subHeaderBoxPaddingY: 6,
      dateHeaderFontColor: '#ffffff',
      subHeaderFontColor: '#ffffff',
      valueFontColor: '#000000',
      labelFontColor: '#701414'
    }
  },
  {
    id: 'h-preset-values-only',
    name: 'Values Only (Direct on Underlines)',
    description: 'Hides labels completely, placing dynamic values directly on coordinates.',
    isBuiltIn: true,
    orientation: 'horizontal',
    createdAt: '2026-10-01',
    config: {
      fieldPositions: { ...DEFAULT_HORIZONTAL_FIELD_POSITIONS },
      valueFontSize: 25,
      dateFontSize: 39,
      subHeaderFontSize: 22,
      labelFontSize: 27,
      labelValueSpacing: 0,
      labelValueSpacingX: 0,
      labelValueSpacingY: 0,
      valueLineSpacing: 30,
      labelValueLayout: 'vertical',
      showLabels: false,
      showSubHeaderBox: true,
      subHeaderBoxBgColor: '#0f172b',
      subHeaderBoxBorderColor: '#ca8a04',
      subHeaderBoxRadius: 5,
      subHeaderBoxPaddingX: 24,
      subHeaderBoxPaddingY: 6,
      dateHeaderFontColor: '#ffffff',
      subHeaderFontColor: '#ffffff',
      valueFontColor: '#000000',
      labelFontColor: '#701414'
    }
  },
  {
    id: 'h-preset-gold-contrast',
    name: 'Golden Header Contrast',
    description: 'Gold date header plaque with crisp dark body text.',
    isBuiltIn: true,
    orientation: 'horizontal',
    createdAt: '2026-10-01',
    config: {
      fieldPositions: { ...DEFAULT_HORIZONTAL_FIELD_POSITIONS },
      valueFontSize: 25,
      dateFontSize: 39,
      subHeaderFontSize: 22,
      labelFontSize: 27,
      labelValueSpacing: 33,
      labelValueSpacingX: 8,
      labelValueSpacingY: 33,
      valueLineSpacing: 30,
      labelValueLayout: 'vertical',
      showLabels: true,
      showSubHeaderBox: true,
      subHeaderBoxBgColor: '#0f172b',
      subHeaderBoxBorderColor: '#ca8a04',
      subHeaderBoxRadius: 5,
      subHeaderBoxPaddingX: 24,
      subHeaderBoxPaddingY: 6,
      dateHeaderFontColor: '#fef08a',
      subHeaderFontColor: '#ffffff',
      valueFontColor: '#000000',
      labelFontColor: '#701414'
    }
  }
];

export const HORIZONTAL_FIELD_ITEMS = [
  // Column 1
  { id: 'sunrise' as DraggableFieldId, labelTe: 'సూర్యోదయం :', column: 1, row: 1, iconName: 'Sun' },
  { id: 'sunset' as DraggableFieldId, labelTe: 'సూర్యాస్తమయం :', column: 1, row: 2, iconName: 'Sunset' },
  { id: 'tithi' as DraggableFieldId, labelTe: 'తిథి :', column: 1, row: 3, iconName: 'Moon' },

  // Column 2
  { id: 'yogam' as DraggableFieldId, labelTe: 'యోగాలు :', column: 2, row: 1, iconName: 'Om' },
  { id: 'karanam' as DraggableFieldId, labelTe: 'కరణములు :', column: 2, row: 2, iconName: 'Kalash' },
  { id: 'rahuKalam' as DraggableFieldId, labelTe: 'రాహు కాలం :', column: 2, row: 3, iconName: 'Snake' },

  // Column 3
  { id: 'gulikaKalam' as DraggableFieldId, labelTe: 'గుళిక కాలం :', column: 3, row: 1, iconName: 'Shiva Lingam' },
  { id: 'yamagandam' as DraggableFieldId, labelTe: 'యమగండము :', column: 3, row: 2, iconName: 'Devi' },
  { id: 'abhijit' as DraggableFieldId, labelTe: 'అభిజిత్ :', column: 3, row: 3, iconName: 'Sudarshana' },

  // Column 4
  { id: 'durmuhurtham' as DraggableFieldId, labelTe: 'దుర్ముహూర్తములు :', column: 4, row: 1, iconName: 'Hourglass' },
  { id: 'amritakalam' as DraggableFieldId, labelTe: 'అమృతకాలము :', column: 4, row: 2, iconName: 'Kalash' },
  { id: 'varjyam' as DraggableFieldId, labelTe: 'వర్జ్యం :', column: 4, row: 3, iconName: 'Cross' },

  // Center-Bottom Star (Column 4 bottom)
  { id: 'nakshatram' as DraggableFieldId, labelTe: 'నక్షత్రములు :', column: 4, row: 4, iconName: 'Star' }
];

const HORIZONTAL_STORAGE_KEY = 'panchangam_horizontal_presets_v1';

export function loadHorizontalUserPresets(): TemplatePreset[] {
  try {
    const raw = localStorage.getItem(HORIZONTAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch (e) {
    console.error('Failed to load horizontal presets from localStorage', e);
  }
  return [];
}

export function saveHorizontalUserPresets(presets: TemplatePreset[]): void {
  try {
    localStorage.setItem(HORIZONTAL_STORAGE_KEY, JSON.stringify(presets));
  } catch (e) {
    console.error('Failed to save horizontal presets to localStorage', e);
  }
}
