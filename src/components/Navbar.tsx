import React from 'react';
import { 
  Sparkles, 
  Table, 
  Image as ImageIcon, 
  Share2, 
  Bot, 
  Download, 
  Zap,
  CheckCircle2,
  ChevronRight,
  FileSpreadsheet,
  Monitor,
  Github,
  Star
} from 'lucide-react';

export type NavTab = 'editor' | 'horizontal' | 'tarabalam' | 'table' | 'ai' | 'social' | 'automation';

interface NavbarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  recordCount: number;
  onBulkDownloadZip: () => void;
  onExportTarabalamZip?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  recordCount,
  onBulkDownloadZip,
  onExportTarabalamZip
}) => {
  return (
    <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 py-2.5">
          
          {/* Logo & Workspace Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0 cursor-pointer" onClick={() => setActiveTab('editor')}>
            <div className="w-9 h-9 shrink-0 bg-gradient-to-tr from-indigo-600 via-indigo-500 to-amber-500 rounded-lg flex items-center justify-center font-bold text-white text-lg shadow-sm shadow-indigo-500/20">
              🛕
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base font-bold text-white tracking-tight font-serif whitespace-nowrap leading-tight">
                  Telugu Panchangam Studio
                </h1>
                <a
                  href="https://github.com/sarunk-dev"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs font-semibold text-amber-400 hover:text-amber-300 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20"
                  title="Author: sarunk-dev on GitHub"
                >
                  <span className="text-slate-400 font-normal text-[11px]">by</span>
                  <span>sarunk-dev</span>
                </a>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider whitespace-nowrap shrink-0 hidden sm:inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Active
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-sans hidden sm:block truncate leading-tight mt-0.5">
                VibePost Auto • Poster Generator & Meta Automation
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="https://github.com/sarunk-dev"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 bg-slate-800/90 hover:bg-slate-700 hover:border-slate-600 text-slate-200 hover:text-white border border-slate-700 rounded-lg text-xs font-semibold whitespace-nowrap transition-all shadow-sm group"
              title="GitHub Profile: sarunk-dev"
            >
              <Github className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 transition-colors shrink-0" />
              <span className="hidden sm:inline">GitHub</span>
            </a>

            <button
              onClick={() => setActiveTab('table')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs font-semibold whitespace-nowrap transition-all shadow-sm"
              title="View and auto-generate monthly Panchangam records"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Month Data</span>
            </button>

            {activeTab === 'tarabalam' && onExportTarabalamZip ? (
              <button
                onClick={onExportTarabalamZip}
                className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold whitespace-nowrap transition-all shadow-sm shadow-amber-500/20 border border-amber-400/50"
                title="Export all Tarabalam posters for this month as an independent ZIP archive"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Export Tarabalam</span> <span className="bg-amber-700/30 px-1.5 py-0.5 rounded text-[10px] font-mono">ZIP</span>
              </button>
            ) : (
              <button
                onClick={onBulkDownloadZip}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold whitespace-nowrap transition-all shadow-sm shadow-indigo-600/20 border border-indigo-500/40"
                title="Download all Vertical & Horizontal Telugu posters as separate ZIP files"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span>Download All</span> <span className="bg-indigo-800 px-1.5 py-0.5 rounded text-[10px] font-mono">ZIP</span>
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Desktop Navigation Tabs Bar */}
      <div className="hidden md:block border-t border-slate-800/70 bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5">
          <nav className="flex items-center gap-1 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setActiveTab('editor')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                activeTab === 'editor'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Poster (Vertical)
            </button>

            <button
              onClick={() => setActiveTab('horizontal')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                activeTab === 'horizontal'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30 ring-1 ring-amber-400/50'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Monitor className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Horizontal Template
              <span className="bg-amber-500/20 text-amber-300 text-[9px] px-1.5 py-0.5 rounded font-mono font-bold">
                16:9 HD
              </span>
            </button>

            <button
              onClick={() => setActiveTab('tarabalam')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                activeTab === 'tarabalam'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30 ring-1 ring-amber-400/50'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Star className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Tarabalam Poster
            </button>

            <button
              onClick={() => setActiveTab('table')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                activeTab === 'table'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Table className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Data Table
              <span className="ml-0.5 px-1.5 py-0.5 bg-slate-800 text-amber-300 text-[10px] rounded-full border border-slate-700 leading-none">
                {recordCount}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('ai')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                activeTab === 'ai'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              AI Extractor
            </button>

            <button
              onClick={() => setActiveTab('social')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                activeTab === 'social'
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Share2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              FB / Insta Captions
            </button>

            <button
              onClick={() => setActiveTab('automation')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all ${
                activeTab === 'automation'
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-sm shadow-amber-500/20'
                  : 'text-amber-300 hover:text-amber-100 hover:bg-slate-800/60'
              }`}
            >
              <Zap className="w-3.5 h-3.5 fill-amber-300 text-amber-300 shrink-0" />
              Automation Guide
            </button>
          </nav>
        </div>
      </div>

      {/* Mobile Tab Strip */}
      <div className="md:hidden flex overflow-x-auto gap-1 px-3 py-2 bg-slate-950/90 border-t border-slate-800 scrollbar-none">
        <button
          onClick={() => setActiveTab('editor')}
          className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
            activeTab === 'editor' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400'
          }`}
        >
          🖼️ Poster (900×1350)
        </button>
        <button
          onClick={() => setActiveTab('horizontal')}
          className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
            activeTab === 'horizontal' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400'
          }`}
        >
          🖥️ Horizontal 16:9
        </button>
        <button
          onClick={() => setActiveTab('tarabalam')}
          className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
            activeTab === 'tarabalam' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400'
          }`}
        >
          ⭐ Tarabalam
        </button>
        <button
          onClick={() => setActiveTab('table')}
          className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
            activeTab === 'table' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400'
          }`}
        >
          📊 Data ({recordCount})
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
            activeTab === 'ai' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400'
          }`}
        >
          🤖 AI Import
        </button>
        <button
          onClick={() => setActiveTab('social')}
          className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
            activeTab === 'social' ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400'
          }`}
        >
          📱 Social Captions
        </button>
        <button
          onClick={() => setActiveTab('automation')}
          className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
            activeTab === 'automation' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-amber-300'
          }`}
        >
          ⚡ Automation
        </button>
      </div>
    </header>
  );
};

