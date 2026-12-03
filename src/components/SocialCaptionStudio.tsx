import React, { useState } from 'react';
import { PanchangamRecord, SocialConfig } from '../types';
import { generateSocialCaption } from '../utils/captionGenerator';
import { 
  Share2, 
  Copy, 
  Check, 
  Facebook, 
  Instagram, 
  Sliders, 
  Sparkles, 
  Send,
  HelpCircle,
  Hash
} from 'lucide-react';

interface SocialCaptionStudioProps {
  records: PanchangamRecord[];
  selectedIndex: number;
  setSelectedIndex: (idx: number) => void;
  socialConfig: SocialConfig;
  setSocialConfig: React.Dispatch<React.SetStateAction<SocialConfig>>;
  onOpenMetaModal: () => void;
}

export const SocialCaptionStudio: React.FC<SocialCaptionStudioProps> = ({
  records,
  selectedIndex,
  setSelectedIndex,
  socialConfig,
  setSocialConfig,
  onOpenMetaModal
}) => {
  const [copied, setCopied] = useState(false);
  const [showTemplateEdit, setShowTemplateEdit] = useState(false);

  const currentRecord = records[selectedIndex] || records[0];
  const generatedCaption = currentRecord 
    ? generateSocialCaption(currentRecord, socialConfig)
    : '';

  const handleCopyCaption = () => {
    navigator.clipboard.writeText(generatedCaption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (!currentRecord) {
    return <div className="p-8 text-center text-slate-400">No records available.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      
      {/* Top Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white font-serif flex items-center gap-2">
            <Share2 className="w-5 h-5 text-indigo-400" />
            Social Media Caption Studio
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Generate ready-to-publish Facebook & Instagram captions formatted with Telugu calendar details, emojis, and hashtags.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowTemplateEdit(!showTemplateEdit)}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition-all"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            Edit Template
          </button>

          <button
            onClick={onOpenMetaModal}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-all shadow-sm shadow-indigo-600/20"
          >
            <Send className="w-4 h-4" />
            Connect Meta API
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Live Social Post Mockup */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
            
            {/* Header Platform Switch */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3 text-xs font-semibold text-slate-300">
                <span className="flex items-center gap-1.5 text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">
                  <Facebook className="w-3.5 h-3.5" /> Facebook Post
                </span>
                <span className="flex items-center gap-1.5 text-pink-400 bg-pink-500/10 px-2.5 py-1 rounded-full border border-pink-500/20">
                  <Instagram className="w-3.5 h-3.5" /> Instagram Post
                </span>
              </div>

              {/* Date selector */}
              <select
                value={selectedIndex}
                onChange={(e) => setSelectedIndex(Number(e.target.value))}
                className="bg-slate-950 text-slate-200 text-xs px-3 py-1.5 rounded-lg border border-slate-800 font-semibold cursor-pointer"
              >
                {records.map((r, i) => (
                  <option key={r.id} value={i} className="bg-slate-900 text-slate-200">
                    {r.displayDate} ({r.weekday})
                  </option>
                ))}
              </select>
            </div>

            {/* Generated Caption Box */}
            <div className="relative bg-slate-950 border border-slate-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-300 font-serif">
                  Generated Social Caption ({currentRecord.displayDate}):
                </span>
                <button
                  onClick={handleCopyCaption}
                  className="flex items-center gap-1.5 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-all shadow-sm"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy Caption'}
                </button>
              </div>

              <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 leading-relaxed max-h-[380px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 bg-slate-900/60 p-3.5 rounded-lg border border-slate-800/80">
                {generatedCaption}
              </pre>
            </div>

          </div>

        </div>

        {/* Right Column: Hashtags & Template Editor */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Hashtags Editor */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-2">
              <Hash className="w-4 h-4 text-amber-400" />
              Hashtags:
            </h3>
            <textarea
              rows={3}
              value={socialConfig.hashtags}
              onChange={(e) => setSocialConfig({ ...socialConfig, hashtags: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono transition-all"
            />
          </div>

          {/* Template Format Editor */}
          {showTemplateEdit && (
            <div className="bg-slate-900 border border-indigo-500/30 rounded-xl p-5 shadow-sm space-y-3 animate-fade-in">
              <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                Edit Caption Template:
              </h3>
              <p className="text-[11px] text-slate-400">
                Placeholders: <code className="text-indigo-400">{`{DISPLAY_DATE}`}</code>, <code className="text-indigo-400">{`{WEEKDAY}`}</code>, <code className="text-indigo-400">{`{TITHI}`}</code>, <code className="text-indigo-400">{`{SUNRISE}`}</code>, <code className="text-indigo-400">{`{RAHU_KALAM}`}</code>, <code className="text-indigo-400">{`{HASHTAGS}`}</code>
              </p>
              <textarea
                rows={10}
                value={socialConfig.captionTemplate}
                onChange={(e) => setSocialConfig({ ...socialConfig, captionTemplate: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
