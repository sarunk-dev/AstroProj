export interface PanchangamRecord {
  id: string;
  date: string; // YYYY-MM-DD or DD-MM-YY
  displayDate: string; // e.g., "01 ఆగష్టు 2026"
  weekday: string; // e.g., "శనివారము"
  samvatsaram: string; // e.g., "శ్రీ పరాభవ నామ సంవత్సరం"
  ayanam: string; // e.g., "ఉత్తరాయణం"
  masam: string; // e.g., "ఆషాఢము"
  paksham: string; // e.g., "కృష్ణ పక్షం"
  
  // Left Column Fields
  sunrise: string; // సూర్యోదయం (e.g., "ఉ.05:55")
  sunset: string; // సూర్యాస్తమయం (e.g., "సా.06:49")
  tithi: string; // తిథి (e.g., "తదియ రా.11:07 వరకు")
  nakshatram: string; // నక్షత్రం (e.g., "శతభిషం రా.08:45 వరకు")
  yogam: string; // యోగాలు (e.g., "శోభన రా.11:23 వరకు")
  karanam: string; // కరణములు (e.g., "వణిజ ఉ.10:52 వరకు, విష్టి రా.11:07 వరకు")

  // Right Column Fields
  rahuKalam: string; // రాహు కాలం (e.g., "ఉ.09:09 - 10:46")
  gulikaKalam: string; // గుళిక కాలం (e.g., "ఉ.05:55 - 07:32")
  yamagandam: string; // యమగండము (e.g., "మ.01:59 - 03:36")
  abhijit: string; // అభిజిత్ (e.g., "ఉ.11:57 - 12:48")
  durmuhurtham: string; // దుర్ముహూర్తము (e.g., "ఉ.05:55 - 06:47, ఉ.06:47 - 07:39")
  amritakalam: string; // అమృతకాలము (e.g., "మ.01:09 - 02:51")
  varjyam: string; // వర్జ్యం (e.g., "రా.తె.03:23 - 05:02")

  // Multi-value Edge Case Lists (for multiple fields like Nakshatram 2, Yogam 2, Karanam 2 & 3, Varjyam 2, Durmuhurtham 2)
  nakshatramList?: string[];
  yogamList?: string[];
  karanamList?: string[];
  durmuhurthamList?: string[];
  varjyamList?: string[];
  tithiList?: string[];

  // Social Metadata
  postedToFB?: boolean;
  postedToInsta?: boolean;
  scheduledTime?: string;
  notes?: string;
}

export interface FieldPosition {
  x: number;
  y: number;
}

export type DraggableFieldId =
  | 'dateHeader'
  | 'subHeader'
  | 'sunrise'
  | 'sunset'
  | 'tithi'
  | 'nakshatram'
  | 'yogam'
  | 'karanam'
  | 'rahuKalam'
  | 'gulikaKalam'
  | 'yamagandam'
  | 'abhijit'
  | 'durmuhurtham'
  | 'amritakalam'
  | 'varjyam';

export interface TemplateConfig {
  bgImageUrl?: string;
  width: number;
  height: number;
  orientation?: 'vertical' | 'horizontal';
  fontFamily: string;
  dateHeaderFontColor: string;
  subHeaderFontColor: string;
  labelFontColor?: string;
  valueFontColor: string;
  dateFontSize: number;
  subHeaderFontSize: number;
  labelFontSize?: number;
  valueFontSize: number;
  
  // Independent field coordinates for dragging
  fieldPositions: Record<DraggableFieldId, FieldPosition>;

  // Base Template Options
  showLabels?: boolean;
  hideDatePillMask?: boolean;

  // Label to Value Spacing / Gap Options
  labelValueSpacing?: number; // Distance in pixels between label and value (default 26px)
  labelValueSpacingX?: number; // Horizontal gap between label and value (inline)
  labelValueSpacingY?: number; // Vertical gap between label and value (stacked)
  valueLineSpacing?: number; // Inter-value vertical spacing between multi-line values
  labelValueLayout?: 'vertical' | 'horizontal'; // 'vertical' (stacked) or 'horizontal' (inline)

  // Subheader Background Box Options
  showSubHeaderBox?: boolean;
  subHeaderBoxBgColor?: string;
  subHeaderBoxBorderColor?: string;
  subHeaderBoxRadius?: number;
  subHeaderBoxPaddingX?: number;
  subHeaderBoxPaddingY?: number;

  // Legacy fallback fields for backward compatibility
  dateBarY?: number;
  subHeaderY?: number;
  leftColX?: number;
  rightColX?: number;
  leftColStartY?: number;
  rightColStartY?: number;
  rowGapY?: number;
}

export interface SocialConfig {
  fbPageId: string;
  fbAccessToken: string;
  instaAccountId: string;
  autoPostEnabled: boolean;
  postTimeOfDay: string;
  hashtags: string;
  captionTemplate: string;
}

export interface TemplatePreset {
  id: string;
  name: string;
  createdAt: string;
  isBuiltIn?: boolean;
  description?: string;
  orientation?: 'vertical' | 'horizontal';
  config: {
    width?: number;
    height?: number;
    bgImageUrl?: string;
    fieldPositions: Record<DraggableFieldId, FieldPosition>;
    valueFontSize: number;
    dateFontSize: number;
    subHeaderFontSize: number;
    labelFontSize?: number;
    labelValueSpacing?: number;
    labelValueSpacingX?: number;
    labelValueSpacingY?: number;
    valueLineSpacing?: number;
    labelValueLayout?: 'vertical' | 'horizontal';
    showLabels?: boolean;
    showSubHeaderBox?: boolean;
    subHeaderBoxBgColor?: string;
    subHeaderBoxBorderColor?: string;
    subHeaderBoxRadius?: number;
    subHeaderBoxPaddingX?: number;
    subHeaderBoxPaddingY?: number;
    dateHeaderFontColor?: string;
    subHeaderFontColor?: string;
    valueFontColor?: string;
    labelFontColor?: string;
    fontFamily?: string;
  };
}
