import React, { useMemo, useRef, useState } from 'react';
import {
  Archive,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Image as ImageIcon,
  Loader2,
  MapPin,
  RotateCcw,
  Sparkles,
  Upload
} from 'lucide-react';
import { PanchangamRecord } from '../types';
import { NakshatraInfo } from '../types/tarabalam';
import {
  PRESET_LOCATIONS,
  PanchangLocation,
  TELUGU_GREGORIAN_MONTHS
} from '../utils/panchangCalculations';
import { buildTarabalamPosterData } from '../utils/tarabalamCalculations';
import {
  DEFAULT_TARABALAM_TEMPLATE_URL,
  exportTarabalamMonthZip,
  exportTarabalamPosterAsPng
} from '../utils/tarabalamExporter';

interface TarabalamPosterViewProps {
  records: PanchangamRecord[];
  selectedIndex: number;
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
  templateUrl: string;
  onTemplateUrlChange: (url: string) => void;
}

export const TarabalamPosterView: React.FC<TarabalamPosterViewProps> = ({
  records,
  selectedIndex,
  setSelectedIndex,
  calcYear,
  calcMonth,
  calcLocation,
  onAutoGenerateMonth,
  templateUrl,
  onTemplateUrlChange
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [userBirthNakshatra, setUserBirthNakshatra] = useState<NakshatraInfo | null>(null);
  const [customEndTime, setCustomEndTime] = useState<string>('');
  const [isExportingSingle, setIsExportingSingle] = useState(false);
  const [isExportingMonth, setIsExportingMonth] = useState(false);
  const [templateToast, setTemplateToast] = useState<string | null>(null);
  const [monthProgress, setMonthProgress] = useState<{
    current: number;
    total: number;
    message: string;
  } | null>(null);

  const currentRecord = records[selectedIndex] || records[0];

  const tarabalamData = useMemo(() => {
    if (!currentRecord) return null;
    return buildTarabalamPosterData(currentRecord, calcLocation);
  }, [currentRecord, calcLocation]);

  if (!currentRecord || !tarabalamData) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center text-slate-400 text-sm">
        No Panchangam records available.
      </div>
    );
  }

  const effectiveEndTime =
    customEndTime.trim() !== '' ? customEndTime.trim() : tarabalamData.dayNakshatraEndTimeStr;

  const handleSaveSinglePng = async () => {
    try {
      setIsExportingSingle(true);
      await exportTarabalamPosterAsPng(
        tarabalamData,
        customEndTime,
        `tarabalam_${tarabalamData.dateStr}.png`,
        templateUrl
      );
    } catch (err) {
      console.error('Failed to export Tarabalam PNG:', err);
      alert('Failed to export Tarabalam PNG. Please try again.');
    } finally {
      setIsExportingSingle(false);
    }
  };

  const handleSaveTarabalamMonthZip = async () => {
    try {
      setIsExportingMonth(true);
      setMonthProgress({
        current: 0,
        total: records.length,
        message: 'Starting Tarabalam month export...'
      });

      await exportTarabalamMonthZip(
        records,
        calcLocation,
        calcYear,
        calcMonth,
        (current, total, message) => {
          setMonthProgress({ current, total, message });
        },
        templateUrl
      );
    } catch (err) {
      console.error('Failed to export Tarabalam ZIP:', err);
      alert('Failed to export Tarabalam month ZIP.');
    } finally {
      setIsExportingMonth(false);
      setMonthProgress(null);
    }
  };

  const handleBaseTemplateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      if (!dataUrl) return;
      try {
        localStorage.setItem('panchangam_tarabalam_template_png', dataUrl);
      } catch {
        // Ignore quota errors for large PNGs
      }
      onTemplateUrlChange(dataUrl);
      setTemplateToast(`Updated Tarabalam base template to "${file.name}"`);
      setTimeout(() => setTemplateToast(null), 3500);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetBaseTemplate = () => {
    try {
      localStorage.removeItem('panchangam_tarabalam_template_png');
    } catch {}
    onTemplateUrlChange(DEFAULT_TARABALAM_TEMPLATE_URL);
    setTemplateToast('Reset Tarabalam base template to default.');
    setTimeout(() => setTemplateToast(null), 3500);
  };

  const isCustomTemplate = templateUrl !== DEFAULT_TARABALAM_TEMPLATE_URL;

  const handleJumpToday = () => {
    const now = new Date();
    onAutoGenerateMonth(now.getFullYear(), now.getMonth() + 1, calcLocation, now.getDate());
  };

  const presets = ['రా.10:55 వరకు', 'ఉ.06:34 వరకు', 'రా.తె.12:58 వరకు', 'పూర్తి'];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-4">
      {/* Top Toolbar: Day / Month / Location Sync + Independent Tarabalam Exports */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {/* Left: Day Switcher + Auto Month/Year/Location */}
        <div className="flex items-center flex-wrap gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={selectedIndex === 0}
              onClick={() => setSelectedIndex(selectedIndex - 1)}
              className="p-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-lg transition-all border border-slate-700"
              title="Previous Day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              <Calendar className="w-4 h-4 text-amber-400" />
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
              type="button"
              disabled={selectedIndex === records.length - 1}
              onClick={() => setSelectedIndex(selectedIndex + 1)}
              className="p-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 rounded-lg transition-all border border-slate-700"
              title="Next Day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Synced Auto-Calculation Month / Year / Location */}
          <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1.5 rounded-lg border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <select
              value={calcMonth}
              onChange={(e) =>
                onAutoGenerateMonth(calcYear, Number(e.target.value), calcLocation, 1)
              }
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
              onChange={(e) =>
                onAutoGenerateMonth(Number(e.target.value), calcMonth, calcLocation, 1)
              }
              className="bg-transparent text-emerald-300 font-semibold text-xs focus:outline-none cursor-pointer"
              title="Auto-calculate year"
            >
              {Array.from({ length: 21 }, (_, i) => new Date().getFullYear() - 10 + i).map(
                (yr) => (
                  <option key={yr} value={yr} className="bg-slate-900 text-slate-200">
                    {yr}
                  </option>
                )
              )}
            </select>

            <span className="text-slate-700">|</span>

            <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
            <select
              value={calcLocation.name}
              onChange={(e) => {
                const loc = PRESET_LOCATIONS.find((l) => l.name === e.target.value);
                if (loc) onAutoGenerateMonth(calcYear, calcMonth, loc, selectedIndex + 1);
              }}
              className="bg-transparent text-slate-200 font-medium text-xs focus:outline-none cursor-pointer"
              title="Sunrise & Nakshatra coordinates"
            >
              {PRESET_LOCATIONS.map((loc) => (
                <option key={loc.name} value={loc.name} className="bg-slate-900 text-slate-200">
                  {loc.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleJumpToday}
              className="ml-1 px-2 py-0.5 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 rounded text-[10px] font-bold border border-emerald-500/30 transition-all"
              title="Jump to today's date"
            >
              Today
            </button>
          </div>
        </div>

        {/* Right: Base Template + Independent Tarabalam Export Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png, image/jpeg, image/webp"
            onChange={handleBaseTemplateChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-semibold transition-all cursor-pointer"
            title="Upload a custom base template image for Tarabalam posters (2235×1583 recommended)"
          >
            <Upload className="w-3.5 h-3.5 text-amber-400" />
            <span>Change Base Template</span>
          </button>

          {isCustomTemplate && (
            <button
              type="button"
              onClick={handleResetBaseTemplate}
              className="flex items-center gap-1 px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-medium transition-all cursor-pointer"
              title="Reset to default Tarabalam base template"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>Reset Template</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSaveSinglePng}
            disabled={isExportingSingle || isExportingMonth}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 cursor-pointer transition-colors disabled:opacity-50"
            title="Export current day Tarabalam poster as 2235×1583 HD PNG"
          >
            {isExportingSingle ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : (
              <ImageIcon className="w-4 h-4 text-emerald-100" />
            )}
            <span>{isExportingSingle ? 'Exporting PNG...' : 'Export Tarabalam PNG'}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveTarabalamMonthZip}
            disabled={isExportingSingle || isExportingMonth}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md shadow-amber-500/20 cursor-pointer transition-colors disabled:opacity-50"
            title="Export all Tarabalam posters for this month as an independent ZIP archive"
          >
            {isExportingMonth ? (
              <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
            ) : (
              <Archive className="w-4 h-4 text-slate-950" />
            )}
            <span>
              {isExportingMonth
                ? 'Exporting Tarabalam ZIP...'
                : 'Export Tarabalam Month ZIP'}
            </span>
          </button>
        </div>
      </div>

      {/* Nakshatra End Time Customizer Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          <Clock className="w-4 h-4 text-amber-400 shrink-0" />
          <label htmlFor="custom-nakshatra-end-time" className="font-semibold text-slate-200">
            నక్షత్ర సమయం (Star End Time):
          </label>
          <span className="text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
            {tarabalamData.dayNakshatra.teluguName} {effectiveEndTime}
          </span>
          <span className="text-[11px] text-slate-400">
            (Pada {tarabalamData.dayNakshatraPada} · Synced with Panchangam)
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <input
            id="custom-nakshatra-end-time"
            type="text"
            value={customEndTime}
            placeholder={tarabalamData.dayNakshatraEndTimeStr}
            onChange={(e) => setCustomEndTime(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-100 placeholder:text-slate-500 w-36 text-xs focus:outline-none focus:border-amber-500"
            title="Override Star End Time text for single-day PNG"
          />

          <div className="flex items-center gap-1 flex-wrap">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCustomEndTime(preset)}
                className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-colors cursor-pointer text-[11px] font-medium"
              >
                {preset}
              </button>
            ))}
            {customEndTime && (
              <button
                type="button"
                onClick={() => setCustomEndTime('')}
                className="px-2.5 py-1.5 rounded bg-rose-500/20 border border-rose-500/30 hover:bg-rose-500/30 text-rose-300 transition-colors cursor-pointer text-[11px]"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {templateToast && (
        <div className="bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 px-4 py-2.5 rounded-xl text-xs flex items-center justify-between gap-3">
          <span>{templateToast}</span>
          <button
            type="button"
            onClick={() => setTemplateToast(null)}
            className="text-emerald-400 hover:text-white font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Month Export Progress Banner */}
      {monthProgress && (
        <div
          className="bg-amber-950/40 border-2 border-amber-500/60 rounded-xl p-4 space-y-2 shadow-xl"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center justify-between text-xs font-bold text-amber-300">
            <div className="flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
              <span>
                {TELUGU_GREGORIAN_MONTHS[calcMonth - 1]} {calcYear} Tarabalam ZIP Export:
              </span>
            </div>
            <span>
              {monthProgress.current} / {monthProgress.total} (
              {Math.round((monthProgress.current / Math.max(1, monthProgress.total)) * 100)}%)
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-amber-500/30">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-200"
              style={{
                width: `${(monthProgress.current / Math.max(1, monthProgress.total)) * 100}%`
              }}
            />
          </div>
          <p className="text-[11px] text-amber-200/90 font-medium">{monthProgress.message}</p>
        </div>
      )}

      {/* Tarabalam Poster Preview (2235 × 1583 aspect ratio) */}
      <div
        id="tarabalam-poster"
        className="w-full max-w-[1118px] mx-auto relative rounded-lg shadow-2xl overflow-hidden select-text"
        style={{
          aspectRatio: '2235 / 1583',
          containerType: 'inline-size',
          fontFamily:
            "'Anek Telugu', 'Noto Sans Telugu', 'Nirmala UI', 'Gautami', system-ui, sans-serif"
        }}
      >
        <img
          src={templateUrl}
          alt="నక్షత్ర బలము - తారాబలము పోస్టర్"
          className="absolute inset-0 w-full h-full object-cover block pointer-events-none select-none"
          crossOrigin="anonymous"
        />

        {/* Maroon Ribbon Badge */}
        <div
          className="absolute flex items-center justify-center text-center pointer-events-none select-none"
          style={{
            top: '19.20%',
            left: '30.25%',
            width: '39.73%',
            height: '5.31%'
          }}
        >
          <span
            className="tracking-wider leading-none whitespace-nowrap"
            style={{
              fontFamily: "'Ramaraja', 'Ramabhadra', 'Anek Telugu', 'Noto Sans Telugu', sans-serif",
              color: '#ffe57f',
              fontSize: '2.05cqw',
              fontWeight: 700,
              paddingTop: '0.35cqw',
              textShadow: '0 2px 4px rgba(20,0,0,0.95), 0 0 10px rgba(255,215,64,0.45)'
            }}
          >
            మీ నక్షత్ర ఫలములు - {tarabalamData.dateStr.split('-').reverse().join('.')}
          </span>
        </div>

        {/* Panchang Details Strip */}
        <div
          className="absolute flex items-center justify-center text-center pointer-events-none"
          style={{
            top: '27.86%',
            left: '2.4%',
            width: '95.2%',
            height: '5.49%'
          }}
        >
          <p
            className="font-bold tracking-tight whitespace-nowrap leading-none m-0"
            style={{
              color: '#4a0e0e',
              fontSize: '1.42cqw',
              paddingTop: '0.18cqw'
            }}
          >
            {tarabalamData.samvatsaraTelugu}&nbsp;&nbsp;
            {tarabalamData.ayanaTelugu}&nbsp;&nbsp;
            {tarabalamData.masaTelugu}&nbsp;&nbsp;
            {tarabalamData.pakshaTelugu}&nbsp;&nbsp;
            {tarabalamData.vaaraTelugu}&nbsp;&nbsp;
            <span style={{ color: '#7c1d13', fontWeight: 800 }}>
              సూర్యోదయము:{tarabalamData.sunriseTimeStr}
            </span>
          </p>
        </div>

        {/* 9-Trio Tarabalam Table Inside Cream Frame */}
        <div
          className="absolute overflow-hidden rounded-sm shadow-sm"
          style={{
            top: '33.35%',
            left: '3.1%',
            right: '3.1%',
            bottom: '8.5%'
          }}
        >
          <table className="w-full h-full border-collapse border-2 border-[#14532d] bg-[#fffaf3]/85 text-slate-950">
            <thead>
              <tr
                className="border-b-2 border-[#14532d] font-extrabold h-[11%]"
                style={{
                  background: 'linear-gradient(180deg, #fde8cc 0%, #f9d8b4 100%)',
                  color: '#3f0d0c'
                }}
              >
                <th
                  colSpan={4}
                  className="text-center border-r-2 border-[#14532d] font-extrabold w-[32%] px-1 align-middle"
                  style={{ fontSize: '1.38cqw', paddingTop: '0.32cqw' }}
                >
                  చంద్రభం
                </th>
                <th
                  className="text-center border-r-2 border-[#14532d] font-extrabold whitespace-nowrap w-[28%] px-2 align-middle"
                  style={{ fontSize: '1.30cqw', paddingTop: '0.32cqw' }}
                >
                  <span>దిన నక్షత్రం: </span>
                  <span style={{ color: '#991b1b' }}>
                    {tarabalamData.dayNakshatra.teluguName} {effectiveEndTime}
                  </span>
                </th>
                <th
                  className="text-center font-extrabold w-[40%] px-2 align-middle"
                  style={{ fontSize: '1.38cqw', paddingTop: '0.32cqw' }}
                >
                  ప్రభావం
                </th>
              </tr>
            </thead>
            <tbody
              className="divide-y divide-[#7e22ce]/55"
              style={{
                fontFamily: "'Priyaanka', 'Anek Telugu', 'Noto Sans Telugu', sans-serif"
              }}
            >
              {tarabalamData.trioRows.map((row, rowIdx) => {
                const isSelectedGroup =
                  userBirthNakshatra &&
                  (userBirthNakshatra.index === row.nakshatra1.index ||
                    userBirthNakshatra.index === row.nakshatra2.index ||
                    userBirthNakshatra.index === row.nakshatra3.index);

                const zebraBg = rowIdx % 2 === 0 ? 'bg-[#fffcf7]/85' : 'bg-[#fdf2e4]/85';
                const phalamParts = row.tara.phalamTelugu.split(',');

                return (
                  <tr
                    key={row.groupId}
                    className={`h-[9.88%] transition-colors ${
                      isSelectedGroup ? 'bg-amber-200/85' : `${zebraBg} hover:bg-amber-100/60`
                    }`}
                  >
                    <td
                      className="text-center font-extrabold border-r border-[#7e22ce]/45 text-[#4a0e0e] w-[4%]"
                      style={{ fontSize: '1.14cqw' }}
                    >
                      {row.groupId}
                    </td>
                    {[row.nakshatra1, row.nakshatra2, row.nakshatra3].map((nak, idx) => {
                      const isSelected = userBirthNakshatra?.index === nak.index;
                      return (
                        <td
                          key={nak.index}
                          className={`text-center font-bold text-[#111827] w-[9.33%] ${
                            idx === 2 ? 'border-r-2 border-[#14532d]' : ''
                          }`}
                          style={{ fontSize: '1.15cqw' }}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setUserBirthNakshatra(isSelected ? null : nak)
                            }
                            aria-pressed={isSelected}
                            className={`px-1 py-0.5 rounded cursor-pointer font-bold transition-colors ${
                              isSelected
                                ? 'bg-amber-400/80 text-slate-950 underline decoration-2'
                                : 'hover:text-blue-900'
                            }`}
                            title="Click to highlight your Birth Nakshatra row"
                          >
                            {nak.teluguName}
                          </button>
                        </td>
                      );
                    })}
                    <td
                      className="text-center font-extrabold border-r-2 border-[#14532d] whitespace-nowrap w-[28%]"
                      style={{ fontSize: '1.22cqw' }}
                    >
                      <span
                        className="font-extrabold tracking-wide"
                        style={{
                          color: row.tara.isFavourable ? '#15803d' : '#b91c1c'
                        }}
                      >
                        {row.tara.teluguName}
                      </span>
                    </td>
                    <td
                      className="text-center font-bold text-[#1e3a8a] leading-tight px-2 w-[40%]"
                      style={{
                        fontSize: '1.17cqw',
                        fontFamily: "'Priyaanka', 'Anek Telugu', 'Noto Sans Telugu', sans-serif"
                      }}
                    >
                      {phalamParts.map((part, pIdx) => (
                        <React.Fragment key={pIdx}>
                          {part}
                          {pIdx < phalamParts.length - 1 && (
                            <span style={{ color: '#800000', fontWeight: 800 }}>,</span>
                          )}
                        </React.Fragment>
                      ))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
