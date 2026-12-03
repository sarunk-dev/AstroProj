import React, { useState } from 'react';
import { PanchangamRecord } from '../types';
import { parsePanchangamSpreadsheetText } from '../utils/csvParser';
import {
  PRESET_LOCATIONS,
  PanchangLocation,
  TELUGU_GREGORIAN_MONTHS,
  calculateDailyPanchangam
} from '../utils/panchangCalculations';
import {
  FileSpreadsheet,
  Plus,
  Trash2,
  Clipboard,
  Download,
  Eye,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  MapPin
} from 'lucide-react';

interface PanchangamDataTableProps {
  records: PanchangamRecord[];
  setRecords: React.Dispatch<React.SetStateAction<PanchangamRecord[]>>;
  setSelectedIndex: (idx: number) => void;
  calcYear: number;
  calcMonth: number;
  calcLocation: PanchangLocation;
  onAutoGenerateMonth: (
    year: number,
    month: number,
    location?: PanchangLocation,
    selectDay?: number
  ) => void;
  onResetToSample: () => void;
}

export const PanchangamDataTable: React.FC<PanchangamDataTableProps> = ({
  records,
  setRecords,
  setSelectedIndex,
  calcYear,
  calcMonth,
  calcLocation,
  onAutoGenerateMonth,
  onResetToSample
}) => {
  const [showPasteModal, setShowPasteModal] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [notification, setNotification] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 5000);
  };

  // Handle cell edit
  const handleCellChange = (id: string, field: keyof PanchangamRecord, value: string) => {
    setRecords(prev =>
      prev.map(rec => (rec.id === id ? { ...rec, [field]: value } : rec))
    );
  };

  // Add auto-calculated next day
  const handleAddRow = () => {
    const lastDate = records[records.length - 1]?.date || new Date().toISOString().split('T')[0];
    const [ly, lm, ld] = lastDate.split('-').map(Number);
    const nextDateObj = new Date(Date.UTC(ly, lm - 1, ld + 1));
    const newRecord = calculateDailyPanchangam(
      nextDateObj.getUTCFullYear(),
      nextDateObj.getUTCMonth() + 1,
      nextDateObj.getUTCDate(),
      calcLocation
    );

    setRecords([...records, newRecord]);
    setSelectedIndex(records.length);
  };

  // Delete row
  const handleDeleteRow = (id: string) => {
    if (records.length <= 1) return;
    setRecords(records.filter(r => r.id !== id));
  };

  // Import Bulk Pasted Spreadsheet Text
  const handleImportPastedText = () => {
    if (!pastedText.trim()) return;
    const parsed = parsePanchangamSpreadsheetText(pastedText);
    if (parsed.length > 0) {
      setRecords(parsed);
      setSelectedIndex(0);
      setShowPasteModal(false);
      setPastedText('');
      showToast(`Imported ${parsed.length} rows from text.`);
    } else {
      showToast('No valid rows found to import. Please check your data format.');
    }
  };

  // Export CSV file
  const handleExportCsv = () => {
    if (records.length === 0) return;
    const headers = [
      'Date', 'Display Date', 'Weekday', 'Sunrise', 'Sunset', 'Samvatsaram', 'Masam', 'Paksham',
      'Tithi', 'Nakshatram', 'Yogam', 'Karanam', 'Rahu Kalam', 'Gulika Kalam', 'Yamagandam',
      'Abhijit', 'Durmuhurtham', 'Amritakalam', 'Varjyam'
    ];

    const rows = records.map(r => [
      r.date, r.displayDate, r.weekday, r.sunrise, r.sunset, r.samvatsaram, r.masam, r.paksham,
      r.tithi, r.nakshatram, r.yogam, r.karanam, r.rahuKalam, r.gulikaKalam, r.yamagandam,
      r.abhijit, r.durmuhurtham, r.amritakalam, r.varjyam
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map(e => e.map(cell => `"${(cell || '').replace(/"/g, '""')}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'telugu_panchangam_data.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      
      {/* Header Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        
        <div>
          <h2 className="text-base font-bold text-white font-serif flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
            Panchangam Data Table
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Auto-calculated daily Telugu Panchangam records using Drik Ganita & Lahiri Ayanamsa. Edit cells directly or switch month/location.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          {/* Auto-Generate Month / Year / Location */}
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-lg border border-emerald-500/40">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <select
              value={calcMonth}
              onChange={(e) => {
                const m = Number(e.target.value);
                onAutoGenerateMonth(calcYear, m, calcLocation, 1);
                showToast(`Auto-calculated ${TELUGU_GREGORIAN_MONTHS[m - 1]} ${calcYear} for ${calcLocation.name}`);
              }}
              className="bg-transparent text-emerald-300 font-semibold text-xs focus:outline-none cursor-pointer"
            >
              {TELUGU_GREGORIAN_MONTHS.map((mName, idx) => (
                <option key={mName} value={idx + 1} className="bg-slate-900 text-slate-200">
                  {mName}
                </option>
              ))}
            </select>

            <select
              value={calcYear}
              onChange={(e) => {
                const y = Number(e.target.value);
                onAutoGenerateMonth(y, calcMonth, calcLocation, 1);
                showToast(`Auto-calculated ${TELUGU_GREGORIAN_MONTHS[calcMonth - 1]} ${y} for ${calcLocation.name}`);
              }}
              className="bg-transparent text-emerald-300 font-semibold text-xs focus:outline-none cursor-pointer"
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
              onChange={(e) => {
                const loc = PRESET_LOCATIONS.find((l) => l.name === e.target.value);
                if (!loc) return;
                onAutoGenerateMonth(calcYear, calcMonth, loc, 1);
                showToast(`Recalculated ${TELUGU_GREGORIAN_MONTHS[calcMonth - 1]} ${calcYear} for ${loc.name}`);
              }}
              className="bg-transparent text-slate-200 font-medium text-xs focus:outline-none cursor-pointer"
            >
              {PRESET_LOCATIONS.map((loc) => (
                <option key={loc.name} value={loc.name} className="bg-slate-900 text-slate-200">
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              onResetToSample();
              showToast('Reset to current month auto-calculated Panchangam.');
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 transition-all"
            title="Regenerate current month Panchangam"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
            Current Month
          </button>

          <button
            onClick={() => setShowPasteModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold shadow-sm transition-all"
          >
            <Clipboard className="w-3.5 h-3.5" />
            Paste Excel / TSV
          </button>

          <button
            onClick={handleAddRow}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 rounded-lg text-xs font-semibold transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Add New Day
          </button>

          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold transition-all shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

      </div>

      {/* Notification Toast */}
      {notification && (
        <div className="mb-4 bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 px-4 py-2.5 rounded-xl text-xs flex items-center justify-between gap-3 shadow-md animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notification}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-emerald-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Spreadsheet Table Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto max-h-[600px] scrollbar-thin scrollbar-thumb-slate-700">
          <table className="w-full text-xs text-left text-slate-200 border-collapse">
            
            {/* Table Header */}
            <thead className="bg-slate-950 text-indigo-300 font-serif sticky top-0 z-10 border-b border-slate-800 shadow-sm uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-3 border-r border-slate-800 w-12 text-center">Action</th>
                <th className="p-3 border-r border-slate-800 min-w-[120px]">Date</th>
                <th className="p-3 border-r border-slate-800 min-w-[110px]">Weekday</th>
                <th className="p-3 border-r border-slate-800 min-w-[90px]">Sunrise</th>
                <th className="p-3 border-r border-slate-800 min-w-[90px]">Sunset</th>
                <th className="p-3 border-r border-slate-800 min-w-[140px]">Tithi</th>
                <th className="p-3 border-r border-slate-800 min-w-[140px]">Nakshatram</th>
                <th className="p-3 border-r border-slate-800 min-w-[130px]">Yogam</th>
                <th className="p-3 border-r border-slate-800 min-w-[140px]">Karanam</th>
                <th className="p-3 border-r border-slate-800 min-w-[120px]">Rahu Kalam</th>
                <th className="p-3 border-r border-slate-800 min-w-[120px]">Gulika Kalam</th>
                <th className="p-3 border-r border-slate-800 min-w-[120px]">Yamagandam</th>
                <th className="p-3 border-r border-slate-800 min-w-[110px]">Abhijit</th>
                <th className="p-3 border-r border-slate-800 min-w-[140px]">Durmuhurtham</th>
                <th className="p-3 border-r border-slate-800 min-w-[120px]">Amritakalam</th>
                <th className="p-3 border-r border-slate-800 min-w-[120px]">Varjyam</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-slate-800/60 bg-slate-900/50 font-sans">
              {records.map((rec, idx) => (
                <tr 
                  key={rec.id} 
                  className="hover:bg-slate-800/50 transition-colors group"
                >
                  
                  {/* Action Column */}
                  <td className="p-2 border-r border-slate-800 text-center space-x-1">
                    <button
                      onClick={() => setSelectedIndex(idx)}
                      className="p-1 bg-amber-500/10 hover:bg-amber-500/30 text-amber-400 rounded transition-colors"
                      title="View in Poster Editor"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    {records.length > 1 && (
                      <button
                        onClick={() => handleDeleteRow(rec.id)}
                        className="p-1 bg-red-500/10 hover:bg-red-500/30 text-red-400 rounded transition-colors"
                        title="Delete Record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>

                  {/* Date Column */}
                  <td className="p-1.5 border-r border-slate-800 font-mono text-amber-200">
                    <input
                      type="text"
                      value={rec.displayDate}
                      onChange={(e) => handleCellChange(rec.id, 'displayDate', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Weekday */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.weekday}
                      onChange={(e) => handleCellChange(rec.id, 'weekday', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Sunrise */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.sunrise}
                      onChange={(e) => handleCellChange(rec.id, 'sunrise', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Sunset */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.sunset}
                      onChange={(e) => handleCellChange(rec.id, 'sunset', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Tithi */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.tithi}
                      onChange={(e) => handleCellChange(rec.id, 'tithi', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Nakshatram */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.nakshatram}
                      onChange={(e) => handleCellChange(rec.id, 'nakshatram', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Yogam */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.yogam}
                      onChange={(e) => handleCellChange(rec.id, 'yogam', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Karanam */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.karanam}
                      onChange={(e) => handleCellChange(rec.id, 'karanam', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Rahu Kalam */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.rahuKalam}
                      onChange={(e) => handleCellChange(rec.id, 'rahuKalam', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Gulika Kalam */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.gulikaKalam}
                      onChange={(e) => handleCellChange(rec.id, 'gulikaKalam', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Yamagandam */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.yamagandam}
                      onChange={(e) => handleCellChange(rec.id, 'yamagandam', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Abhijit */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.abhijit}
                      onChange={(e) => handleCellChange(rec.id, 'abhijit', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Durmuhurtham */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.durmuhurtham}
                      onChange={(e) => handleCellChange(rec.id, 'durmuhurtham', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Amritakalam */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.amritakalam}
                      onChange={(e) => handleCellChange(rec.id, 'amritakalam', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                  {/* Varjyam */}
                  <td className="p-1.5 border-r border-slate-800">
                    <input
                      type="text"
                      value={rec.varjyam}
                      onChange={(e) => handleCellChange(rec.id, 'varjyam', e.target.value)}
                      className="w-full bg-transparent p-1 focus:bg-slate-950 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Excel Paste Modal */}
      {showPasteModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-6 max-w-2xl w-full shadow-2xl space-y-4">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-amber-300 font-serif flex items-center gap-2">
                <Clipboard className="w-5 h-5 text-amber-400" />
                Paste Excel / Google Sheets Data
              </h3>
              <button
                onClick={() => setShowPasteModal(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Copy row data from your Excel spreadsheet or Google Sheets table and paste it below (<code className="text-amber-400">Ctrl + V</code>). All columns will be automatically parsed and populated into the data table.
            </p>

            <textarea
              rows={8}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder={`Example:\n01-08-26\tఉ.05:55\tసా.06:49\tశ్రీ పరాభవ...\n02-08-26\tఉ.05:56\tసా.06:49\tశ్రీ పరాభవ...`}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-xs text-amber-200 focus:outline-none focus:border-amber-500"
            />

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowPasteModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleImportPastedText}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold shadow-md shadow-amber-500/20"
              >
                Import Data
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
