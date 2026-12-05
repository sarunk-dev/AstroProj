import React, { useEffect, useRef, useState } from 'react';
import { PanchangamRecord, TemplateConfig, DraggableFieldId } from '../types';
import { 
  renderHorizontalPanchangamToCanvas, 
  exportHorizontalCanvasAsDataURL,
  getHorizontalTemplateImage,
  setCachedHorizontalTemplateImage 
} from '../utils/horizontalCanvasRenderer';
import { 
  DEFAULT_HORIZONTAL_FIELD_POSITIONS, 
  DEFAULT_HORIZONTAL_TEMPLATE_CONFIG,
  HORIZONTAL_BUILTIN_PRESETS,
  HORIZONTAL_FIELD_ITEMS,
  loadHorizontalUserPresets,
  saveHorizontalUserPresets
} from '../data/horizontalTemplateConfig';
import {
  PRESET_LOCATIONS,
  PanchangLocation,
  TELUGU_GREGORIAN_MONTHS
} from '../utils/panchangCalculations';
import { 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Copy, 
  RotateCcw, 
  Check, 
  Sparkles, 
  Eye, 
  Move, 
  Crosshair, 
  Palette, 
  Plus, 
  Minus, 
  Upload, 
  Image as ImageIcon, 
  Sliders, 
  ArrowUpDown, 
  ArrowLeftRight, 
  MapPin,
  Bookmark, 
  Save, 
  Trash2, 
  CheckCircle2, 
  ChevronDown, 
  X,
  FileCheck
} from 'lucide-react';

interface HorizontalPosterEditorProps {
  records: PanchangamRecord[];
  setRecords: React.Dispatch<React.SetStateAction<PanchangamRecord[]>>;
  selectedIndex: number;
  setSelectedIndex: (idx: number) => void;
  templateConfig?: TemplateConfig;
  setTemplateConfig?: React.Dispatch<React.SetStateAction<TemplateConfig>>;
  calcYear: number;
  calcMonth: number;
  calcLocation: PanchangLocation;
  onAutoGenerateMonth: (
    year: number,
    month: number,
    location?: PanchangLocation,
    selectDay?: number
  ) => void;
  onOpenSocialModal: (record: PanchangamRecord) => void;
}

const FIELD_NAMES: Record<DraggableFieldId, { en: string; te: string }> = {
  dateHeader: { en: 'Date Header', te: 'తేదీ & వారం' },
  subHeader: { en: 'Subheader', te: 'సంవత్సరము & మాసము' },
  sunrise: { en: 'Sunrise', te: 'సూర్యోదయం' },
  sunset: { en: 'Sunset', te: 'సూర్యాస్తమయం' },
  tithi: { en: 'Tithi', te: 'తిథి' },
  yogam: { en: 'Yogam', te: 'యోగాలు' },
  karanam: { en: 'Karanam', te: 'కరణములు' },
  rahuKalam: { en: 'Rahu Kalam', te: 'రాహు కాలం' },
  gulikaKalam: { en: 'Gulika', te: 'గుళిక కాలం' },
  yamagandam: { en: 'Yamagandam', te: 'యమగండము' },
  abhijit: { en: 'Abhijit', te: 'అభిజిత్' },
  durmuhurtham: { en: 'Durmuhurtham', te: 'దుర్ముహూర్తములు' },
  amritakalam: { en: 'Amritakalam', te: 'అమృతకాలము' },
  varjyam: { en: 'Varjyam', te: 'వర్జ్యం' },
  nakshatram: { en: 'Nakshatram', te: 'నక్షత్రములు' },
};

export const HorizontalPosterEditor: React.FC<HorizontalPosterEditorProps> = ({
  records,
  setRecords,
  selectedIndex,
  setSelectedIndex,
  templateConfig: propConfig,
  setTemplateConfig: propSetConfig,
  calcYear,
  calcMonth,
  calcLocation,
  onAutoGenerateMonth,
  onOpenSocialModal
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [copied, setCopied] = useState(false);
  const [selectedFieldId, setSelectedFieldId] = useState<DraggableFieldId>('sunrise');
  const [draggingFieldId, setDraggingFieldId] = useState<DraggableFieldId | null>(null);
  const [dragStart, setDragStart] = useState<{
    mouseX: number;
    mouseY: number;
    initialX: number;
    initialY: number;
  } | null>(null);

  const [showOutlines, setShowOutlines] = useState<boolean>(true);
  const [activeTabSection, setActiveTabSection] = useState<'positions' | 'typography'>('positions');
  const [templateImage, setTemplateImage] = useState<HTMLImageElement | null>(null);
  const [isTemplateLoaded, setIsTemplateLoaded] = useState<boolean>(false);
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);

  // Template Config State (1920 × 1080)
  const [internalConfig, setInternalConfig] = useState<TemplateConfig>(() => {
    const base = { ...DEFAULT_HORIZONTAL_TEMPLATE_CONFIG };
    try {
      const savedPng = localStorage.getItem('panchangam_horizontal_template_png');
      if (savedPng) base.bgImageUrl = savedPng;

      const savedPositions = localStorage.getItem('panchangam_horizontal_positions_v10') || localStorage.getItem('panchangam_horizontal_positions_v9');
      if (savedPositions) {
        const parsed = JSON.parse(savedPositions);
        base.fieldPositions = { ...DEFAULT_HORIZONTAL_FIELD_POSITIONS, ...parsed };
        if (base.fieldPositions.nakshatram && base.fieldPositions.nakshatram.x === 1520) {
          base.fieldPositions.nakshatram = { x: 1502, y: 880 };
        }
      }
      const savedSettings = localStorage.getItem('panchangam_horizontal_settings_v10');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        Object.assign(base, parsed);
      } else {
        const oldSettings = localStorage.getItem('panchangam_horizontal_settings_v9');
        if (oldSettings) {
          try {
            const parsed = JSON.parse(oldSettings);
            if (parsed.dateFontSize === 38 || parsed.dateFontSize === 30 || !parsed.dateFontSize) parsed.dateFontSize = 39;
            if (parsed.subHeaderFontSize === 19 || parsed.subHeaderFontSize === 18 || !parsed.subHeaderFontSize) parsed.subHeaderFontSize = 22;
            Object.assign(base, parsed);
          } catch {}
        }
      }
    } catch (e) {
      console.warn('Could not read horizontal settings from localStorage', e);
    }
    return base;
  });

  const templateConfig = propConfig || internalConfig;
  const setTemplateConfig = (action: React.SetStateAction<TemplateConfig>) => {
    if (propSetConfig) {
      propSetConfig(action);
    }
    setInternalConfig(action);
  };

  // Presets state
  const [userPresets, setUserPresets] = useState(loadHorizontalUserPresets());
  const [selectedPresetId, setSelectedPresetId] = useState<string>('h-preset-standard');
  const [showSaveModal, setShowSaveModal] = useState<boolean>(false);
  const [newPresetName, setNewPresetName] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const currentRecord = records[selectedIndex] || records[0];

  // Load custom template image or default New_template.png
  useEffect(() => {
    try {
      const savedPng = localStorage.getItem('panchangam_horizontal_template_png');
      const targetUrl = savedPng || templateConfig.bgImageUrl || '/New_template.png';
      loadTemplateImage(targetUrl);
    } catch (e) {
      loadTemplateImage('/New_template.png');
    }
  }, []);

  const loadTemplateImage = (imageUrl: string) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setTemplateImage(img);
      setCachedHorizontalTemplateImage(img);
      setIsTemplateLoaded(true);
      if (canvasRef.current && currentRecord) {
        renderHorizontalPanchangamToCanvas(canvasRef.current, currentRecord, templateConfig, img);
      }
    };
    img.onerror = () => {
      // Fallback to /New_template.png if custom URL failed
      if (imageUrl !== '/New_template.png') {
        const fallback = new Image();
        fallback.crossOrigin = 'anonymous';
        fallback.onload = () => {
          setTemplateImage(fallback);
          setCachedHorizontalTemplateImage(fallback);
          setIsTemplateLoaded(true);
          if (canvasRef.current && currentRecord) {
            renderHorizontalPanchangamToCanvas(canvasRef.current, currentRecord, templateConfig, fallback);
          }
        };
        fallback.onerror = () => {
          setIsTemplateLoaded(false);
        };
        fallback.src = '/New_template.png';
      } else {
        setIsTemplateLoaded(false);
      }
    };
    img.src = imageUrl;
  };

  // Re-render canvas whenever record, config or image changes (and once Ramaraja font loads)
  useEffect(() => {
    if (canvasRef.current && currentRecord) {
      renderHorizontalPanchangamToCanvas(canvasRef.current, currentRecord, templateConfig, templateImage);
    }
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts) {
      Promise.all([
        document.fonts.load('700 39px "Ramaraja"'),
        document.fonts.ready
      ])
        .then(() => {
          if (!cancelled && canvasRef.current && currentRecord) {
            renderHorizontalPanchangamToCanvas(canvasRef.current, currentRecord, templateConfig, templateImage);
          }
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [currentRecord, templateConfig, templateImage]);

  // Save positions & settings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('panchangam_horizontal_positions_v10', JSON.stringify(templateConfig.fieldPositions));
      localStorage.setItem('panchangam_horizontal_settings_v10', JSON.stringify({
        valueFontSize: templateConfig.valueFontSize,
        dateFontSize: templateConfig.dateFontSize,
        subHeaderFontSize: templateConfig.subHeaderFontSize,
        labelFontSize: templateConfig.labelFontSize,
        labelValueSpacingX: templateConfig.labelValueSpacingX,
        labelValueSpacingY: templateConfig.labelValueSpacingY,
        valueLineSpacing: templateConfig.valueLineSpacing,
        showSubHeaderBox: templateConfig.showSubHeaderBox,
        subHeaderBoxBgColor: templateConfig.subHeaderBoxBgColor,
        subHeaderBoxBorderColor: templateConfig.subHeaderBoxBorderColor,
        subHeaderBoxRadius: templateConfig.subHeaderBoxRadius,
        subHeaderBoxPaddingX: templateConfig.subHeaderBoxPaddingX,
        subHeaderBoxPaddingY: templateConfig.subHeaderBoxPaddingY,
        labelValueLayout: templateConfig.labelValueLayout,
        showLabels: templateConfig.showLabels,
      }));
    } catch (e) {
      console.warn('Could not save horizontal positions to localStorage', e);
    }
  }, [templateConfig]);

  // Handle Preset Switching
  const allPresets = [...HORIZONTAL_BUILTIN_PRESETS, ...userPresets];
  const activePreset = allPresets.find(p => p.id === selectedPresetId);

  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    const target = allPresets.find(p => p.id === id);
    if (!target) return;

    setTemplateConfig(prev => ({
      ...prev,
      ...target.config,
      fieldPositions: target.config.fieldPositions ? { ...target.config.fieldPositions } : prev.fieldPositions
    }));

    showToast(`Applied preset "${target.name}"`);
  };

  const handleSaveNewPreset = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newPresetName.trim();
    if (!trimmed) return;

    const newPreset = {
      id: `h-user-${Date.now()}`,
      name: trimmed,
      createdAt: new Date().toISOString().split('T')[0],
      isBuiltIn: false,
      config: {
        fieldPositions: JSON.parse(JSON.stringify(templateConfig.fieldPositions)),
        valueFontSize: templateConfig.valueFontSize || 25,
        dateFontSize: templateConfig.dateFontSize || 39,
        subHeaderFontSize: templateConfig.subHeaderFontSize || 22,
        labelFontSize: templateConfig.labelFontSize || 27,
        labelValueSpacing: templateConfig.labelValueSpacing ?? 10,
        labelValueLayout: templateConfig.labelValueLayout || 'horizontal',
        showLabels: templateConfig.showLabels !== false,
        dateHeaderFontColor: templateConfig.dateHeaderFontColor,
        subHeaderFontColor: templateConfig.subHeaderFontColor,
        valueFontColor: templateConfig.valueFontColor,
        labelFontColor: templateConfig.labelFontColor,
        fontFamily: templateConfig.fontFamily
      }
    };

    const updated = [...userPresets, newPreset];
    setUserPresets(updated);
    saveHorizontalUserPresets(updated);
    setSelectedPresetId(newPreset.id);
    setNewPresetName('');
    setShowSaveModal(false);
    showToast(`Saved preset "${trimmed}" successfully!`);
  };

  const handleUpdateCurrentPreset = () => {
    if (!activePreset || activePreset.isBuiltIn) return;

    const updated = userPresets.map(p => {
      if (p.id === activePreset.id) {
        return {
          ...p,
          config: {
            fieldPositions: JSON.parse(JSON.stringify(templateConfig.fieldPositions)),
            valueFontSize: templateConfig.valueFontSize || 25,
            dateFontSize: templateConfig.dateFontSize || 39,
            subHeaderFontSize: templateConfig.subHeaderFontSize || 22,
            labelFontSize: templateConfig.labelFontSize || 27,
            labelValueSpacing: templateConfig.labelValueSpacing ?? 33,
            labelValueSpacingX: templateConfig.labelValueSpacingX ?? 8,
            labelValueSpacingY: templateConfig.labelValueSpacingY ?? 33,
            valueLineSpacing: templateConfig.valueLineSpacing ?? 28,
            labelValueLayout: templateConfig.labelValueLayout || 'vertical',
            showLabels: templateConfig.showLabels !== false,
            showSubHeaderBox: templateConfig.showSubHeaderBox !== false,
            subHeaderBoxBgColor: templateConfig.subHeaderBoxBgColor,
            subHeaderBoxBorderColor: templateConfig.subHeaderBoxBorderColor,
            subHeaderBoxRadius: templateConfig.subHeaderBoxRadius,
            subHeaderBoxPaddingX: templateConfig.subHeaderBoxPaddingX,
            subHeaderBoxPaddingY: templateConfig.subHeaderBoxPaddingY,
            dateHeaderFontColor: templateConfig.dateHeaderFontColor,
            subHeaderFontColor: templateConfig.subHeaderFontColor,
            valueFontColor: templateConfig.valueFontColor,
            labelFontColor: templateConfig.labelFontColor,
            fontFamily: templateConfig.fontFamily
          }
        };
      }
      return p;
    });

    setUserPresets(updated);
    saveHorizontalUserPresets(updated);
    showToast(`Updated preset "${activePreset.name}" with current settings!`);
  };

  const handleDeletePreset = (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete preset "${name}"?`)) return;
    const filtered = userPresets.filter(p => p.id !== id);
    setUserPresets(filtered);
    saveHorizontalUserPresets(filtered);

    if (selectedPresetId === id) {
      setSelectedPresetId('h-preset-standard');
      const def = HORIZONTAL_BUILTIN_PRESETS[0];
      setTemplateConfig(prev => ({ ...prev, ...def.config }));
    }
    showToast(`Deleted preset "${name}"`);
  };

  // Keyboard micro-nudge handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT')) {
        return;
      }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 5 : 1;
        let deltaX = 0;
        let deltaY = 0;

        if (e.key === 'ArrowUp') deltaY = -step;
        if (e.key === 'ArrowDown') deltaY = step;
        if (e.key === 'ArrowLeft') deltaX = -step;
        if (e.key === 'ArrowRight') deltaX = step;

        handleNudge(selectedFieldId, deltaX, deltaY);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedFieldId]);

  const handleNudge = (fieldId: DraggableFieldId, deltaX: number, deltaY: number) => {
    setTemplateConfig(prev => {
      const currentPos = prev.fieldPositions[fieldId] || DEFAULT_HORIZONTAL_FIELD_POSITIONS[fieldId];
      return {
        ...prev,
        fieldPositions: {
          ...prev.fieldPositions,
          [fieldId]: {
            x: Math.max(0, Math.min(1920, currentPos.x + deltaX)),
            y: Math.max(0, Math.min(1080, currentPos.y + deltaY))
          }
        }
      };
    });
  };

  const handleResetSingleField = (fieldId: DraggableFieldId) => {
    setTemplateConfig(prev => ({
      ...prev,
      fieldPositions: {
        ...prev.fieldPositions,
        [fieldId]: { ...DEFAULT_HORIZONTAL_FIELD_POSITIONS[fieldId] }
      }
    }));
    showToast(`Reset ${fieldId} to default position`);
  };

  const handleResetAllFields = () => {
    setTemplateConfig(prev => ({
      ...prev,
      fieldPositions: { ...DEFAULT_HORIZONTAL_FIELD_POSITIONS }
    }));
    showToast('Reset all 14 fields to horizontal reference coordinates');
  };

  const handleResetAllDefaults = () => {
    setTemplateConfig({ ...DEFAULT_HORIZONTAL_TEMPLATE_CONFIG });
    showToast('Reset all positions, typography, spacing & subheader styling to default!');
  };

  // Copy Image to Clipboard
  const handleCopyToClipboard = async () => {
    if (!canvasRef.current) return;
    try {
      canvasRef.current.toBlob(async (blob) => {
        if (!blob) return;
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        setCopied(true);
        showToast('HD 16:9 Banner copied to clipboard!');
        setTimeout(() => setCopied(false), 2500);
      }, 'image/png');
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
    }
  };

  // Download HD PNG
  const handleDownloadImage = () => {
    if (!canvasRef.current || !currentRecord) return;
    const dataUrl = exportHorizontalCanvasAsDataURL(canvasRef.current);
    const link = document.createElement('a');
    const safeDate = (currentRecord.date || 'panchangam').replace(/[/\\?%*:|"<>]/g, '_');
    link.download = `Horizontal_Panchangam_${safeDate}_1920x1080.png`;
    link.href = dataUrl;
    link.click();
    showToast('Downloaded HD 1920×1080 poster!');
  };

  // Drag & drop handlers for canvas overlay
  const handleOverlayMouseDown = (fieldId: DraggableFieldId, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFieldId(fieldId);
    setDraggingFieldId(fieldId);
    const currentPos = templateConfig.fieldPositions[fieldId] || DEFAULT_HORIZONTAL_FIELD_POSITIONS[fieldId];
    setDragStart({
      mouseX: e.clientX,
      mouseY: e.clientY,
      initialX: currentPos.x,
      initialY: currentPos.y
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!draggingFieldId || !dragStart || !canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const scaleX = 1920 / rect.width;
      const scaleY = 1080 / rect.height;

      const deltaX = (e.clientX - dragStart.mouseX) * scaleX;
      const deltaY = (e.clientY - dragStart.mouseY) * scaleY;

      const newX = Math.round(Math.max(10, Math.min(1910, dragStart.initialX + deltaX)));
      const newY = Math.round(Math.max(10, Math.min(1070, dragStart.initialY + deltaY)));

      setTemplateConfig(prev => ({
        ...prev,
        fieldPositions: {
          ...prev.fieldPositions,
          [draggingFieldId]: { x: newX, y: newY }
        }
      }));
    };

    const handleMouseUp = () => {
      if (draggingFieldId) {
        setDraggingFieldId(null);
        setDragStart(null);
      }
    };

    if (draggingFieldId) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingFieldId, dragStart]);

  // Handle uploading custom horizontal background template
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUri = event.target?.result as string;
      if (dataUri) {
        try {
          localStorage.setItem('panchangam_horizontal_template_png', dataUri);
        } catch (err) {
          console.warn('Could not store full base64 image in localStorage', err);
        }
        loadTemplateImage(dataUri);
        showToast('Loaded custom horizontal template image!');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetToDefaultArtwork = () => {
    try {
      localStorage.removeItem('panchangam_horizontal_template_png');
    } catch (e) {}
    loadTemplateImage('/New_template.png');
    showToast('Reset to default New_template.png artwork');
  };

  const handleMonthChange = (newMonth: number) => {
    onAutoGenerateMonth(calcYear, newMonth, calcLocation, 1);
    showToast(`Auto-calculated ${TELUGU_GREGORIAN_MONTHS[newMonth - 1]} ${calcYear} (${calcLocation.name})`);
  };

  const handleYearChange = (newYear: number) => {
    if (isNaN(newYear) || newYear < 1900 || newYear > 2100) return;
    onAutoGenerateMonth(newYear, calcMonth, calcLocation, 1);
    showToast(`Auto-calculated ${TELUGU_GREGORIAN_MONTHS[calcMonth - 1]} ${newYear} (${calcLocation.name})`);
  };

  const handleLocationChange = (locName: string) => {
    const loc = PRESET_LOCATIONS.find((l) => l.name === locName);
    if (!loc) return;
    onAutoGenerateMonth(calcYear, calcMonth, loc, selectedIndex + 1);
    showToast(`Recalculated Panchangam for ${loc.name}`);
  };

  const handleJumpToday = () => {
    const now = new Date();
    onAutoGenerateMonth(now.getFullYear(), now.getMonth() + 1, calcLocation, now.getDate());
    showToast(`Loaded today's Panchangam (${now.toISOString().split('T')[0]})`);
  };

  return (
    <div className="space-y-6">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-950 border border-emerald-500/60 text-emerald-200 px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner Toolbar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Day Switcher */}
        <div className="flex items-center gap-3">
          <button
            disabled={selectedIndex === 0}
            onClick={() => setSelectedIndex(selectedIndex - 1)}
            className="p-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-lg transition-all border border-slate-700"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 bg-slate-950 px-3.5 py-1.5 rounded-lg border border-slate-800">
            <span className="text-amber-400 font-bold text-xs">🗓️</span>
            <select
              value={selectedIndex}
              onChange={(e) => setSelectedIndex(Number(e.target.value))}
              className="bg-transparent text-slate-200 font-semibold text-xs focus:outline-none cursor-pointer"
            >
              {records.map((rec, idx) => (
                <option key={rec.id} value={idx} className="bg-slate-900 text-slate-200">
                  {rec.displayDate} ({rec.weekday})
                </option>
              ))}
            </select>
          </div>

          <button
            disabled={selectedIndex === records.length - 1}
            onClick={() => setSelectedIndex(selectedIndex + 1)}
            className="p-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-lg transition-all border border-slate-700"
            title="Next Day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Auto Panchangam Month / Year / Location Controls */}
          <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <select
              value={calcMonth}
              onChange={(e) => handleMonthChange(Number(e.target.value))}
              className="bg-transparent text-emerald-300 font-semibold text-xs focus:outline-none cursor-pointer"
              title="Auto-calculate month"
            >
              {TELUGU_GREGORIAN_MONTHS.map((mName, idx) => (
                <option key={mName} value={idx + 1} className="bg-slate-900 text-slate-200">
                  {mName}
                </option>
              ))}
            </select>

            <select
              value={calcYear}
              onChange={(e) => handleYearChange(Number(e.target.value))}
              className="bg-transparent text-emerald-300 font-semibold text-xs focus:outline-none cursor-pointer"
              title="Auto-calculate year"
            >
              {Array.from({ length: 21 }, (_, i) => new Date().getFullYear() - 10 + i).map((yr) => (
                <option key={yr} value={yr} className="bg-slate-900 text-slate-200">
                  {yr}
                </option>
              ))}
            </select>

            <span className="text-slate-700">|</span>

            <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
            <select
              value={calcLocation.name}
              onChange={(e) => handleLocationChange(e.target.value)}
              className="bg-transparent text-slate-200 font-medium text-xs focus:outline-none cursor-pointer"
              title="Sunrise & Panchangam calculation coordinates"
            >
              {PRESET_LOCATIONS.map((loc) => (
                <option key={loc.name} value={loc.name} className="bg-slate-900 text-slate-200">
                  {loc.name}
                </option>
              ))}
            </select>

            <button
              onClick={handleJumpToday}
              className="ml-1 px-2 py-0.5 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 rounded text-[10px] font-bold border border-emerald-500/30 transition-all"
              title="Jump to today's date"
            >
              Today
            </button>
          </div>

          {/* Preset Selector */}
          <div className="relative flex items-center">
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 hover:border-slate-600 rounded-lg px-2.5 py-1.5 text-xs">
              <Bookmark className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <select
                value={selectedPresetId}
                onChange={(e) => handleSelectPreset(e.target.value)}
                className="bg-transparent text-slate-100 font-medium focus:outline-none cursor-pointer pr-4 appearance-none text-xs"
              >
                <optgroup label="✨ Built-in 16:9 Layouts" className="bg-slate-900 text-slate-200 font-semibold">
                  {HORIZONTAL_BUILTIN_PRESETS.map((p) => (
                    <option key={p.id} value={p.id} className="bg-slate-900 text-slate-100 font-normal">
                      {p.name}
                    </option>
                  ))}
                </optgroup>
                {userPresets.length > 0 && (
                  <optgroup label="💾 My Saved Presets" className="bg-slate-900 text-amber-300 font-semibold">
                    {userPresets.map((p) => (
                      <option key={p.id} value={p.id} className="bg-slate-900 text-slate-100 font-normal">
                        ★ {p.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
              <ChevronDown className="w-3 h-3 text-slate-400 pointer-events-none -ml-3" />
            </div>
          </div>

          {/* Save Preset Button */}
          <button
            onClick={() => setShowSaveModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 rounded-lg text-xs font-semibold transition-all shadow-sm"
            title="Save current horizontal layout coordinates as a reusable preset"
          >
            <Save className="w-3.5 h-3.5 text-indigo-400" />
            <span>Save Preset</span>
          </button>

          {/* Upload Custom Template Image */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageFileChange}
            accept="image/png, image/jpeg, image/webp"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-lg text-xs font-semibold transition-all"
            title="Upload custom 16:9 horizontal background image"
          >
            <Upload className="w-3.5 h-3.5 text-amber-400" />
            <span>Upload Image</span>
          </button>

          {isTemplateLoaded && (
            <button
              onClick={handleResetToDefaultArtwork}
              className="text-[11px] text-slate-400 hover:text-amber-300 px-2 py-1"
              title="Reset to default procedural 16:9 artwork"
            >
              Reset Art
            </button>
          )}

          {/* Toggle Drag Box Highlights */}
          <button
            onClick={() => setShowOutlines(!showOutlines)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
              showOutlines 
                ? 'bg-amber-500/10 text-amber-300 border-amber-500/40' 
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
            title={showOutlines ? 'Click to hide alignment boxes for clean poster preview' : 'Click to show interactive guide boxes'}
          >
            <Move className="w-3.5 h-3.5 text-amber-400" />
            <span>{showOutlines ? 'Guide Boxes: ON' : 'Guides: OFF (Clean View)'}</span>
          </button>

          {/* Copy Image */}
          <button
            onClick={handleCopyToClipboard}
            className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>

          {/* Download 1920x1080 */}
          <button
            onClick={handleDownloadImage}
            className="flex items-center gap-2 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-indigo-600/30"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download HD</span>
          </button>

        </div>
      </div>

      {/* Main Grid: Left Canvas & Right Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Canvas Preview Area (1920 × 1080 Aspect Ratio) */}
        <div className="lg:col-span-8 space-y-3">
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-md flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs px-1">
              <span className="flex items-center gap-1.5 font-medium text-slate-300">
                <Eye className="w-3.5 h-3.5 text-indigo-400" />
                HD 16:9 Horizontal Banner (1920 × 1080 px)
              </span>
              <span className="bg-amber-500/10 text-amber-300 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border border-amber-500/20 flex items-center gap-1">
                <Crosshair className="w-3 h-3 text-amber-400" />
                Drag Any Field Box Directly
              </span>
            </div>

            {/* Canvas Container with Interactive Draggable Overlay */}
            <div 
              ref={containerRef}
              className="relative bg-slate-950 rounded-lg overflow-hidden border border-slate-800 shadow-inner select-none w-full aspect-[16/9]"
            >
              {/* High-Resolution 1920x1080 Canvas */}
              <canvas
                ref={canvasRef}
                className="w-full h-full block"
              />

              {/* Draggable Overlays Layer - 100% transparent interior so Telugu text & values are never obscured */}
              <div className="absolute inset-0 pointer-events-none">
                {Object.keys(templateConfig.fieldPositions).map((rawId) => {
                  const fieldId = rawId as DraggableFieldId;
                  const pos = templateConfig.fieldPositions[fieldId] || DEFAULT_HORIZONTAL_FIELD_POSITIONS[fieldId];
                  const isSelected = selectedFieldId === fieldId;
                  const isDragging = draggingFieldId === fieldId;

                  const leftPct = (pos.x / 1920) * 100;
                  const topPct = (pos.y / 1080) * 100;
                  const isCenter = fieldId === 'dateHeader' || fieldId === 'subHeader';
                  const isVertical = templateConfig.labelValueLayout !== 'horizontal';

                  // Box styling: bounds wrap content cleanly without blocking or slicing text
                  const style: React.CSSProperties = isCenter
                    ? {
                        position: 'absolute',
                        left: `${leftPct}%`,
                        top: `${topPct}%`,
                        width: '42%',
                        height: fieldId === 'dateHeader' ? '4.2%' : '3.6%',
                        transform: 'translate(-50%, -50%)',
                        pointerEvents: 'auto'
                      }
                    : {
                        position: 'absolute',
                        left: `${leftPct}%`,
                        top: `${((pos.y - 14) / 1080) * 100}%`,
                        width: isVertical ? '16%' : '20%',
                        height: isVertical ? '6.8%' : '3.6%',
                        pointerEvents: 'auto'
                      };

                  return (
                    <div
                      key={fieldId}
                      style={style}
                      onMouseDown={(e) => handleOverlayMouseDown(fieldId, e)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFieldId(fieldId);
                      }}
                      className={`group cursor-move transition-all rounded select-none ${
                        isSelected
                          ? 'border-2 border-amber-400 ring-2 ring-amber-400/30 bg-transparent z-30 shadow-lg'
                          : showOutlines
                            ? 'border border-dashed border-amber-400/35 hover:border-amber-400 hover:bg-amber-400/5 z-10'
                            : 'border border-transparent hover:border-amber-400/40 z-10'
                      } ${isDragging ? 'opacity-90 scale-[1.01]' : ''}`}
                    >
                      {/* Floating Coordinate Pill - Positioned strictly ABOVE the bounding box to prevent overlapping text underneath */}
                      <div
                        className={`absolute -top-6 ${
                          isCenter ? 'left-1/2 -translate-x-1/2' : 'left-0'
                        } pointer-events-none whitespace-nowrap transition-all duration-150 z-40 ${
                          isSelected || isDragging
                            ? 'opacity-100 scale-100'
                            : 'opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-950/95 border border-amber-400/70 shadow-xl text-[10px] font-mono text-amber-200">
                          <span className="font-semibold text-white">
                            {FIELD_NAMES[fieldId]?.te || fieldId}
                          </span>
                          <span className="text-amber-400 font-bold">
                            ({pos.x}, {pos.y})
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs px-2 pt-1 text-slate-400">
              <span className="text-[11px]">
                💡 Tip: Drag boxes with mouse or use <strong>Arrow keys</strong> for 1px nudges (<strong>Shift+Arrow</strong> for 5px). Coordinates float above boxes so text is never hidden.
              </span>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleResetAllFields}
                  className="text-amber-400 hover:text-amber-300 text-xs font-semibold flex items-center gap-1"
                  title="Reset coordinates of all 14 fields"
                >
                  <RotateCcw className="w-3 h-3" /> Reset Positions
                </button>
                <button
                  onClick={handleResetAllDefaults}
                  className="text-indigo-400 hover:text-indigo-300 text-xs font-semibold flex items-center gap-1 border-l border-slate-700 pl-3"
                  title="Reset positions, typography, spacing and subheader box styling to default"
                >
                  <RotateCcw className="w-3 h-3" /> Reset All Defaults
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Right Inspector & Configuration Panel */}
        <div className="lg:col-span-4 space-y-5">
          
          {/* Active Field Controller Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                  Active Selected Field
                </span>
                <h4 className="text-sm font-bold text-white capitalize">
                  {selectedFieldId}
                </h4>
              </div>
              <button
                onClick={() => handleResetSingleField(selectedFieldId)}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded text-[11px] font-medium border border-slate-700 transition-colors flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Coordinates & Micro-Nudge */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold text-slate-400">X Position</span>
                  <span className="font-mono text-xs font-bold text-amber-300">
                    {templateConfig.fieldPositions[selectedFieldId]?.x ?? DEFAULT_HORIZONTAL_FIELD_POSITIONS[selectedFieldId]?.x}px
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleNudge(selectedFieldId, -5, 0)} className="flex-1 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-bold rounded">-5</button>
                  <button onClick={() => handleNudge(selectedFieldId, -1, 0)} className="flex-1 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-bold rounded">-1</button>
                  <button onClick={() => handleNudge(selectedFieldId, 1, 0)} className="flex-1 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-bold rounded">+1</button>
                  <button onClick={() => handleNudge(selectedFieldId, 5, 0)} className="flex-1 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-bold rounded">+5</button>
                </div>
              </div>

              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold text-slate-400">Y Position</span>
                  <span className="font-mono text-xs font-bold text-amber-300">
                    {templateConfig.fieldPositions[selectedFieldId]?.y ?? DEFAULT_HORIZONTAL_FIELD_POSITIONS[selectedFieldId]?.y}px
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleNudge(selectedFieldId, 0, -5)} className="flex-1 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-bold rounded">-5</button>
                  <button onClick={() => handleNudge(selectedFieldId, 0, -1)} className="flex-1 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-bold rounded">-1</button>
                  <button onClick={() => handleNudge(selectedFieldId, 0, 1)} className="flex-1 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-bold rounded">+1</button>
                  <button onClick={() => handleNudge(selectedFieldId, 0, 5)} className="flex-1 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-bold rounded">+5</button>
                </div>
              </div>
            </div>

            {/* Quick Field Selector Grid (4 Columns) */}
            <div className="space-y-2 pt-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Jump to Field:
              </span>

              {/* Plaque Header Fields */}
              <div className="grid grid-cols-2 gap-1.5">
                {['dateHeader', 'subHeader'].map((fId) => (
                  <button
                    key={fId}
                    onClick={() => setSelectedFieldId(fId as DraggableFieldId)}
                    className={`px-2 py-1.5 rounded text-xs font-medium border text-left truncate transition-all ${
                      selectedFieldId === fId
                        ? 'bg-indigo-600 border-indigo-400 text-white font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {fId === 'dateHeader' ? '📅 Date Header' : '📜 Subheader'}
                  </button>
                ))}
              </div>

              {/* 4 Columns List */}
              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                {HORIZONTAL_FIELD_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedFieldId(item.id)}
                    className={`flex items-center justify-between px-2 py-1.5 rounded border text-left transition-all ${
                      selectedFieldId === item.id
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <span className="truncate">{item.labelTe}</span>
                    <span className="text-[9px] font-mono text-slate-500">C{item.column}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Typography & Layout Settings Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              16:9 Typography & Spacing
            </h4>

            {/* Layout Direction */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-300 mb-1.5">
                Field Layout Direction:
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setTemplateConfig(p => ({ ...p, labelValueLayout: 'horizontal' }))}
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                    templateConfig.labelValueLayout === 'horizontal'
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ArrowLeftRight className="w-3 h-3" />
                  <span>Inline (Side-by-Side)</span>
                </button>
                <button
                  onClick={() => setTemplateConfig(p => ({ ...p, labelValueLayout: 'vertical' }))}
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                    templateConfig.labelValueLayout === 'vertical'
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ArrowUpDown className="w-3 h-3" />
                  <span>Stacked (Vertical)</span>
                </button>
              </div>
            </div>

            {/* Toggle Labels */}
            <div className="flex items-center justify-between pt-1 pb-1 border-b border-slate-800">
              <div>
                <span className="text-xs font-semibold text-slate-200 block">Show Field Labels</span>
                <span className="text-[10px] text-slate-400">Display labels like "సూర్యోదయం :", "తిథి :"</span>
              </div>
              <button
                onClick={() => setTemplateConfig(p => ({ ...p, showLabels: p.showLabels === false ? true : false }))}
                className={`px-3 py-1 rounded text-xs font-bold border transition-colors ${
                  templateConfig.showLabels !== false
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                }`}
              >
                {templateConfig.showLabels !== false ? 'Labels ON' : 'Values Only'}
              </button>
            </div>

            {/* 1. All Font Sizes (Values, Labels, Subheader, Header) */}
            <div className="space-y-3 pt-1">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                Font Size Controls (px)
              </span>

              {/* Date Header Font Size */}
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-300 font-semibold">Header (Date & Day):</span>
                  <span className="font-mono text-amber-300 font-bold">{templateConfig.dateFontSize || 39}px</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setTemplateConfig(p => ({ ...p, dateFontSize: Math.max(18, (p.dateFontSize || 39) - 1) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Minus className="w-3 h-3" /></button>
                  <input
                    type="range"
                    min="18"
                    max="45"
                    value={templateConfig.dateFontSize || 39}
                    onChange={(e) => setTemplateConfig(p => ({ ...p, dateFontSize: Number(e.target.value) }))}
                    className="flex-1 accent-amber-400 cursor-pointer"
                  />
                  <button onClick={() => setTemplateConfig(p => ({ ...p, dateFontSize: Math.min(45, (p.dateFontSize || 39) + 1) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Plus className="w-3 h-3" /></button>
                </div>
              </div>

              {/* Subheader Font Size */}
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-300 font-semibold">Subheader (Samvatsaram, Masam...):</span>
                  <span className="font-mono text-amber-300 font-bold">{templateConfig.subHeaderFontSize || 22}px</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setTemplateConfig(p => ({ ...p, subHeaderFontSize: Math.max(12, (p.subHeaderFontSize || 22) - 1) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Minus className="w-3 h-3" /></button>
                  <input
                    type="range"
                    min="12"
                    max="32"
                    value={templateConfig.subHeaderFontSize || 22}
                    onChange={(e) => setTemplateConfig(p => ({ ...p, subHeaderFontSize: Number(e.target.value) }))}
                    className="flex-1 accent-amber-400 cursor-pointer"
                  />
                  <button onClick={() => setTemplateConfig(p => ({ ...p, subHeaderFontSize: Math.min(32, (p.subHeaderFontSize || 22) + 1) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Plus className="w-3 h-3" /></button>
                </div>
              </div>

              {/* Labels Font Size */}
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-300 font-semibold">Labels (సూర్యోదయం, తిథి...):</span>
                  <span className="font-mono text-amber-300 font-bold">{templateConfig.labelFontSize || 27}px</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setTemplateConfig(p => ({ ...p, labelFontSize: Math.max(12, (p.labelFontSize || 27) - 1) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Minus className="w-3 h-3" /></button>
                  <input
                    type="range"
                    min="12"
                    max="36"
                    value={templateConfig.labelFontSize || 27}
                    onChange={(e) => setTemplateConfig(p => ({ ...p, labelFontSize: Number(e.target.value) }))}
                    className="flex-1 accent-amber-400 cursor-pointer"
                  />
                  <button onClick={() => setTemplateConfig(p => ({ ...p, labelFontSize: Math.min(36, (p.labelFontSize || 27) + 1) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Plus className="w-3 h-3" /></button>
                </div>
              </div>

              {/* Values Font Size */}
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-300 font-semibold">Values (Dynamic times & names):</span>
                  <span className="font-mono text-amber-300 font-bold">{templateConfig.valueFontSize || 25}px</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setTemplateConfig(p => ({ ...p, valueFontSize: Math.max(12, (p.valueFontSize || 25) - 1) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Minus className="w-3 h-3" /></button>
                  <input
                    type="range"
                    min="12"
                    max="36"
                    value={templateConfig.valueFontSize || 25}
                    onChange={(e) => setTemplateConfig(p => ({ ...p, valueFontSize: Number(e.target.value) }))}
                    className="flex-1 accent-amber-400 cursor-pointer"
                  />
                  <button onClick={() => setTemplateConfig(p => ({ ...p, valueFontSize: Math.min(36, (p.valueFontSize || 25) + 1) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Plus className="w-3 h-3" /></button>
                </div>
              </div>
            </div>

            {/* 2. Spacing Controls (Horizontal and Vertical) */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                Label & Value Spacing
              </span>

              {/* Horizontal Spacing */}
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <ArrowLeftRight className="w-3 h-3 text-indigo-400" /> Horizontal Gap (Inline):
                  </span>
                  <span className="font-mono text-amber-300 font-bold">
                    {(templateConfig.labelValueSpacingX !== undefined ? templateConfig.labelValueSpacingX : 8)}px
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setTemplateConfig(p => ({ ...p, labelValueSpacingX: Math.max(0, (p.labelValueSpacingX !== undefined ? p.labelValueSpacingX : 8) - 1) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Minus className="w-3 h-3" /></button>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    value={templateConfig.labelValueSpacingX !== undefined ? templateConfig.labelValueSpacingX : 8}
                    onChange={(e) => setTemplateConfig(p => ({ ...p, labelValueSpacingX: Number(e.target.value) }))}
                    className="flex-1 accent-amber-400 cursor-pointer"
                  />
                  <button onClick={() => setTemplateConfig(p => ({ ...p, labelValueSpacingX: Math.min(40, (p.labelValueSpacingX !== undefined ? p.labelValueSpacingX : 8) + 1) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Plus className="w-3 h-3" /></button>
                </div>
              </div>

              {/* Vertical Spacing */}
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <ArrowUpDown className="w-3 h-3 text-indigo-400" /> Vertical Gap (Stacked):
                  </span>
                  <span className="font-mono text-amber-300 font-bold">
                    {(templateConfig.labelValueSpacingY !== undefined ? templateConfig.labelValueSpacingY : (templateConfig.labelValueSpacing || 26))}px
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setTemplateConfig(p => ({ ...p, labelValueSpacingY: Math.max(10, ((p.labelValueSpacingY !== undefined ? p.labelValueSpacingY : (p.labelValueSpacing || 33)) - 1)), labelValueSpacing: Math.max(10, ((p.labelValueSpacingY !== undefined ? p.labelValueSpacingY : (p.labelValueSpacing || 33)) - 1)) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Minus className="w-3 h-3" /></button>
                  <input
                    type="range"
                    min="10"
                    max="60"
                    value={templateConfig.labelValueSpacingY !== undefined ? templateConfig.labelValueSpacingY : (templateConfig.labelValueSpacing || 33)}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setTemplateConfig(p => ({ ...p, labelValueSpacingY: v, labelValueSpacing: v }));
                    }}
                    className="flex-1 accent-amber-400 cursor-pointer"
                  />
                  <button onClick={() => setTemplateConfig(p => ({ ...p, labelValueSpacingY: Math.min(60, ((p.labelValueSpacingY !== undefined ? p.labelValueSpacingY : (p.labelValueSpacing || 33)) + 1)), labelValueSpacing: Math.min(60, ((p.labelValueSpacingY !== undefined ? p.labelValueSpacingY : (p.labelValueSpacing || 33)) + 1)) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Plus className="w-3 h-3" /></button>
                </div>
              </div>

              {/* Inter-Value Vertical Spacing (between multi-line values) */}
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <ArrowUpDown className="w-3 h-3 text-amber-400" /> Inter-Value Vertical Spacing:
                  </span>
                  <span className="font-mono text-amber-300 font-bold">
                    {(templateConfig.valueLineSpacing !== undefined ? templateConfig.valueLineSpacing : 30)}px
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setTemplateConfig(p => ({ ...p, valueLineSpacing: Math.max(16, (p.valueLineSpacing !== undefined ? p.valueLineSpacing : 30) - 1) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Minus className="w-3 h-3" /></button>
                  <input
                    type="range"
                    min="16"
                    max="50"
                    value={templateConfig.valueLineSpacing !== undefined ? templateConfig.valueLineSpacing : 30}
                    onChange={(e) => setTemplateConfig(p => ({ ...p, valueLineSpacing: Number(e.target.value) }))}
                    className="flex-1 accent-amber-400 cursor-pointer"
                  />
                  <button onClick={() => setTemplateConfig(p => ({ ...p, valueLineSpacing: Math.min(50, (p.valueLineSpacing !== undefined ? p.valueLineSpacing : 30) + 1) }))} className="p-1 bg-slate-900 hover:bg-slate-800 rounded text-slate-300"><Plus className="w-3 h-3" /></button>
                </div>
                <span className="text-[10px] text-slate-500 block mt-1">
                  Gap between consecutive lines of multi-entry values (e.g., Durmuhurtham, Karanam, Varjyam)
                </span>
              </div>
            </div>

            {/* 3. Subheader Background Box Options */}
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                    Subheader Background Box
                  </span>
                  <span className="text-[10px] text-slate-400">Stylized banner box behind subheader</span>
                </div>
                <button
                  onClick={() => setTemplateConfig(p => ({ ...p, showSubHeaderBox: p.showSubHeaderBox === false ? true : false }))}
                  className={`px-2.5 py-1 rounded text-xs font-bold border transition-colors ${
                    templateConfig.showSubHeaderBox !== false
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  {templateConfig.showSubHeaderBox !== false ? 'Box ON' : 'Box OFF'}
                </button>
              </div>

              {templateConfig.showSubHeaderBox !== false && (
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-3 animate-in fade-in">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-400 mb-1">Box Background</label>
                      <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded border border-slate-800">
                        <input
                          type="color"
                          value={templateConfig.subHeaderBoxBgColor || '#3a080c'}
                          onChange={(e) => setTemplateConfig(p => ({ ...p, subHeaderBoxBgColor: e.target.value }))}
                          className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                        />
                        <span className="font-mono text-[10px] text-slate-300">{templateConfig.subHeaderBoxBgColor || '#3a080c'}</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-400 mb-1">Box Border</label>
                      <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded border border-slate-800">
                        <input
                          type="color"
                          value={templateConfig.subHeaderBoxBorderColor || '#ca8a04'}
                          onChange={(e) => setTemplateConfig(p => ({ ...p, subHeaderBoxBorderColor: e.target.value }))}
                          className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                        />
                        <span className="font-mono text-[10px] text-slate-300">{templateConfig.subHeaderBoxBorderColor || '#ca8a04'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Corner Radius */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-slate-400 font-medium">Corner Radius:</span>
                      <span className="font-mono text-amber-300 font-bold">{templateConfig.subHeaderBoxRadius ?? 14}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="24"
                      value={templateConfig.subHeaderBoxRadius ?? 14}
                      onChange={(e) => setTemplateConfig(p => ({ ...p, subHeaderBoxRadius: Number(e.target.value) }))}
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                  </div>

                  {/* Padding X & Y */}
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <div>
                      <div className="flex justify-between text-slate-400 mb-0.5">
                        <span>Pad X:</span>
                        <span className="text-amber-300 font-mono">{templateConfig.subHeaderBoxPaddingX ?? 24}px</span>
                      </div>
                      <input
                        type="range"
                        min="8"
                        max="40"
                        value={templateConfig.subHeaderBoxPaddingX ?? 24}
                        onChange={(e) => setTemplateConfig(p => ({ ...p, subHeaderBoxPaddingX: Number(e.target.value) }))}
                        className="w-full accent-amber-400 cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-slate-400 mb-0.5">
                        <span>Pad Y:</span>
                        <span className="text-amber-300 font-mono">{templateConfig.subHeaderBoxPaddingY ?? 6}px</span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="16"
                        value={templateConfig.subHeaderBoxPaddingY ?? 6}
                        onChange={(e) => setTemplateConfig(p => ({ ...p, subHeaderBoxPaddingY: Number(e.target.value) }))}
                        className="w-full accent-amber-400 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Text Colors */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                Text Colors
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">Header (Plaque)</label>
                  <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-lg border border-slate-800">
                    <input
                      type="color"
                      value={templateConfig.dateHeaderFontColor || '#ffffff'}
                      onChange={(e) => setTemplateConfig(p => ({ ...p, dateHeaderFontColor: e.target.value }))}
                      className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <span className="font-mono text-[10px] text-slate-300 truncate">{templateConfig.dateHeaderFontColor || '#ffffff'}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">Subheader Text</label>
                  <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-lg border border-slate-800">
                    <input
                      type="color"
                      value={templateConfig.subHeaderFontColor || '#fef08a'}
                      onChange={(e) => setTemplateConfig(p => ({ ...p, subHeaderFontColor: e.target.value }))}
                      className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <span className="font-mono text-[10px] text-slate-300 truncate">{templateConfig.subHeaderFontColor || '#fef08a'}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">Labels Color</label>
                  <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-lg border border-slate-800">
                    <input
                      type="color"
                      value={templateConfig.labelFontColor || '#701414'}
                      onChange={(e) => setTemplateConfig(p => ({ ...p, labelFontColor: e.target.value }))}
                      className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <span className="font-mono text-[10px] text-slate-300 truncate">{templateConfig.labelFontColor || '#701414'}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">Values Color</label>
                  <div className="flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-lg border border-slate-800">
                    <input
                      type="color"
                      value={templateConfig.valueFontColor || '#000000'}
                      onChange={(e) => setTemplateConfig(p => ({ ...p, valueFontColor: e.target.value }))}
                      className="w-5 h-5 rounded cursor-pointer border-0 bg-transparent"
                    />
                    <span className="font-mono text-[10px] text-slate-300 truncate">{templateConfig.valueFontColor || '#000000'}</span>
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Save Preset Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white font-serif">
                  Save 16:9 Preset
                </h3>
              </div>
              <button onClick={() => setShowSaveModal(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNewPreset} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Preset Name</label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Broadcast Setup 1"
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSaveModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newPresetName.trim()}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Preset</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
