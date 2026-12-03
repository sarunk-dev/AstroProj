import React, { useState, useEffect } from 'react';
import { TemplateConfig, TemplatePreset } from '../types';
import { BUILTIN_PRESETS, loadUserPresets, saveUserPresets } from '../data/defaultPresets';
import { 
  Bookmark, 
  Save, 
  Trash2, 
  RotateCcw, 
  Check, 
  Plus, 
  Sliders, 
  Sparkles,
  ChevronDown,
  X,
  CheckCircle2,
  FileCheck
} from 'lucide-react';

interface PresetManagerProps {
  templateConfig: TemplateConfig;
  onApplyPreset: (configUpdates: Partial<TemplateConfig>, presetName: string) => void;
}

export const PresetManager: React.FC<PresetManagerProps> = ({
  templateConfig,
  onApplyPreset
}) => {
  const [userPresets, setUserPresets] = useState<TemplatePreset[]>([]);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('preset-default');
  const [showSaveModal, setShowSaveModal] = useState<boolean>(false);
  const [newPresetName, setNewPresetName] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load custom presets on mount
  useEffect(() => {
    const custom = loadUserPresets();
    setUserPresets(custom);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Combine built-in and user presets
  const allPresets = [...BUILTIN_PRESETS, ...userPresets];
  const activePreset = allPresets.find(p => p.id === selectedPresetId);

  // Handle switching preset from dropdown
  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    const target = allPresets.find(p => p.id === id);
    if (!target) return;

    onApplyPreset({
      ...target.config
    }, target.name);

    showToast(`Applied preset "${target.name}"`);
  };

  // Save current settings as a new preset
  const handleSaveNewPreset = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newPresetName.trim();
    if (!trimmed) return;

    const isHoriz = templateConfig.orientation === 'horizontal' || (templateConfig.width || 900) > (templateConfig.height || 1350);
    const newPreset: TemplatePreset = {
      id: `preset-user-${Date.now()}`,
      name: trimmed,
      createdAt: new Date().toISOString().split('T')[0],
      isBuiltIn: false,
      orientation: isHoriz ? 'horizontal' : 'vertical',
      config: {
        width: templateConfig.width || (isHoriz ? 1600 : 900),
        height: templateConfig.height || (isHoriz ? 900 : 1350),
        bgImageUrl: templateConfig.bgImageUrl,
        fieldPositions: JSON.parse(JSON.stringify(templateConfig.fieldPositions)),
        valueFontSize: templateConfig.valueFontSize || 25,
        dateFontSize: templateConfig.dateFontSize || 34,
        subHeaderFontSize: templateConfig.subHeaderFontSize || 26,
        labelFontSize: templateConfig.labelFontSize || 24,
        labelValueSpacing: templateConfig.labelValueSpacing ?? 36,
        labelValueLayout: templateConfig.labelValueLayout || 'vertical',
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
    saveUserPresets(updated);
    setSelectedPresetId(newPreset.id);
    setNewPresetName('');
    setShowSaveModal(false);
    showToast(`Saved ${isHoriz ? 'horizontal' : 'vertical'} preset "${trimmed}" successfully!`);
  };

  // Update existing user preset with current settings
  const handleUpdateCurrentPreset = () => {
    if (!activePreset || activePreset.isBuiltIn) return;
    const isHoriz = templateConfig.orientation === 'horizontal' || (templateConfig.width || 900) > (templateConfig.height || 1350);

    const updated = userPresets.map(p => {
      if (p.id === activePreset.id) {
        return {
          ...p,
          orientation: isHoriz ? 'horizontal' : 'vertical',
          config: {
            width: templateConfig.width || p.config.width,
            height: templateConfig.height || p.config.height,
            bgImageUrl: templateConfig.bgImageUrl || p.config.bgImageUrl,
            fieldPositions: JSON.parse(JSON.stringify(templateConfig.fieldPositions)),
            valueFontSize: templateConfig.valueFontSize || 25,
            dateFontSize: templateConfig.dateFontSize || 34,
            subHeaderFontSize: templateConfig.subHeaderFontSize || 26,
            labelFontSize: templateConfig.labelFontSize || 24,
            labelValueSpacing: templateConfig.labelValueSpacing ?? 36,
            labelValueLayout: templateConfig.labelValueLayout || 'vertical',
            showLabels: templateConfig.showLabels !== false,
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
    saveUserPresets(updated);
    showToast(`Updated preset "${activePreset.name}" with current settings!`);
  };

  // Delete a user preset
  const handleDeletePreset = (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete preset "${name}"?`)) return;

    const filtered = userPresets.filter(p => p.id !== id);
    setUserPresets(filtered);
    saveUserPresets(filtered);

    if (selectedPresetId === id) {
      setSelectedPresetId('preset-default');
      const def = BUILTIN_PRESETS[0];
      onApplyPreset({ ...def.config }, def.name);
    }

    showToast(`Deleted preset "${name}"`);
  };

  return (
    <div className="relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-950 border border-emerald-500/60 text-emerald-200 px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-xs animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Preset Action Bar */}
      <div className="flex items-center flex-wrap gap-2">
        
        {/* Preset Selector Dropdown */}
        <div className="relative flex items-center">
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 hover:border-slate-600 rounded-lg px-2.5 py-1.5 text-xs">
            <Bookmark className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider hidden sm:inline">
              Preset:
            </span>
            <select
              value={selectedPresetId}
              onChange={(e) => handleSelectPreset(e.target.value)}
              className="bg-transparent text-slate-100 font-medium focus:outline-none cursor-pointer pr-4 appearance-none text-xs"
            >
              <optgroup label="📱 Vertical Presets" className="bg-slate-900 text-slate-200 font-semibold">
                {BUILTIN_PRESETS.filter(p => p.orientation !== 'horizontal').map((p) => (
                  <option key={p.id} value={p.id} className="bg-slate-900 text-slate-100 font-normal">
                    {p.name}
                  </option>
                ))}
              </optgroup>

              <optgroup label="🖥️ Horizontal Presets" className="bg-slate-900 text-sky-300 font-semibold">
                {BUILTIN_PRESETS.filter(p => p.orientation === 'horizontal').map((p) => (
                  <option key={p.id} value={p.id} className="bg-slate-900 text-slate-100 font-normal">
                    {p.name}
                  </option>
                ))}
              </optgroup>

              {userPresets.length > 0 && (
                <optgroup label="💾 My Saved Presets" className="bg-slate-900 text-amber-300 font-semibold">
                  {userPresets.map((p) => (
                    <option key={p.id} value={p.id} className="bg-slate-900 text-slate-100 font-normal">
                      ★ {p.name} ({p.orientation === 'horizontal' ? '🖥️ Horiz' : '📱 Vert'})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
            <ChevronDown className="w-3 h-3 text-slate-400 pointer-events-none -ml-3" />
          </div>
        </div>

        {/* Save Current as New Preset Button */}
        <button
          onClick={() => setShowSaveModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 rounded-lg text-xs font-semibold transition-all shadow-sm"
          title="Save current layout, font sizes, and field positions as a reusable preset"
        >
          <Save className="w-3.5 h-3.5 text-indigo-400" />
          <span>Save Preset</span>
        </button>

        {/* Update Button (Visible when a custom user preset is active) */}
        {activePreset && !activePreset.isBuiltIn && (
          <div className="flex items-center gap-1">
            <button
              onClick={handleUpdateCurrentPreset}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-semibold transition-all"
              title={`Save current adjustments to preset "${activePreset.name}"`}
            >
              <FileCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Update</span>
            </button>

            <button
              onClick={() => handleDeletePreset(activePreset.id, activePreset.name)}
              className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs transition-all"
              title={`Delete preset "${activePreset.name}"`}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

      </div>

      {/* Save Preset Modal Dialog */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white font-serif">
                  Save Settings Preset
                </h3>
              </div>
              <button
                onClick={() => setShowSaveModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Save your current <strong>15 text box coordinates</strong>, <strong>font sizes</strong> (values, headers, date), <strong>label spacing</strong>, and <strong>layout style</strong> to easily switch anytime.
            </p>

            <form onSubmit={handleSaveNewPreset} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Preset Name
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Sri Krishna Mutt 2026 Setup"
                  value={newPresetName}
                  onChange={(e) => setNewPresetName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Current Settings Summary Preview */}
              <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 space-y-1.5 text-[11px] text-slate-400">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Preset Includes:
                </div>
                <div className="flex items-center justify-between">
                  <span>Field Coordinates:</span>
                  <span className="font-mono text-slate-200">15 Draggable Positions</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Value Font Size:</span>
                  <span className="font-mono text-amber-300">{templateConfig.valueFontSize || 25}px</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Date / Subheader Font:</span>
                  <span className="font-mono text-amber-300">{templateConfig.dateFontSize || 34}px / {templateConfig.subHeaderFontSize || 26}px</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Label & Value Gap:</span>
                  <span className="font-mono text-slate-200">{templateConfig.labelValueSpacing ?? 36}px ({templateConfig.labelValueLayout || 'vertical'})</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Labels Visible:</span>
                  <span className="font-mono text-slate-200">{templateConfig.showLabels !== false ? 'Yes' : 'Hidden (Values Only)'}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSaveModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newPresetName.trim()}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs shadow-md transition-all disabled:opacity-50 flex items-center gap-1.5"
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
