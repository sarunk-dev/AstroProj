import React, { useEffect, useRef, useState } from 'react';
import { PanchangamRecord, TemplateConfig, DraggableFieldId, FieldPosition } from '../types';
import { 
  renderPanchangamToCanvas, 
  exportCanvasAsDataURL, 
  getTemplateImage, 
  setCachedTemplateImage 
} from '../utils/canvasRenderer';
import { FIELD_METADATA, DEFAULT_FIELD_POSITIONS } from '../data/samplePanchangam';
import { 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  Copy, 
  RotateCcw, 
  Check, 
  Share2,
  Calendar,
  Sparkles,
  Eye,
  Move,
  GripVertical,
  Crosshair,
  Palette,
  Plus,
  Minus,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  Sliders,
  Type,
  ArrowUpDown,
  ArrowLeftRight,
  Maximize2,
  Minimize2,
  MapPin,
  Bookmark,
  Lock,
  Unlock,
  ShieldCheck
} from 'lucide-react';
import {
  PRESET_LOCATIONS,
  PanchangLocation,
  TELUGU_GREGORIAN_MONTHS
} from '../utils/panchangCalculations';
import { PresetManager } from './PresetManager';

interface PosterCanvasEditorProps {
  records: PanchangamRecord[];
  setRecords: React.Dispatch<React.SetStateAction<PanchangamRecord[]>>;
  selectedIndex: number;
  setSelectedIndex: (idx: number) => void;
  templateConfig: TemplateConfig;
  setTemplateConfig: React.Dispatch<React.SetStateAction<TemplateConfig>>;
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

export const PosterCanvasEditor: React.FC<PosterCanvasEditorProps> = ({
  records,
  setRecords,
  selectedIndex,
  setSelectedIndex,
  templateConfig,
  setTemplateConfig,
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
  const [autoNotification, setAutoNotification] = useState<string | null>(null);
  const [selectedFieldId, setSelectedFieldId] = useState<DraggableFieldId>('tithi');
  const [draggingFieldId, setDraggingFieldId] = useState<DraggableFieldId | null>(null);
  const [dragStart, setDragStart] = useState<{
    mouseX: number;
    mouseY: number;
    initialX: number;
    initialY: number;
  } | null>(null);

  // Position locking state - defaults to true (locked standard defaults)
  const [isPositionsLocked, setIsPositionsLocked] = useState<boolean>(true);
  const [lockToast, setLockToast] = useState<string | null>(null);

  const [showOutlines, setShowOutlines] = useState<boolean>(true);
  const [activeTabSection, setActiveTabSection] = useState<'positions' | 'typography'>('positions');

  // Base Template.png state
  const [templateImage, setTemplateImage] = useState<HTMLImageElement | null>(null);
  const [isTemplateLoaded, setIsTemplateLoaded] = useState<boolean>(false);
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);

  // Lock current field positions as standard default
  const handleLockAsStandardDefault = () => {
    setIsPositionsLocked(true);
    try {
      localStorage.setItem('panchangam_field_positions_v2', JSON.stringify(templateConfig.fieldPositions));
      localStorage.setItem('panchangam_field_positions', JSON.stringify(templateConfig.fieldPositions));
    } catch {}
    setLockToast('🔒 15 Field coordinates locked as standard default!');
    setTimeout(() => setLockToast(null), 3500);
  };

  const currentRecord = records[selectedIndex] || records[0];

  // Apply a selected preset to the current canvas template config
  const handleApplyPreset = (configUpdates: Partial<TemplateConfig>) => {
    setTemplateConfig(prev => ({
      ...prev,
      ...configUpdates,
      fieldPositions: configUpdates.fieldPositions 
        ? { ...configUpdates.fieldPositions }
        : prev.fieldPositions
    }));
  };

  // Load Template.png into Image object
  const loadTemplateImage = (imageUrl: string) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setTemplateImage(img);
      setCachedTemplateImage(img);
      setIsTemplateLoaded(true);
      if (canvasRef.current && currentRecord) {
        renderPanchangamToCanvas(canvasRef.current, currentRecord, templateConfig, img);
      }
    };
    img.onerror = () => {
      // If /Template.png not yet placed on server, fallback gracefully
      setIsTemplateLoaded(false);
    };
    img.src = imageUrl;
  };

  // On mount: check local storage or server for Template.png
  useEffect(() => {
    try {
      const savedPng = localStorage.getItem('panchangam_template_png');
      if (savedPng) {
        loadTemplateImage(savedPng);
        return;
      }
    } catch {}

    const targetUrl = templateConfig.bgImageUrl || '/template/Template.png';
    loadTemplateImage(targetUrl);
  }, []);

  // Process user-uploaded or dropped Template.png
  const processTemplateFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, WebP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (!dataUrl) return;

      const img = new Image();
      img.onload = () => {
        setTemplateImage(img);
        setCachedTemplateImage(img);
        setIsTemplateLoaded(true);
        setTemplateConfig((prev) => ({ ...prev, bgImageUrl: dataUrl }));

        try {
          localStorage.setItem('panchangam_template_png', dataUrl);
        } catch {}

        // Persist to server public/Template.png
        fetch('/api/upload-template', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dataUrl })
        }).catch((err) => console.log('Template server sync notice:', err));

        if (canvasRef.current && currentRecord) {
          renderPanchangamToCanvas(canvasRef.current, currentRecord, templateConfig, img);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processTemplateFile(file);
    }
  };

  const notifyAutoCalc = (msg: string) => {
    setAutoNotification(msg);
    setTimeout(() => setAutoNotification(null), 4000);
  };

  const handleMonthChange = (newMonth: number) => {
    onAutoGenerateMonth(calcYear, newMonth, calcLocation, 1);
    notifyAutoCalc(`Auto-calculated ${TELUGU_GREGORIAN_MONTHS[newMonth - 1]} ${calcYear} (${calcLocation.name})`);
  };

  const handleYearChange = (newYear: number) => {
    if (isNaN(newYear) || newYear < 1900 || newYear > 2100) return;
    onAutoGenerateMonth(newYear, calcMonth, calcLocation, 1);
    notifyAutoCalc(`Auto-calculated ${TELUGU_GREGORIAN_MONTHS[calcMonth - 1]} ${newYear} (${calcLocation.name})`);
  };

  const handleLocationChange = (locName: string) => {
    const loc = PRESET_LOCATIONS.find((l) => l.name === locName);
    if (!loc) return;
    onAutoGenerateMonth(calcYear, calcMonth, loc, selectedIndex + 1);
    notifyAutoCalc(`Recalculated Panchangam for ${loc.name}`);
  };

  const handleJumpToday = () => {
    const now = new Date();
    onAutoGenerateMonth(now.getFullYear(), now.getMonth() + 1, calcLocation, now.getDate());
    notifyAutoCalc(`Loaded today's Panchangam (${now.toISOString().split('T')[0]})`);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processTemplateFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggingOver(false);
  };

  // Re-render Canvas whenever record, templateConfig, or templateImage changes (and once Ramaraja font loads)
  useEffect(() => {
    if (canvasRef.current && currentRecord) {
      renderPanchangamToCanvas(canvasRef.current, currentRecord, templateConfig, templateImage);
    }
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts) {
      Promise.all([
        document.fonts.load('700 34px "Ramaraja"'),
        document.fonts.ready
      ])
        .then(() => {
          if (!cancelled && canvasRef.current && currentRecord) {
            renderPanchangamToCanvas(canvasRef.current, currentRecord, templateConfig, templateImage);
          }
        })
        .catch(() => {});
    }
    return () => {
      cancelled = true;
    };
  }, [currentRecord, templateConfig, templateImage]);

  // Global mouse & touch listeners for real-time box dragging
  useEffect(() => {
    if (!draggingFieldId || !dragStart || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const canvasW = templateConfig.width || 900;
    const canvasH = templateConfig.height || 1350;
    const scale = rect.width / canvasW;

    const handlePointerMove = (clientX: number, clientY: number) => {
      const deltaX = (clientX - dragStart.mouseX) / scale;
      const deltaY = (clientY - dragStart.mouseY) / scale;

      const newX = Math.round(Math.max(10, Math.min(canvasW - 10, dragStart.initialX + deltaX)));
      const newY = Math.round(Math.max(10, Math.min(canvasH - 10, dragStart.initialY + deltaY)));

      setTemplateConfig((prev) => {
        const updatedPositions = {
          ...prev.fieldPositions,
          [draggingFieldId]: { x: newX, y: newY }
        };
        try {
          localStorage.setItem('panchangam_field_positions', JSON.stringify(updatedPositions));
        } catch {}
        return {
          ...prev,
          fieldPositions: updatedPositions
        };
      });
    };

    const onMouseMove = (e: MouseEvent) => {
      handlePointerMove(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onPointerUp = () => {
      setDraggingFieldId(null);
      setDragStart(null);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onPointerUp);
    window.addEventListener('touchmove', onTouchMove);
    window.addEventListener('touchend', onPointerUp);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onPointerUp);
    };
  }, [draggingFieldId, dragStart, setTemplateConfig]);

  // Keyboard navigation: Micro-nudge selected field using arrow keys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedFieldId) return;
      const targetTag = (e.target as HTMLElement)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') return;

      const step = e.shiftKey ? 5 : 1;
      let dx = 0;
      let dy = 0;

      if (e.key === 'ArrowLeft') dx = -step;
      else if (e.key === 'ArrowRight') dx = step;
      else if (e.key === 'ArrowUp') dy = -step;
      else if (e.key === 'ArrowDown') dy = step;
      else return;

      e.preventDefault();
      setTemplateConfig((prev) => {
        const canvasW = prev.width || 900;
        const canvasH = prev.height || 1350;
        const currentPos = prev.fieldPositions[selectedFieldId] || DEFAULT_FIELD_POSITIONS[selectedFieldId];
        const newX = Math.round(Math.max(10, Math.min(canvasW - 10, currentPos.x + dx)));
        const newY = Math.round(Math.max(10, Math.min(canvasH - 10, currentPos.y + dy)));

        const updatedPositions = {
          ...prev.fieldPositions,
          [selectedFieldId]: { x: newX, y: newY }
        };
        try {
          localStorage.setItem('panchangam_field_positions', JSON.stringify(updatedPositions));
        } catch {}
        return {
          ...prev,
          fieldPositions: updatedPositions
        };
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedFieldId, setTemplateConfig]);

  // Pointer drag start handlers
  const handleFieldMouseDown = (e: React.MouseEvent, fieldId: DraggableFieldId) => {
    e.stopPropagation();
    e.preventDefault();
    setSelectedFieldId(fieldId);

    if (isPositionsLocked) {
      setLockToast('🔒 Coordinates are locked as standard default. Toggle "Locked" above if you wish to drag.');
      setTimeout(() => setLockToast(null), 3000);
      return;
    }

    setDraggingFieldId(fieldId);

    const pos = templateConfig.fieldPositions[fieldId] || DEFAULT_FIELD_POSITIONS[fieldId];
    setDragStart({
      mouseX: e.clientX,
      mouseY: e.clientY,
      initialX: pos.x,
      initialY: pos.y
    });
  };

  const handleFieldTouchStart = (e: React.TouchEvent, fieldId: DraggableFieldId) => {
    e.stopPropagation();
    if (e.touches.length !== 1) return;
    setSelectedFieldId(fieldId);

    if (isPositionsLocked) {
      setLockToast('🔒 Coordinates are locked as standard default. Tap "Locked" above if you wish to drag.');
      setTimeout(() => setLockToast(null), 3000);
      return;
    }

    setDraggingFieldId(fieldId);

    const pos = templateConfig.fieldPositions[fieldId] || DEFAULT_FIELD_POSITIONS[fieldId];
    setDragStart({
      mouseX: e.touches[0].clientX,
      mouseY: e.touches[0].clientY,
      initialX: pos.x,
      initialY: pos.y
    });
  };

  // Nudge coordinate by delta amount
  const handleNudge = (fieldId: DraggableFieldId, axis: 'x' | 'y', delta: number) => {
    setTemplateConfig((prev) => {
      const cur = prev.fieldPositions[fieldId] || DEFAULT_FIELD_POSITIONS[fieldId];
      const newPos: FieldPosition = {
        x: axis === 'x' ? cur.x + delta : cur.x,
        y: axis === 'y' ? cur.y + delta : cur.y
      };
      const updated = {
        ...prev,
        fieldPositions: {
          ...prev.fieldPositions,
          [fieldId]: newPos
        }
      };
      try {
        localStorage.setItem('panchangam_field_positions_v2', JSON.stringify(updated.fieldPositions));
        localStorage.setItem('panchangam_field_positions', JSON.stringify(updated.fieldPositions));
      } catch {}
      return updated;
    });
  };

  // Direct coordinate input change
  const handleCoordinateChange = (fieldId: DraggableFieldId, axis: 'x' | 'y', value: number) => {
    if (isNaN(value)) return;
    setTemplateConfig((prev) => {
      const cur = prev.fieldPositions[fieldId] || DEFAULT_FIELD_POSITIONS[fieldId];
      const newPos: FieldPosition = {
        x: axis === 'x' ? value : cur.x,
        y: axis === 'y' ? value : cur.y
      };
      const updated = {
        ...prev,
        fieldPositions: {
          ...prev.fieldPositions,
          [fieldId]: newPos
        }
      };
      try {
        localStorage.setItem('panchangam_field_positions_v2', JSON.stringify(updated.fieldPositions));
        localStorage.setItem('panchangam_field_positions', JSON.stringify(updated.fieldPositions));
      } catch {}
      return updated;
    });
  };

  // Reset a single field to default
  const handleResetSingleField = (fieldId: DraggableFieldId) => {
    setTemplateConfig((prev) => {
      const updated = {
        ...prev,
        fieldPositions: {
          ...prev.fieldPositions,
          [fieldId]: { ...DEFAULT_FIELD_POSITIONS[fieldId] }
        }
      };
      try {
        localStorage.setItem('panchangam_field_positions_v2', JSON.stringify(updated.fieldPositions));
        localStorage.setItem('panchangam_field_positions', JSON.stringify(updated.fieldPositions));
      } catch {}
      return updated;
    });
  };

  // Helper to persist template options
  const updateTemplateConfig = (updater: (prev: TemplateConfig) => TemplateConfig) => {
    setTemplateConfig((prev) => {
      const next = updater(prev);
      try {
        const toSave = {
          labelValueSpacing: next.labelValueSpacing,
          labelValueLayout: next.labelValueLayout,
          showLabels: next.showLabels,
          hideDatePillMask: next.hideDatePillMask,
          labelFontColor: next.labelFontColor,
          valueFontColor: next.valueFontColor,
          labelFontSize: next.labelFontSize,
          valueFontSize: next.valueFontSize,
          dateFontSize: next.dateFontSize,
          subHeaderFontSize: next.subHeaderFontSize,
          subHeaderFontColor: next.subHeaderFontColor,
          dateHeaderFontColor: next.dateHeaderFontColor
        };
        localStorage.setItem('panchangam_template_settings_v2', JSON.stringify(toSave));
        localStorage.setItem('panchangam_template_settings', JSON.stringify(toSave));
      } catch {}
      return next;
    });
  };

  // Nudge label-value spacing by delta
  const handleSpacingNudge = (delta: number) => {
    updateTemplateConfig((prev) => ({
      ...prev,
      labelValueSpacing: Math.max(0, Math.min(80, (prev.labelValueSpacing ?? 36) + delta))
    }));
  };

  // Set label-value spacing to explicit number
  const handleSpacingSet = (val: number) => {
    if (isNaN(val)) return;
    updateTemplateConfig((prev) => ({
      ...prev,
      labelValueSpacing: Math.max(0, Math.min(80, val))
    }));
  };

  // Change layout orientation (stacked vertical vs inline horizontal)
  const handleLayoutChange = (layout: 'vertical' | 'horizontal') => {
    updateTemplateConfig((prev) => ({
      ...prev,
      labelValueLayout: layout,
      labelValueSpacing: layout === 'horizontal' && (prev.labelValueSpacing ?? 36) === 36 ? 12 : (prev.labelValueSpacing ?? 36)
    }));
  };

  // Reset all 15 fields to standard default locked positions
  const handleResetAllFields = () => {
    setTemplateConfig((prev) => {
      const updated = {
        ...prev,
        fieldPositions: { ...DEFAULT_FIELD_POSITIONS }
      };
      try {
        localStorage.setItem('panchangam_field_positions_v2', JSON.stringify(DEFAULT_FIELD_POSITIONS));
        localStorage.setItem('panchangam_field_positions', JSON.stringify(DEFAULT_FIELD_POSITIONS));
      } catch {}
      return updated;
    });
    setIsPositionsLocked(true);
    setLockToast('🔒 Reset all 15 fields to Standard Default (Locked)!');
    setTimeout(() => setLockToast(null), 3500);
  };

  // Reset template image
  const handleResetTemplateImage = () => {
    try {
      localStorage.removeItem('panchangam_template_png');
    } catch {}
    setTemplateImage(null);
    setCachedTemplateImage(null);
    setIsTemplateLoaded(false);
    setTemplateConfig(prev => ({ ...prev, bgImageUrl: '/Template.png' }));
    loadTemplateImage('/Template.png');
  };

  // Download Single Image
  const handleDownload = () => {
    if (!canvasRef.current) return;
    const dataUrl = exportCanvasAsDataURL(canvasRef.current, 'image/png');
    const link = document.createElement('a');
    const safeDate = (currentRecord?.date || 'panchangam').replace(/[/\\?%*:|"<>]/g, '_');
    link.download = `Panchangam_${safeDate}.png`;
    link.href = dataUrl;
    link.click();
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
        setTimeout(() => setCopied(false), 2500);
      }, 'image/png');
    } catch (err) {
      console.error('Clipboard copy failed:', err);
    }
  };

  if (!currentRecord) {
    return (
      <div className="p-8 text-center text-slate-400">
        No records found. Please add a date in the Data Table.
      </div>
    );
  }

  const selectedMeta = FIELD_METADATA.find(f => f.id === selectedFieldId) || FIELD_METADATA[0];
  const selectedPos = templateConfig.fieldPositions[selectedFieldId] || DEFAULT_FIELD_POSITIONS[selectedFieldId];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      
      {/* Hidden File Input for Template.png */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Auto Calculation Status Notification */}
      {autoNotification && (
        <div className="mb-4 bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 px-4 py-3 rounded-xl text-xs flex items-center justify-between gap-3 shadow-lg animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-medium">{autoNotification}</span>
          </div>
          <button 
            onClick={() => setAutoNotification(null)} 
            className="text-emerald-400 hover:text-white px-2 py-0.5 rounded hover:bg-emerald-900/50 text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Position Lock / Unlock Toast Notification */}
      {lockToast && (
        <div className="mb-4 bg-indigo-950/90 border border-indigo-500/50 text-indigo-200 px-4 py-3 rounded-xl text-xs flex items-center justify-between gap-3 shadow-lg animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-medium">{lockToast}</span>
          </div>
          <button 
            onClick={() => setLockToast(null)} 
            className="text-indigo-400 hover:text-white px-2 py-0.5 rounded hover:bg-indigo-900/50 text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Base Template.png Status & Drop Banner */}
      <div className="mb-4">
        {isTemplateLoaded ? (
          <div className="bg-emerald-950/40 border border-emerald-500/30 rounded-xl p-3 px-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <span className="text-xs font-bold text-emerald-200">
                  Base Template: Template.png Active
                </span>
                <span className="text-[11px] text-emerald-400/80 ml-2 hidden sm:inline">
                  • 1080 × 1620 HD Canvas • Text field blocks placed directly on top
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1 bg-emerald-900/50 hover:bg-emerald-800 text-emerald-200 rounded text-xs font-medium border border-emerald-700/50 transition-colors flex items-center gap-1.5"
                title="Change or upload a new Template.png"
              >
                <Upload className="w-3 h-3" />
                Change Template.png
              </button>
              <button
                onClick={handleResetTemplateImage}
                className="px-2 py-1 text-slate-400 hover:text-slate-200 text-xs transition-colors"
                title="Reset template"
              >
                Reset
              </button>
            </div>
          </div>
        ) : (
          <div 
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
              isDraggingOver 
                ? 'border-indigo-400 bg-indigo-500/10 scale-[1.01]' 
                : 'border-amber-500/40 hover:border-amber-400 bg-amber-500/5 hover:bg-amber-500/10'
            }`}
          >
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <div className="p-2.5 bg-amber-500/10 rounded-full text-amber-400 border border-amber-500/20">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-amber-200 flex items-center gap-2">
                  <span>Load Your "Template.png" Base Template</span>
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-mono">
                    Required
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Click to select <strong className="text-amber-300">Template.png</strong> or drag & drop it here. Text blocks will be rendered directly on top of your PNG.
                </div>
              </div>
              <button
                type="button"
                className="mt-2 sm:mt-0 sm:ml-auto px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs transition-all shadow-sm"
              >
                Select Template.png
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Top Controller Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 mb-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        
        {/* Date Navigator */}
        <div className="flex items-center gap-2">
          <button
            disabled={selectedIndex === 0}
            onClick={() => setSelectedIndex(selectedIndex - 1)}
            className="p-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-lg transition-all border border-slate-700"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 bg-slate-950 px-3.5 py-1.5 rounded-lg border border-slate-800">
            <Calendar className="w-4 h-4 text-indigo-400" />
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
          
          {/* Preset Switcher & Saver */}
          <PresetManager templateConfig={templateConfig} onApplyPreset={handleApplyPreset} />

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

          {/* Toggle Drag Box Outlines */}
          <button
            onClick={() => setShowOutlines(!showOutlines)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
              showOutlines 
                ? 'bg-amber-500/10 text-amber-300 border-amber-500/40 shadow-sm' 
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
            title="Toggle Draggable Text Box Highlights"
          >
            <Move className="w-3.5 h-3.5 text-amber-400" />
            <span>{showOutlines ? 'Boxes: ON' : 'Boxes: OFF'}</span>
          </button>

          {/* Lock / Unlock Positions Toggle */}
          <button
            onClick={() => {
              const nextState = !isPositionsLocked;
              setIsPositionsLocked(nextState);
              if (nextState) {
                try {
                  localStorage.setItem('panchangam_field_positions_v2', JSON.stringify(templateConfig.fieldPositions));
                  localStorage.setItem('panchangam_field_positions', JSON.stringify(templateConfig.fieldPositions));
                } catch {}
              }
              setLockToast(nextState ? '🔒 Coordinates locked as standard default. Boxes protected from accidental movement.' : '🔓 Unlocked: You can now freely drag boxes.');
              setTimeout(() => setLockToast(null), 3000);
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
              isPositionsLocked 
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 shadow-sm' 
                : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
            }`}
            title={isPositionsLocked ? 'Coordinates are locked as standard default (Click to unlock)' : 'Coordinates are unlocked for dragging (Click to lock)'}
          >
            {isPositionsLocked ? (
              <>
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>Locked (Default)</span>
              </>
            ) : (
              <>
                <Unlock className="w-3.5 h-3.5 text-amber-400" />
                <span>Unlocked</span>
              </>
            )}
          </button>

          {/* Reset All Fields */}
          <button
            onClick={handleResetAllFields}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs font-medium transition-all"
            title="Reset all 15 text field boxes to standard default positions"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
            Reset Default
          </button>

          {/* Copy Image */}
          <button
            onClick={handleCopyToClipboard}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied!' : 'Copy Image'}
          </button>

          {/* Download HD PNG */}
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-all shadow-sm shadow-indigo-600/20"
          >
            <Download className="w-3.5 h-3.5" />
            Download HD PNG
          </button>

          {/* Post to Social */}
          <button
            onClick={() => onOpenSocialModal(currentRecord)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold rounded-lg text-xs transition-all shadow-sm shadow-amber-500/20"
          >
            <Share2 className="w-3.5 h-3.5" />
            Post to FB / Instagram
          </button>
        </div>

      </div>

      {/* Main Grid: Left Canvas Preview with Interactive Drag Layer, Right Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Poster Canvas Preview Column */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm relative max-w-full overflow-hidden w-full">
            
            <div className="text-xs text-slate-400 mb-3 flex items-center justify-between px-1">
              <span className="flex items-center gap-1.5 font-medium text-slate-300">
                <Eye className="w-3.5 h-3.5 text-indigo-400" />
                HD Poster Canvas (900 × 1350 px)
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border flex items-center gap-1 ${
                isPositionsLocked 
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/20'
              }`}>
                {isPositionsLocked ? (
                  <>
                    <Lock className="w-3 h-3 text-emerald-400" />
                    Standard Default (Locked)
                  </>
                ) : (
                  <>
                    <Crosshair className="w-3 h-3 text-amber-400" />
                    Drag Any Text Box Directly
                  </>
                )}
              </span>
            </div>

            {/* Canvas Container with Interactive Draggable Overlay */}
            <div 
              ref={containerRef}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`relative bg-slate-950 rounded-lg overflow-hidden border shadow-inner flex items-center justify-center p-2 select-none transition-colors ${
                isDraggingOver ? 'border-indigo-400 bg-indigo-950/30' : 'border-slate-800'
              }`}
            >
              <div className="relative w-full max-w-[480px]">
                
                {/* Real High-Resolution 900x1350 HTML5 Canvas */}
                <canvas
                  ref={canvasRef}
                  className="w-full h-auto block rounded shadow-2xl"
                />

                {/* Draggable Overlays Layer */}
                <div className="absolute inset-0 pointer-events-none">
                  {FIELD_METADATA.map((meta) => {
                    const pos = templateConfig.fieldPositions[meta.id] || DEFAULT_FIELD_POSITIONS[meta.id];
                    const isSelected = selectedFieldId === meta.id;
                    const isDragging = draggingFieldId === meta.id;

                    const canvasW = templateConfig.width || 900;
                    const canvasH = templateConfig.height || 1350;

                    // Compute relative percentage positions on 900x1350 frame
                    const isCenter = meta.align === 'center';
                    const spacing = templateConfig.labelValueSpacing !== undefined ? templateConfig.labelValueSpacing : 36;
                    const isHorizontal = templateConfig.labelValueLayout === 'horizontal';
                    const showLabels = templateConfig.showLabels !== false;

                    // Detect edge-case line count on current record
                    let lineCount = 1;
                    if (currentRecord) {
                      if (meta.id === 'nakshatram') {
                        lineCount = currentRecord.nakshatramList?.length || (currentRecord.nakshatram?.includes(',') ? 2 : 1);
                      } else if (meta.id === 'yogam') {
                        lineCount = currentRecord.yogamList?.length || (currentRecord.yogam?.includes(',') ? 2 : 1);
                      } else if (meta.id === 'karanam') {
                        lineCount = currentRecord.karanamList?.length || (currentRecord.karanam?.includes(',') ? currentRecord.karanam.split(',').length : 1);
                      } else if (meta.id === 'durmuhurtham') {
                        lineCount = currentRecord.durmuhurthamList?.length || (currentRecord.durmuhurtham?.includes(',') ? 2 : 1);
                      } else if (meta.id === 'varjyam') {
                        lineCount = currentRecord.varjyamList?.length || (currentRecord.varjyam?.includes(',') ? 2 : 1);
                      } else if (meta.id === 'tithi') {
                        lineCount = 1; // Tithi is always 1 line only
                      }
                    }

                    let effectiveWidth = meta.width;
                    let effectiveHeight = meta.height;
                    let yOffset = 0;

                    if (!isCenter) {
                      if (!showLabels) {
                        if (lineCount >= 3) {
                          effectiveHeight = 72;
                          yOffset = -24;
                        } else if (lineCount === 2) {
                          effectiveHeight = 50;
                          yOffset = -13;
                        } else {
                          effectiveHeight = 32;
                          yOffset = 0;
                        }
                        effectiveWidth = 240;
                      } else if (isHorizontal) {
                        effectiveHeight = lineCount >= 2 ? 56 : 36;
                        effectiveWidth = meta.width + 60 + spacing;
                        yOffset = lineCount >= 2 ? -5 : 0;
                      } else {
                        // vertical layout: height adjusts with gap & multi-lines
                        if (lineCount >= 3) {
                          effectiveHeight = Math.max(76, meta.height + (spacing - 36) + 38);
                          yOffset = -15;
                        } else if (lineCount === 2) {
                          effectiveHeight = Math.max(56, meta.height + (spacing - 36) + 22);
                          yOffset = -9;
                        } else {
                          effectiveHeight = Math.max(36, meta.height + (spacing - 36));
                          yOffset = 0;
                        }
                      }
                    }

                    const leftPct = (pos.x / canvasW) * 100;
                    const topPct = ((pos.y + yOffset) / canvasH) * 100;
                    const widthPct = (effectiveWidth / canvasW) * 100;
                    const heightPct = (effectiveHeight / canvasH) * 100;

                    const style: React.CSSProperties = {
                      position: 'absolute',
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      width: `${widthPct}%`,
                      height: `${heightPct}%`,
                      transform: isCenter ? 'translate(-50%, -50%)' : 'translate(0, -22%)',
                      pointerEvents: 'auto',
                      touchAction: 'none'
                    };

                    return (
                      <div
                        key={meta.id}
                        style={style}
                        onMouseDown={(e) => handleFieldMouseDown(e, meta.id)}
                        onTouchStart={(e) => handleFieldTouchStart(e, meta.id)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFieldId(meta.id);
                        }}
                        className={`group cursor-grab active:cursor-grabbing rounded transition-all duration-75 select-none ${
                          isDragging
                            ? 'border-2 border-amber-400 bg-amber-400/20 shadow-lg shadow-amber-500/30 z-30 ring-2 ring-amber-300'
                            : isSelected
                            ? 'border-2 border-indigo-400 bg-indigo-500/20 shadow-md z-20'
                            : showOutlines
                            ? 'border border-dashed border-amber-400/50 hover:border-amber-400 hover:bg-amber-400/10 z-10'
                            : 'hover:border hover:border-amber-400/70 hover:bg-amber-400/10 z-10'
                        }`}
                        title={`Drag to reposition ${meta.labelEn} (${meta.labelTe})`}
                      >
                        {/* Drag Handle & Label Pill */}
                        <div
                          className={`absolute -top-5 left-0 flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-sans font-bold shadow transition-opacity ${
                            isDragging
                              ? 'bg-amber-400 text-slate-950 opacity-100 z-40'
                              : isSelected
                              ? 'bg-indigo-600 text-white opacity-100 z-30'
                              : 'bg-slate-900/90 text-amber-300 border border-slate-700 opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          <GripVertical className="w-2.5 h-2.5" />
                          <span>{meta.labelTe}</span>
                          {isDragging && (
                            <span className="font-mono text-[8px] bg-black/30 text-white px-1 rounded ml-1">
                              {pos.x},{pos.y}
                            </span>
                          )}
                        </div>

                        {/* Corner Dots when Selected */}
                        {isSelected && (
                          <>
                            <span className="absolute -top-1 -left-1 w-2 h-2 rounded-full bg-indigo-400 border border-white" />
                            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-indigo-400 border border-white" />
                            <span className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-indigo-400 border border-white" />
                            <span className="absolute -bottom-1 -right-1 w-2 h-2 rounded-full bg-indigo-400 border border-white" />
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>

              </div>
            </div>

            {/* Quick Helper Tip */}
            <div className="mt-3 text-[11px] text-slate-400 bg-slate-950/80 px-3 py-2 rounded-lg border border-slate-800/80 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-300">
                <Move className="w-3.5 h-3.5 text-amber-400" />
                <span>Drag any box on top of Template.png to reposition independently.</span>
              </span>
              <span className="text-slate-400 font-mono text-[10px]">
                ⌨️ Arrow keys: 1px micro-nudge (Shift + Arrow: 5px)
              </span>
            </div>

          </div>
        </div>

        {/* Right Settings / Independent Text Box Inspector Panel */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Selected Day Summary Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-200 font-serif mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Selected Day Summary ({currentRecord.displayDate})
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 bg-slate-950/80 p-3.5 rounded-lg border border-slate-800">
              <div>
                <span className="text-slate-500">Sunrise:</span> <span className="font-medium text-slate-200">{currentRecord.sunrise}</span>
              </div>
              <div>
                <span className="text-slate-500">Sunset:</span> <span className="font-medium text-slate-200">{currentRecord.sunset}</span>
              </div>
              <div>
                <span className="text-slate-500">Tithi:</span> <span className="font-medium text-amber-300">{currentRecord.tithi}</span>
              </div>
              <div>
                <span className="text-slate-500">Nakshatram:</span> <span className="font-medium text-amber-300">{currentRecord.nakshatram}</span>
              </div>
              <div>
                <span className="text-slate-500">Rahu Kalam:</span> <span className="font-medium text-slate-200">{currentRecord.rahuKalam}</span>
              </div>
              <div>
                <span className="text-slate-500">Gulika Kalam:</span> <span className="font-medium text-slate-200">{currentRecord.gulikaKalam}</span>
              </div>
            </div>
          </div>

          {/* Quick Presets Manager Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <div className="text-xs font-bold text-white">Layout & Position Presets</div>
                <div className="text-[11px] text-slate-400">Save custom setups or switch instantly</div>
              </div>
            </div>
            <PresetManager templateConfig={templateConfig} onApplyPreset={handleApplyPreset} />
          </div>

          {/* Independent Text Box Inspector */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-5">
            
            {/* Header Tabs: Positions vs Typography */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTabSection('positions')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTabSection === 'positions'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Move className="w-3.5 h-3.5 text-amber-300" />
                  Independent Field Boxes
                </button>
                <button
                  onClick={() => setActiveTabSection('typography')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    activeTabSection === 'typography'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Palette className="w-3.5 h-3.5 text-indigo-300" />
                  Styling & Labels
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleLockAsStandardDefault}
                  className="text-[11px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded hover:bg-emerald-500/20 flex items-center gap-1 transition-colors font-semibold shadow-sm"
                  title="Lock current coordinates permanently as standard default"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Lock Standard Default
                </button>
                <button
                  onClick={handleResetAllFields}
                  className="text-[11px] text-slate-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
                  title="Reset all positions to standard default"
                >
                  <RotateCcw className="w-3 h-3" /> Reset Default
                </button>
              </div>
            </div>

            {/* TAB 1: Independent Field Box Controller */}
            {activeTabSection === 'positions' && (
              <div className="space-y-4">
                
                {/* Active Selected Field Card */}
                <div className="bg-slate-950 p-4 rounded-xl border border-indigo-500/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">
                        Selected Field
                      </div>
                      <div className="text-sm font-bold text-white flex items-center gap-2 mt-0.5">
                        <span>{selectedMeta.labelTe}</span>
                        <span className="text-xs font-normal text-slate-400">({selectedMeta.labelEn})</span>
                      </div>
                      {/* Edge Case Multi-line Indicator */}
                      {(() => {
                        let count = 1;
                        if (selectedFieldId === 'nakshatram') count = currentRecord?.nakshatramList?.length || (currentRecord?.nakshatram?.includes(',') ? 2 : 1);
                        else if (selectedFieldId === 'yogam') count = currentRecord?.yogamList?.length || (currentRecord?.yogam?.includes(',') ? 2 : 1);
                        else if (selectedFieldId === 'karanam') count = currentRecord?.karanamList?.length || (currentRecord?.karanam?.includes(',') ? currentRecord.karanam.split(',').length : 1);
                        else if (selectedFieldId === 'durmuhurtham') count = currentRecord?.durmuhurthamList?.length || (currentRecord?.durmuhurtham?.includes(',') ? 2 : 1);
                        else if (selectedFieldId === 'varjyam') count = currentRecord?.varjyamList?.length || (currentRecord?.varjyam?.includes(',') ? 2 : 1);
                        else if (selectedFieldId === 'tithi') count = 1;

                        if (count > 1) {
                          return (
                            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-md">
                              <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                              <span>
                                Edge Case Detected: <strong>{count} Lines</strong> (
                                {count >= 3
                                  ? 'Font matched to 2-line height & line spacing optimized'
                                  : 'Expanded line spacing & position adjusted'}
                                )
                              </span>
                            </div>
                          );
                        }
                        return null;
                      })()}
                    </div>
                    <button
                      onClick={() => handleResetSingleField(selectedFieldId)}
                      className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-amber-300 rounded text-[11px] font-medium border border-slate-800 transition-colors flex items-center gap-1"
                      title="Reset this field only"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset
                    </button>
                  </div>

                  {/* Micro-Nudge Coordinates Buttons (NO SLIDERS) */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    
                    {/* X Coordinate */}
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                        <span className="font-semibold text-slate-300">X Position</span>
                        <span className="font-mono text-amber-400 font-bold">{selectedPos.x}px</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleNudge(selectedFieldId, 'x', -10)}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold"
                          title="Move left 10px"
                        >
                          -10
                        </button>
                        <button
                          onClick={() => handleNudge(selectedFieldId, 'x', -1)}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold"
                          title="Move left 1px"
                        >
                          -1
                        </button>
                        <input
                          type="number"
                          value={selectedPos.x}
                          onChange={(e) => handleCoordinateChange(selectedFieldId, 'x', parseInt(e.target.value) || 0)}
                          className="w-full bg-slate-950 text-center font-mono text-xs font-bold text-slate-200 border border-slate-700 rounded py-1 focus:outline-none focus:border-indigo-400"
                        />
                        <button
                          onClick={() => handleNudge(selectedFieldId, 'x', 1)}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold"
                          title="Move right 1px"
                        >
                          +1
                        </button>
                        <button
                          onClick={() => handleNudge(selectedFieldId, 'x', 10)}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold"
                          title="Move right 10px"
                        >
                          +10
                        </button>
                      </div>
                    </div>

                    {/* Y Coordinate */}
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                        <span className="font-semibold text-slate-300">Y Position</span>
                        <span className="font-mono text-amber-400 font-bold">{selectedPos.y}px</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleNudge(selectedFieldId, 'y', -10)}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold"
                          title="Move up 10px"
                        >
                          -10
                        </button>
                        <button
                          onClick={() => handleNudge(selectedFieldId, 'y', -1)}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold"
                          title="Move up 1px"
                        >
                          -1
                        </button>
                        <input
                          type="number"
                          value={selectedPos.y}
                          onChange={(e) => handleCoordinateChange(selectedFieldId, 'y', parseInt(e.target.value) || 0)}
                          className="w-full bg-slate-950 text-center font-mono text-xs font-bold text-slate-200 border border-slate-700 rounded py-1 focus:outline-none focus:border-indigo-400"
                        />
                        <button
                          onClick={() => handleNudge(selectedFieldId, 'y', 1)}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold"
                          title="Move down 1px"
                        >
                          +1
                        </button>
                        <button
                          onClick={() => handleNudge(selectedFieldId, 'y', 10)}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold"
                          title="Move down 10px"
                        >
                          +10
                        </button>
                      </div>
                    </div>

                  </div>

                  {/* Quick Label ↔ Value Spacing Stepper for Panchangam Data Items */}
                  {selectedFieldId !== 'dateHeader' && selectedFieldId !== 'subHeader' && (
                    <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs text-slate-300">
                        <ArrowUpDown className="w-3.5 h-3.5 text-amber-400" />
                        <span className="font-semibold">Label ↔ Value Gap:</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleSpacingNudge(-5)}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-mono font-bold"
                          title="Decrease spacing by 5px"
                        >
                          -5
                        </button>
                        <button
                          onClick={() => handleSpacingNudge(-1)}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-mono font-bold"
                          title="Decrease spacing by 1px"
                        >
                          -1
                        </button>
                        <span className="font-mono text-xs font-bold text-amber-400 px-2 min-w-[44px] text-center">
                          {templateConfig.labelValueSpacing ?? 36}px
                        </span>
                        <button
                          onClick={() => handleSpacingNudge(1)}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-mono font-bold"
                          title="Increase spacing by 1px"
                        >
                          +1
                        </button>
                        <button
                          onClick={() => handleSpacingNudge(5)}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-mono font-bold"
                          title="Increase spacing by 5px"
                        >
                          +5
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick Field Selector Grid */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-400 flex items-center justify-between">
                    <span>Select Text Box to Reposition:</span>
                    <span className="text-[11px] text-slate-500">15 Independent Fields</span>
                  </div>

                  {/* Header Category */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {FIELD_METADATA.slice(0, 2).map((item) => {
                      const pos = templateConfig.fieldPositions[item.id] || DEFAULT_FIELD_POSITIONS[item.id];
                      const isSelected = selectedFieldId === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setSelectedFieldId(item.id)}
                          className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium border text-left transition-all ${
                            isSelected
                              ? 'bg-indigo-600/30 border-indigo-400 text-white font-bold ring-1 ring-indigo-400'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <span className="truncate">{item.labelTe}</span>
                          <span className="font-mono text-[10px] text-slate-400 ml-1">
                            {pos.x},{pos.y}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* 2-Column Fields Grid */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    
                    {/* Left Column Fields */}
                    <div className="space-y-1 bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                      <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider px-1 mb-1">
                        Left Column (6)
                      </div>
                      {FIELD_METADATA.slice(2, 8).map((item) => {
                        const pos = templateConfig.fieldPositions[item.id] || DEFAULT_FIELD_POSITIONS[item.id];
                        const isSelected = selectedFieldId === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => setSelectedFieldId(item.id)}
                            className={`w-full flex items-center justify-between px-2 py-1 rounded text-xs text-left transition-all ${
                              isSelected
                                ? 'bg-indigo-600 text-white font-bold shadow'
                                : 'text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            <span className="truncate">{item.labelTe}</span>
                            <span className={`font-mono text-[10px] ${isSelected ? 'text-indigo-200' : 'text-slate-500'}`}>
                              {pos.x},{pos.y}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Right Column Fields */}
                    <div className="space-y-1 bg-slate-950/60 p-2 rounded-lg border border-slate-800/80">
                      <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider px-1 mb-1">
                        Right Column (7)
                      </div>
                      {FIELD_METADATA.slice(8).map((item) => {
                        const pos = templateConfig.fieldPositions[item.id] || DEFAULT_FIELD_POSITIONS[item.id];
                        const isSelected = selectedFieldId === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => setSelectedFieldId(item.id)}
                            className={`w-full flex items-center justify-between px-2 py-1 rounded text-xs text-left transition-all ${
                              isSelected
                                ? 'bg-indigo-600 text-white font-bold shadow'
                                : 'text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            <span className="truncate">{item.labelTe}</span>
                            <span className={`font-mono text-[10px] ${isSelected ? 'text-indigo-200' : 'text-slate-500'}`}>
                              {pos.x},{pos.y}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: Typography & Template.png Options */}
            {activeTabSection === 'typography' && (
              <div className="space-y-4">
                
                {/* Base Template.png Options */}
                <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-3">
                  <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    Base Template Options
                  </div>

                  <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={templateConfig.showLabels !== false}
                      onChange={(e) => setTemplateConfig(p => ({ ...p, showLabels: e.target.checked }))}
                      className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700 focus:ring-0"
                    />
                    <span>Show Field Labels (e.g., "సూర్యోదయం :")</span>
                  </label>
                  <p className="text-[11px] text-slate-400 pl-6">
                    Turn off if your Template.png already has printed Telugu labels, and you only want values drawn.
                  </p>

                  <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={!templateConfig.hideDatePillMask}
                      onChange={(e) => setTemplateConfig(p => ({ ...p, hideDatePillMask: !e.target.checked }))}
                      className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700 focus:ring-0"
                    />
                    <span>Show Date Maroon Ribbon Mask</span>
                  </label>
                  <p className="text-[11px] text-slate-400 pl-6">
                    Uncheck to render date text cleanly without background pill mask.
                  </p>
                </div>

                {/* Dedicated Label ↔ Value Spacing & Gap Control */}
                <div className="bg-slate-950 p-4 rounded-xl border border-amber-500/40 space-y-3.5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-amber-500/20 text-amber-300 rounded-lg">
                        <ArrowUpDown className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>Label ↔ Value Gap & Spacing</span>
                          <span className="bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded">
                            {templateConfig.labelValueSpacing ?? 36}px
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Adjust vertical or horizontal gap between label and value
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleSpacingSet(36)}
                      className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-amber-300 rounded text-[11px] font-medium border border-slate-800 transition-colors flex items-center gap-1"
                      title="Reset gap to standard 36px"
                    >
                      <RotateCcw className="w-3 h-3" /> Default (36px)
                    </button>
                  </div>

                  {/* Layout Orientation: Stacked (Vertical) vs Inline (Horizontal) */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1.5">
                      Layout Direction:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleLayoutChange('vertical')}
                        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                          (templateConfig.labelValueLayout ?? 'vertical') === 'vertical'
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200 ring-1 ring-amber-400/50 shadow-sm'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <ArrowUpDown className="w-3.5 h-3.5" />
                        <span>Stacked (Vertical)</span>
                      </button>
                      <button
                        onClick={() => handleLayoutChange('horizontal')}
                        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                          templateConfig.labelValueLayout === 'horizontal'
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200 ring-1 ring-amber-400/50 shadow-sm'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                        }`}
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                        <span>Inline (Horizontal)</span>
                      </button>
                    </div>
                  </div>

                  {/* Precision Steppers and Range Slider */}
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-slate-300 font-semibold">
                      <span>{(templateConfig.labelValueLayout === 'horizontal') ? 'Horizontal Gap Width' : 'Vertical Spacing Distance'}</span>
                      <span className="font-mono text-amber-400 font-bold">{templateConfig.labelValueSpacing ?? 36}px</span>
                    </div>

                    {/* Stepper Buttons */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleSpacingNudge(-10)}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold transition-colors"
                        title="Decrease by 10px"
                      >
                        -10
                      </button>
                      <button
                        onClick={() => handleSpacingNudge(-5)}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold transition-colors"
                        title="Decrease by 5px"
                      >
                        -5
                      </button>
                      <button
                        onClick={() => handleSpacingNudge(-1)}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold transition-colors"
                        title="Decrease by 1px"
                      >
                        -1
                      </button>

                      <div className="relative flex-1">
                        <input
                          type="number"
                          min="0"
                          max="80"
                          value={templateConfig.labelValueSpacing ?? 36}
                          onChange={(e) => handleSpacingSet(parseInt(e.target.value) || 0)}
                          className="w-full bg-slate-950 text-center font-mono text-xs font-bold text-amber-300 border border-slate-700 rounded py-1.5 focus:outline-none focus:border-amber-400"
                        />
                      </div>

                      <button
                        onClick={() => handleSpacingNudge(1)}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold transition-colors"
                        title="Increase by 1px"
                      >
                        +1
                      </button>
                      <button
                        onClick={() => handleSpacingNudge(5)}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold transition-colors"
                        title="Increase by 5px"
                      >
                        +5
                      </button>
                      <button
                        onClick={() => handleSpacingNudge(10)}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-mono font-bold transition-colors"
                        title="Increase by 10px"
                      >
                        +10
                      </button>
                    </div>

                    {/* Smooth Drag Slider */}
                    <div className="pt-1">
                      <input
                        type="range"
                        min="0"
                        max="70"
                        step="1"
                        value={templateConfig.labelValueSpacing ?? 36}
                        onChange={(e) => handleSpacingSet(parseInt(e.target.value) || 0)}
                        className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                      />
                    </div>
                  </div>

                  {/* Quick Presets */}
                  <div>
                    <div className="text-[11px] font-semibold text-slate-400 mb-1.5">
                      Quick Spacing Presets:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: 'Tight', px: 20 },
                        { label: 'Compact', px: 26 },
                        { label: 'Standard Default', px: 36 },
                        { label: 'Relaxed', px: 42 },
                        { label: 'Spacious', px: 50 }
                      ].map((preset) => {
                        const isActive = (templateConfig.labelValueSpacing ?? 36) === preset.px;
                        return (
                          <button
                            key={preset.label}
                            onClick={() => handleSpacingSet(preset.px)}
                            className={`px-2.5 py-1 rounded text-xs font-medium transition-all ${
                              isActive
                                ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                                : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
                            }`}
                          >
                            {preset.label} ({preset.px}px)
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Visual Illustration Preview */}
                  <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                    <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">
                      Live Sample Preview
                    </div>
                    {templateConfig.labelValueLayout === 'horizontal' ? (
                      <div className="flex items-center text-xs font-bold">
                        <span style={{ color: templateConfig.labelFontColor || '#701414' }}>
                          సూర్యోదయం :
                        </span>
                        <span 
                          style={{ width: `${Math.max(4, templateConfig.labelValueSpacing ?? 36)}px` }}
                          className="h-0.5 bg-amber-400/60 mx-1 inline-block"
                          title={`${templateConfig.labelValueSpacing ?? 36}px gap`}
                        />
                        <span style={{ color: templateConfig.valueFontColor || '#0A0A0A' }} className="bg-white/90 px-1 rounded">
                          ఉ.05:55
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-0 text-xs font-bold">
                        <div style={{ color: templateConfig.labelFontColor || '#701414' }}>
                          సూర్యోదయం :
                        </div>
                        <div 
                          style={{ height: `${Math.max(4, templateConfig.labelValueSpacing ?? 36)}px` }}
                          className="w-0.5 bg-amber-400/60 ml-4 my-0.5 flex items-center justify-center"
                          title={`${templateConfig.labelValueSpacing ?? 36}px gap`}
                        />
                        <div style={{ color: templateConfig.valueFontColor || '#0A0A0A' }} className="bg-white/90 px-1 py-0.5 inline-block rounded">
                          ఉ.05:55
                        </div>
                      </div>
                    )}
                  </div>

                </div>

                {/* Color Pickers */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1.5">
                      Label Color:
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={templateConfig.labelFontColor || '#701414'}
                        onChange={(e) => setTemplateConfig(p => ({ ...p, labelFontColor: e.target.value }))}
                        className="w-8 h-8 rounded border-0 bg-transparent cursor-pointer"
                      />
                      <input
                        type="text"
                        value={templateConfig.labelFontColor || '#701414'}
                        onChange={(e) => setTemplateConfig(p => ({ ...p, labelFontColor: e.target.value }))}
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 font-mono text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1.5">
                      Value Color:
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={templateConfig.valueFontColor || '#0A0A0A'}
                        onChange={(e) => setTemplateConfig(p => ({ ...p, valueFontColor: e.target.value }))}
                        className="w-8 h-8 rounded border-0 bg-transparent cursor-pointer"
                      />
                      <input
                        type="text"
                        value={templateConfig.valueFontColor || '#0A0A0A'}
                        onChange={(e) => setTemplateConfig(p => ({ ...p, valueFontColor: e.target.value }))}
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 font-mono text-xs text-slate-200 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Font Size Steppers (NO SLIDERS) */}
                <div className="grid grid-cols-2 gap-3">
                  
                  {/* Data Value Font Size */}
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-300 mb-2 flex items-center justify-between">
                      <span>Value Font Size</span>
                      <span className="font-mono text-indigo-400 font-bold">{templateConfig.valueFontSize || 25}px</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setTemplateConfig(p => ({ ...p, valueFontSize: Math.max(16, (p.valueFontSize || 25) - 1) }))}
                        className="flex-1 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-bold text-xs"
                      >
                        <Minus className="w-3 h-3 mx-auto" />
                      </button>
                      <span className="font-mono text-xs font-bold text-white px-2">
                        {templateConfig.valueFontSize || 25}
                      </span>
                      <button
                        onClick={() => setTemplateConfig(p => ({ ...p, valueFontSize: Math.min(36, (p.valueFontSize || 25) + 1) }))}
                        className="flex-1 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-bold text-xs"
                      >
                        <Plus className="w-3 h-3 mx-auto" />
                      </button>
                    </div>
                  </div>

                  {/* Label Font Size */}
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-300 mb-2 flex items-center justify-between">
                      <span>Label Font Size</span>
                      <span className="font-mono text-indigo-400 font-bold">{templateConfig.labelFontSize || 24}px</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setTemplateConfig(p => ({ ...p, labelFontSize: Math.max(16, (p.labelFontSize || 24) - 1) }))}
                        className="flex-1 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-bold text-xs"
                      >
                        <Minus className="w-3 h-3 mx-auto" />
                      </button>
                      <span className="font-mono text-xs font-bold text-white px-2">
                        {templateConfig.labelFontSize || 24}
                      </span>
                      <button
                        onClick={() => setTemplateConfig(p => ({ ...p, labelFontSize: Math.min(32, (p.labelFontSize || 24) + 1) }))}
                        className="flex-1 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-bold text-xs"
                      >
                        <Plus className="w-3 h-3 mx-auto" />
                      </button>
                    </div>
                  </div>

                  {/* Date Header Font Size */}
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-300 mb-2 flex items-center justify-between">
                      <span>Date Header Font Size</span>
                      <span className="font-mono text-indigo-400 font-bold">{templateConfig.dateFontSize || 34}px</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setTemplateConfig(p => ({ ...p, dateFontSize: Math.max(28, (p.dateFontSize || 34) - 1) }))}
                        className="flex-1 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-bold text-xs"
                      >
                        <Minus className="w-3 h-3 mx-auto" />
                      </button>
                      <span className="font-mono text-xs font-bold text-white px-2">
                        {templateConfig.dateFontSize || 34}
                      </span>
                      <button
                        onClick={() => setTemplateConfig(p => ({ ...p, dateFontSize: Math.min(52, (p.dateFontSize || 34) + 1) }))}
                        className="flex-1 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-bold text-xs"
                      >
                        <Plus className="w-3 h-3 mx-auto" />
                      </button>
                    </div>
                  </div>

                  {/* Sub-Header Font Size */}
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <div className="text-[11px] font-semibold text-slate-300 mb-2 flex items-center justify-between">
                      <span>Sub-Header Font Size</span>
                      <span className="font-mono text-indigo-400 font-bold">{templateConfig.subHeaderFontSize || 26}px</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setTemplateConfig(p => ({ ...p, subHeaderFontSize: Math.max(18, (p.subHeaderFontSize || 26) - 1) }))}
                        className="flex-1 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-bold text-xs"
                      >
                        <Minus className="w-3 h-3 mx-auto" />
                      </button>
                      <span className="font-mono text-xs font-bold text-white px-2">
                        {templateConfig.subHeaderFontSize || 26}
                      </span>
                      <button
                        onClick={() => setTemplateConfig(p => ({ ...p, subHeaderFontSize: Math.min(38, (p.subHeaderFontSize || 26) + 1) }))}
                        className="flex-1 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-bold text-xs"
                      >
                        <Plus className="w-3 h-3 mx-auto" />
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
};
