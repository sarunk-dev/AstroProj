import React, { useState } from 'react';
import { PanchangamRecord } from '../types';
import { Bot, Sparkles, Loader2, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

interface AiExtractorModalProps {
  onAddRecord: (record: PanchangamRecord) => void;
  onClose?: () => void;
}

export const AiExtractorModal: React.FC<AiExtractorModalProps> = ({
  onAddRecord,
  onClose
}) => {
  const [rawInput, setRawInput] = useState('');
  const [dateHint, setDateHint] = useState('');
  const [loading, setLoading] = useState(false);
  const [extractedRecord, setExtractedRecord] = useState<Partial<PanchangamRecord> | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAiExtract = async () => {
    if (!rawInput.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    setExtractedRecord(null);

    try {
      const res = await fetch('/api/parse-panchangam', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: rawInput, dateHint })
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to process Panchangam text with AI.');
      }

      if (data.record) {
        setExtractedRecord(data.record);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Error executing AI extraction');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmAdd = () => {
    if (!extractedRecord) return;
    const newRecord: PanchangamRecord = {
      id: `p-${extractedRecord.date || Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      date: extractedRecord.date || new Date().toISOString().split('T')[0],
      displayDate: extractedRecord.displayDate || '19 జూన్ 2026',
      weekday: extractedRecord.weekday || 'శుక్రవారము',
      samvatsaram: extractedRecord.samvatsaram || 'శ్రీ పరాభవ నామ సంవత్సరం',
      ayanam: extractedRecord.ayanam || 'ఉత్తరాయణం',
      masam: extractedRecord.masam || 'ఆషాఢము',
      paksham: extractedRecord.paksham || 'కృష్ణ పక్షం',
      sunrise: extractedRecord.sunrise || 'ఉ.05:55',
      sunset: extractedRecord.sunset || 'సా.06:49',
      tithi: extractedRecord.tithi || '',
      nakshatram: extractedRecord.nakshatram || '',
      yogam: extractedRecord.yogam || '',
      karanam: extractedRecord.karanam || '',
      rahuKalam: extractedRecord.rahuKalam || '',
      gulikaKalam: extractedRecord.gulikaKalam || '',
      yamagandam: extractedRecord.yamagandam || '',
      abhijit: extractedRecord.abhijit || '',
      durmuhurtham: extractedRecord.durmuhurtham || '',
      amritakalam: extractedRecord.amritakalam || '',
      varjyam: extractedRecord.varjyam || ''
    };

    onAddRecord(newRecord);
    setRawInput('');
    setExtractedRecord(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-sm shadow-indigo-600/30">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white font-serif flex items-center gap-2">
              Gemini AI Panchangam Smart Extractor
              <span className="bg-indigo-500/10 text-indigo-400 text-[10px] px-2 py-0.5 rounded-full border border-indigo-500/20 font-semibold uppercase tracking-wider font-sans">
                AI Powered
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Paste unformatted panchangam text from WhatsApp messages, websites, or notes. Gemini AI will parse and convert it into structured columns for your posters.
            </p>
          </div>
        </div>

        {/* Input Form */}
        <div className="space-y-4">
          
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              📝 Raw Panchangam Text (Paste message, calendar notes, or WhatsApp text):
            </label>
            <textarea
              rows={6}
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder="Paste raw Telugu panchangam text here...
Example:
19 జూన్ 2026 శుక్రవారం. శ్రీ పరాభవ నామ సంవత్సరం, ఉత్తరాయణం, జ్యేష్ఠ మాసం కృష్ణ పక్షం.
సూర్యోదయం ఉదయం 5:41, సూర్యాస్తమయం సాయంత్రం 6:52.
తిథి: ద్వాదశి రా.11:48 వరకు.
నక్షత్రం: రోహిణి ఉ.06:31 వరకు.
రాహు కాలం: ఉ.10:38 - 12:17. గుళిక కాలం: ఉ.07:20 - 08:59..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-sans leading-relaxed transition-all"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={dateHint}
                onChange={(e) => setDateHint(e.target.value)}
                placeholder="Date hint (optional: e.g. 2026-06-19)"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              disabled={loading || !rawInput.trim()}
              onClick={handleAiExtract}
              className="flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-all shadow-sm shadow-indigo-600/20"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-300" />}
              {loading ? 'Extracting with Gemini AI...' : 'Extract with Gemini AI'}
            </button>
          </div>

        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Extracted Record Preview */}
        {extractedRecord && (
          <div className="bg-slate-950 border border-emerald-500/30 rounded-lg p-5 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Extracted Panchangam Details:
              </h3>
              <span className="text-xs font-mono text-amber-300">
                {extractedRecord.displayDate} ({extractedRecord.weekday})
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs text-slate-300 bg-slate-900/80 p-4 rounded-lg border border-slate-800">
              <div><span className="text-slate-500">Sunrise:</span> {extractedRecord.sunrise}</div>
              <div><span className="text-slate-500">Sunset:</span> {extractedRecord.sunset}</div>
              <div><span className="text-slate-500">Tithi:</span> {extractedRecord.tithi}</div>
              <div><span className="text-slate-500">Nakshatram:</span> {extractedRecord.nakshatram}</div>
              <div><span className="text-slate-500">Yogam:</span> {extractedRecord.yogam}</div>
              <div><span className="text-slate-500">Karanam:</span> {extractedRecord.karanam}</div>
              <div><span className="text-slate-500">Rahu Kalam:</span> {extractedRecord.rahuKalam}</div>
              <div><span className="text-slate-500">Gulika Kalam:</span> {extractedRecord.gulikaKalam}</div>
              <div><span className="text-slate-500">Yamagandam:</span> {extractedRecord.yamagandam}</div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={handleConfirmAdd}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-xs shadow-sm transition-all"
              >
                Add Record to Table & Open Editor
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
