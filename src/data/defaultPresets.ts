import { TemplatePreset } from '../types';
import { DEFAULT_FIELD_POSITIONS } from './samplePanchangam';
import { DEFAULT_HORIZONTAL_FIELD_POSITIONS } from './horizontalTemplateConfig';

export const BUILTIN_PRESETS: TemplatePreset[] = [
  // =====================
  // VERTICAL PRESETS
  // =====================
  {
    id: 'preset-default',
    name: 'Standard Vertical (900×1350)',
    description: 'Reference Telugu calendar positioning with 25px values, 24px labels, and 36px spacing.',
    isBuiltIn: true,
    orientation: 'vertical',
    createdAt: '2026-08-01',
    config: {
      width: 900,
      height: 1350,
      bgImageUrl: '/Template.png',
      fieldPositions: { ...DEFAULT_FIELD_POSITIONS },
      valueFontSize: 25,
      dateFontSize: 34,
      subHeaderFontSize: 26,
      labelFontSize: 24,
      labelValueSpacing: 36,
      labelValueLayout: 'vertical',
      showLabels: true,
      dateHeaderFontColor: '#ffffff',
      subHeaderFontColor: '#fbbf24',
      valueFontColor: '#ffffff',
      labelFontColor: '#fef08a'
    }
  },
  {
    id: 'preset-compact',
    name: 'Vertical Compact (Tight Fit)',
    description: 'Slightly reduced font size and closer spacing between labels and values.',
    isBuiltIn: true,
    orientation: 'vertical',
    createdAt: '2026-08-01',
    config: {
      width: 900,
      height: 1350,
      bgImageUrl: '/Template.png',
      fieldPositions: { ...DEFAULT_FIELD_POSITIONS },
      valueFontSize: 18,
      dateFontSize: 26,
      subHeaderFontSize: 18,
      labelFontSize: 19,
      labelValueSpacing: 20,
      labelValueLayout: 'vertical',
      showLabels: true,
      dateHeaderFontColor: '#ffffff',
      subHeaderFontColor: '#fbbf24',
      valueFontColor: '#ffffff',
      labelFontColor: '#fef08a'
    }
  },
  {
    id: 'preset-large',
    name: 'Vertical Large Text (High Readability)',
    description: 'Prominent, larger font size for easier reading on mobile screens.',
    isBuiltIn: true,
    orientation: 'vertical',
    createdAt: '2026-08-01',
    config: {
      width: 900,
      height: 1350,
      bgImageUrl: '/Template.png',
      fieldPositions: { ...DEFAULT_FIELD_POSITIONS },
      valueFontSize: 24,
      dateFontSize: 32,
      subHeaderFontSize: 24,
      labelFontSize: 24,
      labelValueSpacing: 28,
      labelValueLayout: 'vertical',
      showLabels: true,
      dateHeaderFontColor: '#ffffff',
      subHeaderFontColor: '#fbbf24',
      valueFontColor: '#ffffff',
      labelFontColor: '#fef08a'
    }
  },
  {
    id: 'preset-horizontal',
    name: 'Vertical Inline (Side-by-Side)',
    description: 'Labels and values placed side-by-side on the same horizontal baseline.',
    isBuiltIn: true,
    orientation: 'vertical',
    createdAt: '2026-08-01',
    config: {
      width: 900,
      height: 1350,
      bgImageUrl: '/Template.png',
      fieldPositions: { ...DEFAULT_FIELD_POSITIONS },
      valueFontSize: 19,
      dateFontSize: 28,
      subHeaderFontSize: 20,
      labelFontSize: 20,
      labelValueSpacing: 10,
      labelValueLayout: 'horizontal',
      showLabels: true,
      dateHeaderFontColor: '#ffffff',
      subHeaderFontColor: '#fbbf24',
      valueFontColor: '#ffffff',
      labelFontColor: '#fef08a'
    }
  },
  {
    id: 'preset-values-only',
    name: 'Vertical Values Only (Pre-printed Labels)',
    description: 'Hides Telugu labels completely, displaying only dynamic values directly.',
    isBuiltIn: true,
    orientation: 'vertical',
    createdAt: '2026-08-01',
    config: {
      width: 900,
      height: 1350,
      bgImageUrl: '/Template.png',
      fieldPositions: { ...DEFAULT_FIELD_POSITIONS },
      valueFontSize: 20,
      dateFontSize: 28,
      subHeaderFontSize: 20,
      labelFontSize: 20,
      labelValueSpacing: 0,
      labelValueLayout: 'vertical',
      showLabels: false,
      dateHeaderFontColor: '#ffffff',
      subHeaderFontColor: '#fbbf24',
      valueFontColor: '#ffffff',
      labelFontColor: '#fef08a'
    }
  },

  // =====================
  // HORIZONTAL PRESETS
  // =====================
  {
    id: 'preset-horiz-banner',
    name: 'Horizontal Banner (1600×900)',
    description: 'Spacious landscape poster layout with 2 wide columns and large typography.',
    isBuiltIn: true,
    orientation: 'horizontal',
    createdAt: '2026-08-01',
    config: {
      width: 1600,
      height: 900,
      bgImageUrl: '/template/Horizontal_Template.png',
      fieldPositions: { ...DEFAULT_HORIZONTAL_FIELD_POSITIONS },
      valueFontSize: 26,
      dateFontSize: 36,
      subHeaderFontSize: 24,
      labelFontSize: 24,
      labelValueSpacing: 28,
      labelValueLayout: 'vertical',
      showLabels: true,
      dateHeaderFontColor: '#ffffff',
      subHeaderFontColor: '#fbbf24',
      valueFontColor: '#ffffff',
      labelFontColor: '#fef08a'
    }
  },
  {
    id: 'preset-horiz-large',
    name: 'Horizontal Extra Large (High Visibility)',
    description: 'High visibility banner with 32px values and 42px header typography.',
    isBuiltIn: true,
    orientation: 'horizontal',
    createdAt: '2026-08-01',
    config: {
      width: 1600,
      height: 900,
      bgImageUrl: '/template/Horizontal_Template.png',
      fieldPositions: { ...DEFAULT_HORIZONTAL_FIELD_POSITIONS },
      valueFontSize: 32,
      dateFontSize: 42,
      subHeaderFontSize: 28,
      labelFontSize: 28,
      labelValueSpacing: 32,
      labelValueLayout: 'vertical',
      showLabels: true,
      dateHeaderFontColor: '#ffffff',
      subHeaderFontColor: '#fbbf24',
      valueFontColor: '#ffffff',
      labelFontColor: '#fef08a'
    }
  },
  {
    id: 'preset-horiz-fhd',
    name: 'Horizontal Full HD (1920×1080)',
    description: '1080p full high definition presentation and TV display layout.',
    isBuiltIn: true,
    orientation: 'horizontal',
    createdAt: '2026-08-01',
    config: {
      width: 1920,
      height: 1080,
      bgImageUrl: '/template/Horizontal_Template.png',
      fieldPositions: {
        dateHeader: { x: 960, y: 130 },
        subHeader: { x: 960, y: 210 },
        sunrise: { x: 220, y: 350 },
        sunset: { x: 220, y: 475 },
        tithi: { x: 220, y: 600 },
        nakshatram: { x: 220, y: 725 },
        yogam: { x: 220, y: 850 },
        karanam: { x: 220, y: 975 },
        rahuKalam: { x: 1120, y: 350 },
        gulikaKalam: { x: 1120, y: 475 },
        yamagandam: { x: 1120, y: 600 },
        abhijit: { x: 1120, y: 715 },
        durmuhurtham: { x: 1120, y: 830 },
        amritakalam: { x: 1120, y: 930 },
        varjyam: { x: 1120, y: 1015 }
      },
      valueFontSize: 32,
      dateFontSize: 44,
      subHeaderFontSize: 30,
      labelFontSize: 30,
      labelValueSpacing: 34,
      labelValueLayout: 'vertical',
      showLabels: true,
      dateHeaderFontColor: '#ffffff',
      subHeaderFontColor: '#fbbf24',
      valueFontColor: '#ffffff',
      labelFontColor: '#fef08a'
    }
  }
];

const PRESETS_STORAGE_KEY = 'panchangam_template_presets_v1';

/**
 * Load user custom saved presets from localStorage
 */
export function loadUserPresets(): TemplatePreset[] {
  try {
    const raw = localStorage.getItem(PRESETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (e) {
    console.error('Failed to load user presets from localStorage', e);
  }
  return [];
}

/**
 * Save user custom presets to localStorage
 */
export function saveUserPresets(presets: TemplatePreset[]): void {
  try {
    localStorage.setItem(PRESETS_STORAGE_KEY, JSON.stringify(presets));
  } catch (e) {
    console.error('Failed to save user presets to localStorage', e);
  }
}
