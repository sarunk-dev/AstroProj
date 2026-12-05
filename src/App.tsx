import React, { useState } from 'react';
import { Navbar, NavTab } from './components/Navbar';
import { PosterCanvasEditor } from './components/PosterCanvasEditor';
import { HorizontalPosterEditor } from './components/HorizontalPosterEditor';
import { TarabalamPosterView } from './components/TarabalamPosterView';
import { PanchangamDataTable } from './components/PanchangamDataTable';
import { AiExtractorModal } from './components/AiExtractorModal';
import { SocialCaptionStudio } from './components/SocialCaptionStudio';
import { MetaPublisherModal } from './components/MetaPublisherModal';
import { FreeAutomationGuide } from './components/FreeAutomationGuide';

import { PanchangamRecord, TemplateConfig, SocialConfig } from './types';
import { DEFAULT_TEMPLATE_CONFIG, DEFAULT_SOCIAL_CONFIG } from './data/samplePanchangam';
import { DEFAULT_HORIZONTAL_TEMPLATE_CONFIG, DEFAULT_HORIZONTAL_FIELD_POSITIONS } from './data/horizontalTemplateConfig';
import { generateAllPostersZip, generateAllHorizontalPostersZip } from './utils/zipExporter';
import { DEFAULT_TARABALAM_TEMPLATE_URL, exportTarabalamMonthZip } from './utils/tarabalamExporter';
import { DEFAULT_COORDINATES } from './utils/astronomy';
import { generateMonthlyPanchangam, PanchangLocation } from './utils/panchangCalculations';
import { Loader2, Github, ExternalLink } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('editor');

  const initialNow = new Date();
  const [calcYear, setCalcYear] = useState<number>(initialNow.getFullYear());
  const [calcMonth, setCalcMonth] = useState<number>(initialNow.getMonth() + 1);
  const [calcLocation, setCalcLocation] = useState<PanchangLocation>(DEFAULT_COORDINATES);

  const [records, setRecords] = useState<PanchangamRecord[]>(() =>
    generateMonthlyPanchangam(initialNow.getFullYear(), initialNow.getMonth() + 1, DEFAULT_COORDINATES)
  );
  const [selectedIndex, setSelectedIndex] = useState<number>(() =>
    Math.max(0, initialNow.getDate() - 1)
  );

  const handleAutoGenerateMonth = (
    year: number,
    month: number,
    location: PanchangLocation = calcLocation,
    selectDay = 1
  ) => {
    const generated = generateMonthlyPanchangam(year, month, location);
    setCalcYear(year);
    setCalcMonth(month);
    setCalcLocation(location);
    setRecords(generated);
    setSelectedIndex(Math.min(Math.max(0, selectDay - 1), Math.max(0, generated.length - 1)));
  };
  const [templateConfig, setTemplateConfig] = useState<TemplateConfig>(() => {
    let base = { ...DEFAULT_TEMPLATE_CONFIG };
    try {
      const savedPng = localStorage.getItem('panchangam_template_png');
      if (savedPng) {
        base.bgImageUrl = savedPng;
      }
      const savedPositions = localStorage.getItem('panchangam_field_positions_v2');
      if (savedPositions) {
        const parsed = JSON.parse(savedPositions);
        // Ensure saved positions are valid
        if (parsed.dateHeader && parsed.dateHeader.x <= 500) {
          base.fieldPositions = {
            ...DEFAULT_TEMPLATE_CONFIG.fieldPositions,
            ...parsed
          };
        }
      } else {
        // Upgrade legacy cached values to user's new locked standard default
        localStorage.removeItem('panchangam_field_positions');
        base.fieldPositions = { ...DEFAULT_TEMPLATE_CONFIG.fieldPositions };
        localStorage.setItem('panchangam_field_positions_v2', JSON.stringify(DEFAULT_TEMPLATE_CONFIG.fieldPositions));
      }
      const savedSettings = localStorage.getItem('panchangam_template_settings_v2');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        base = { ...base, ...parsed };
      } else {
        // Upgrade to user's new standard typography & spacing defaults
        localStorage.removeItem('panchangam_template_settings');
        base.valueFontSize = DEFAULT_TEMPLATE_CONFIG.valueFontSize;
        base.labelFontSize = DEFAULT_TEMPLATE_CONFIG.labelFontSize;
        base.dateFontSize = DEFAULT_TEMPLATE_CONFIG.dateFontSize;
        base.subHeaderFontSize = DEFAULT_TEMPLATE_CONFIG.subHeaderFontSize;
        base.labelValueSpacing = DEFAULT_TEMPLATE_CONFIG.labelValueSpacing;
        localStorage.setItem('panchangam_template_settings_v2', JSON.stringify({
          labelValueSpacing: DEFAULT_TEMPLATE_CONFIG.labelValueSpacing,
          valueFontSize: DEFAULT_TEMPLATE_CONFIG.valueFontSize,
          labelFontSize: DEFAULT_TEMPLATE_CONFIG.labelFontSize,
          dateFontSize: DEFAULT_TEMPLATE_CONFIG.dateFontSize,
          subHeaderFontSize: DEFAULT_TEMPLATE_CONFIG.subHeaderFontSize,
          labelValueLayout: DEFAULT_TEMPLATE_CONFIG.labelValueLayout,
          showLabels: DEFAULT_TEMPLATE_CONFIG.showLabels,
          hideDatePillMask: DEFAULT_TEMPLATE_CONFIG.hideDatePillMask,
          labelFontColor: DEFAULT_TEMPLATE_CONFIG.labelFontColor,
          valueFontColor: DEFAULT_TEMPLATE_CONFIG.valueFontColor,
          dateHeaderFontColor: DEFAULT_TEMPLATE_CONFIG.dateHeaderFontColor,
          subHeaderFontColor: DEFAULT_TEMPLATE_CONFIG.subHeaderFontColor
        }));
      }
    } catch {}
    return base;
  });

  const [horizontalTemplateConfig, setHorizontalTemplateConfig] = useState<TemplateConfig>(() => {
    let base = { ...DEFAULT_HORIZONTAL_TEMPLATE_CONFIG };
    try {
      const savedPng = localStorage.getItem('panchangam_horizontal_template_png');
      if (savedPng) {
        base.bgImageUrl = savedPng;
      }
      const savedPositions = localStorage.getItem('panchangam_horizontal_positions_v10') || localStorage.getItem('panchangam_horizontal_positions_v9');
      if (savedPositions) {
        const parsed = JSON.parse(savedPositions);
        if (parsed.dateHeader && parsed.dateHeader.x > 500) {
          base.fieldPositions = {
            ...DEFAULT_HORIZONTAL_FIELD_POSITIONS,
            ...parsed
          };
          if (base.fieldPositions.nakshatram && base.fieldPositions.nakshatram.x === 1520) {
            base.fieldPositions.nakshatram = { x: 1502, y: 880 };
          }
        }
      } else {
        base.fieldPositions = { ...DEFAULT_HORIZONTAL_FIELD_POSITIONS };
      }
      const savedSettings = localStorage.getItem('panchangam_horizontal_settings_v10');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        base = { ...base, ...parsed };
      } else {
        const oldSettings = localStorage.getItem('panchangam_horizontal_settings_v9');
        if (oldSettings) {
          try {
            const parsed = JSON.parse(oldSettings);
            if (parsed.dateFontSize === 38 || parsed.dateFontSize === 30 || !parsed.dateFontSize) parsed.dateFontSize = 39;
            if (parsed.subHeaderFontSize === 19 || parsed.subHeaderFontSize === 18 || !parsed.subHeaderFontSize) parsed.subHeaderFontSize = 22;
            base = { ...base, ...parsed };
          } catch {}
        }
      }
    } catch {}
    return base;
  });

  const [socialConfig, setSocialConfig] = useState<SocialConfig>(DEFAULT_SOCIAL_CONFIG);

  const [tarabalamTemplateUrl, setTarabalamTemplateUrl] = useState<string>(() => {
    try {
      return localStorage.getItem('panchangam_tarabalam_template_png') || DEFAULT_TARABALAM_TEMPLATE_URL;
    } catch {
      return DEFAULT_TARABALAM_TEMPLATE_URL;
    }
  });

  // Modals
  const [showMetaModal, setShowMetaModal] = useState<boolean>(false);

  // Bulk Zip Generation State
  const [zipping, setZipping] = useState<boolean>(false);
  const [zipProgress, setZipProgress] = useState<{ current: number; total: number; label: string } | null>(null);

  // Reset to Current Month Auto-Calculated Panchangam
  const handleResetToCurrentMonth = () => {
    const now = new Date();
    handleAutoGenerateMonth(now.getFullYear(), now.getMonth() + 1, calcLocation, now.getDate());
  };

  // Add Record from AI Extractor
  const handleAddAiRecord = (newRecord: PanchangamRecord) => {
    setRecords(prev => [...prev, newRecord]);
    setSelectedIndex(records.length);
    setActiveTab('editor');
  };

  const triggerZipDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Bulk ZIP Download (exports both Vertical and Horizontal ZIP archives separately)
  const handleBulkDownloadZip = async () => {
    if (records.length === 0) return;
    setZipping(true);
    const totalAll = records.length * 2;
    setZipProgress({ current: 0, total: totalAll, label: 'Vertical (900×1350)' });

    try {
      const verticalBlob = await generateAllPostersZip(records, templateConfig, (curr) => {
        setZipProgress({ current: curr, total: totalAll, label: 'Vertical (900×1350)' });
      });
      triggerZipDownload(verticalBlob, 'Telugu_Panchangam_Vertical_Posters.zip');

      // Brief pause between downloads so browsers do not suppress the second file
      await new Promise((r) => setTimeout(r, 350));

      setZipProgress({ current: records.length, total: totalAll, label: 'Horizontal (1920×1080)' });
      const horizontalBlob = await generateAllHorizontalPostersZip(records, horizontalTemplateConfig, (curr) => {
        setZipProgress({
          current: records.length + curr,
          total: totalAll,
          label: 'Horizontal (1920×1080)'
        });
      });
      triggerZipDownload(horizontalBlob, 'Telugu_Panchangam_Horizontal_16x9_Posters.zip');
    } catch (err) {
      console.error('ZIP generation error:', err);
    } finally {
      setZipping(false);
      setZipProgress(null);
    }
  };

  // Independent Tarabalam ZIP Download (does not touch Panchangam exports)
  const handleExportTarabalamZip = async () => {
    if (records.length === 0) return;
    setZipping(true);
    setZipProgress({ current: 0, total: records.length, label: 'Tarabalam (2235×1583)' });

    try {
      await exportTarabalamMonthZip(
        records,
        calcLocation,
        calcYear,
        calcMonth,
        (curr, tot) => {
          setZipProgress({ current: curr, total: tot, label: 'Tarabalam (2235×1583)' });
        },
        tarabalamTemplateUrl
      );
    } catch (err) {
      console.error('Tarabalam ZIP generation error:', err);
    } finally {
      setZipping(false);
      setZipProgress(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      
      {/* Navbar Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        recordCount={records.length}
        onBulkDownloadZip={handleBulkDownloadZip}
        onExportTarabalamZip={handleExportTarabalamZip}
      />

      {/* Main Workspace Body */}
      <main className="flex-1 pb-16">
        
        {activeTab === 'editor' && (
          <PosterCanvasEditor
            records={records}
            setRecords={setRecords}
            selectedIndex={selectedIndex}
            setSelectedIndex={setSelectedIndex}
            templateConfig={templateConfig}
            setTemplateConfig={setTemplateConfig}
            calcYear={calcYear}
            calcMonth={calcMonth}
            calcLocation={calcLocation}
            onAutoGenerateMonth={handleAutoGenerateMonth}
            onOpenSocialModal={(record) => {
              setActiveTab('social');
            }}
          />
        )}

        {activeTab === 'horizontal' && (
          <div className="max-w-7xl mx-auto px-4 py-6">
            <HorizontalPosterEditor
              records={records}
              setRecords={setRecords}
              selectedIndex={selectedIndex}
              setSelectedIndex={setSelectedIndex}
              templateConfig={horizontalTemplateConfig}
              setTemplateConfig={setHorizontalTemplateConfig}
              calcYear={calcYear}
              calcMonth={calcMonth}
              calcLocation={calcLocation}
              onAutoGenerateMonth={handleAutoGenerateMonth}
              onOpenSocialModal={(record) => {
                setActiveTab('social');
              }}
            />
          </div>
        )}

        {activeTab === 'tarabalam' && (
          <TarabalamPosterView
            records={records}
            selectedIndex={selectedIndex}
            setSelectedIndex={setSelectedIndex}
            calcYear={calcYear}
            calcMonth={calcMonth}
            calcLocation={calcLocation}
            onAutoGenerateMonth={handleAutoGenerateMonth}
            templateUrl={tarabalamTemplateUrl}
            onTemplateUrlChange={setTarabalamTemplateUrl}
          />
        )}

        {activeTab === 'table' && (
          <PanchangamDataTable
            records={records}
            setRecords={setRecords}
            setSelectedIndex={(idx) => {
              setSelectedIndex(idx);
              setActiveTab('editor');
            }}
            calcYear={calcYear}
            calcMonth={calcMonth}
            calcLocation={calcLocation}
            onAutoGenerateMonth={handleAutoGenerateMonth}
            onResetToSample={handleResetToCurrentMonth}
          />
        )}

        {activeTab === 'ai' && (
          <AiExtractorModal
            onAddRecord={handleAddAiRecord}
          />
        )}

        {activeTab === 'social' && (
          <SocialCaptionStudio
            records={records}
            selectedIndex={selectedIndex}
            setSelectedIndex={setSelectedIndex}
            socialConfig={socialConfig}
            setSocialConfig={setSocialConfig}
            onOpenMetaModal={() => setShowMetaModal(true)}
          />
        )}

        {activeTab === 'automation' && (
          <FreeAutomationGuide />
        )}

      </main>

      {/* Meta Direct Publisher Modal */}
      {showMetaModal && (
        <MetaPublisherModal
          socialConfig={socialConfig}
          setSocialConfig={setSocialConfig}
          currentRecord={records[selectedIndex] || records[0]}
          onClose={() => setShowMetaModal(false)}
        />
      )}

      {/* Zipping Overlay Notification */}
      {zipping && zipProgress && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
          <div>
            <div className="text-xs font-bold text-white">
              Rendering {zipProgress.label} posters ({zipProgress.current} / {zipProgress.total})...
            </div>
            <div className="text-[10px] text-slate-400">
              {zipProgress.label.includes('Tarabalam')
                ? 'Tarabalam ZIP archive will download automatically upon completion.'
                : 'Both Vertical & Horizontal ZIP archives will download separately.'}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400 font-medium">
            All rights reserved arun kumar seerla © .
          </p>

          <a
            href="https://github.com/sarunk-dev"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile - arun kumar seerla (@sarunk-dev)"
            className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800/90 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition-all duration-200 shadow-sm hover:shadow-indigo-500/10 group active:scale-95"
          >
            <Github className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 transition-colors" />
            <span className="text-xs font-semibold tracking-wide">sarunk-dev</span>
            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-800 group-hover:bg-indigo-950/60 text-slate-400 group-hover:text-indigo-300 border border-slate-700/60 group-hover:border-indigo-500/30 transition-colors">
              GitHub
            </span>
            <ExternalLink className="w-3 h-3 text-slate-500 group-hover:text-slate-300 transition-colors" />
          </a>
        </div>
      </footer>

    </div>
  );
}
