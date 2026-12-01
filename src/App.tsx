import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  MapPin,
  Minus,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sun,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react';
import {
  CAMPUS_LOCATIONS,
  CampusLocation,
  CampusZone,
  ZONE_LABELS,
} from './data/campusData';
import { CampusSceneController } from './scene/CampusScene';

const ZONE_ORDER: CampusZone[] = ['front', 'left', 'center', 'right'];

const ZONE_SHORT_TABS: Array<{ key: 'all' | CampusZone; label: string }> = [
  { key: 'all', label: 'ทั้งหมด' },
  { key: 'front', label: 'หน้า' },
  { key: 'left', label: 'ซ้าย' },
  { key: 'center', label: 'กลาง' },
  { key: 'right', label: 'ขวา' },
];

const TIME_PRESETS = [
  { label: 'เช้า', hour: 7.25, icon: Sunrise },
  { label: 'กลางวัน', hour: 11.5, icon: Sun },
  { label: 'เย็น', hour: 17.65, icon: Sunset },
  { label: 'กลางคืน', hour: 21.0, icon: Moon },
] as const;

function formatThaiTime(hourFloat: number): string {
  const normalized = ((hourFloat % 24) + 24) % 24;
  const h = Math.floor(normalized);
  const m = Math.floor((normalized - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} น.`;
}

function getTimePeriodInfo(hour: number): {
  label: string;
  isNightUI: boolean;
  period: 'dawn' | 'day' | 'sunset' | 'night';
} {
  if (hour >= 5.2 && hour < 8.0) {
    return { label: 'ยามเช้า', isNightUI: false, period: 'dawn' };
  }
  if (hour >= 8.0 && hour < 16.5) {
    return { label: 'กลางวัน', isNightUI: false, period: 'day' };
  }
  if (hour >= 16.5 && hour < 18.8) {
    return { label: 'ยามเย็น', isNightUI: false, period: 'sunset' };
  }
  return { label: 'กลางคืน', isNightUI: true, period: 'night' };
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<CampusSceneController | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoneFilter, setZoneFilter] = useState<'all' | CampusZone>('all');
  const [timeHour, setTimeHour] = useState<number>(10.5);
  const [autoCycle, setAutoCycle] = useState<boolean>(false);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [leftMenuOpen, setLeftMenuOpen] = useState<boolean>(true);
  const [rightPanelOpen, setRightPanelOpen] = useState<boolean>(true);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [previewPhoto, setPreviewPhoto] = useState<{ src: string; title: string } | null>(null);

  const timeInfo = useMemo(() => getTimePeriodInfo(timeHour), [timeHour]);
  const isNight = timeInfo.isNightUI;

  const selectedLocation = useMemo<CampusLocation | null>(
    () => CAMPUS_LOCATIONS.find((loc) => loc.id === selectedId) ?? null,
    [selectedId]
  );

  const filteredLocations = useMemo(() => {
    if (zoneFilter === 'all') return CAMPUS_LOCATIONS;
    return CAMPUS_LOCATIONS.filter((loc) => loc.zone === zoneFilter);
  }, [zoneFilter]);

  const groupedLocations = useMemo(() => {
    const groups: Array<{ zone: CampusZone; label: string; items: CampusLocation[] }> = [];
    for (const z of ZONE_ORDER) {
      const items = filteredLocations.filter((loc) => loc.zone === z);
      if (items.length > 0) {
        groups.push({ zone: z, label: ZONE_LABELS[z], items });
      }
    }
    return groups;
  }, [filteredLocations]);

  // Mount Three.js scene once in isolated ref container
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const controller = new CampusSceneController(
      el,
      {
        onSelectLocation: (locId) => {
          setSelectedId(locId);
        },
        onContextLost: () => {
          setContextLost(true);
        },
      },
      10.5
    );
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Sync time-of-day into Three.js lighting system
  useEffect(() => {
    controllerRef.current?.setTimeOfDay(timeHour);
  }, [timeHour]);

  // Sync label visibility
  useEffect(() => {
    controllerRef.current?.setLabelsVisible(showLabels);
  }, [showLabels]);

  // Sync selected ID to scene
  useEffect(() => {
    controllerRef.current?.setSelectedLocationId(selectedId);
  }, [selectedId]);

  // Optional smooth auto day/night time progression
  useEffect(() => {
    if (!autoCycle) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      setTimeHour((prev) => (prev + dt * 1.15) % 24);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [autoCycle]);

  const handleSelectLocation = useCallback((id: string) => {
    setSelectedId(id);
    controllerRef.current?.focusLocation(id);
  }, []);

  const handleResetView = useCallback(() => {
    setSelectedId(null);
    controllerRef.current?.resetOverview();
  }, []);

  const handleStepLocation = useCallback(
    (delta: 1 | -1) => {
      const idx = CAMPUS_LOCATIONS.findIndex((l) => l.id === selectedId);
      const nextIdx =
        idx === -1
          ? 0
          : (idx + delta + CAMPUS_LOCATIONS.length) % CAMPUS_LOCATIONS.length;
      const next = CAMPUS_LOCATIONS[nextIdx];
      handleSelectLocation(next.id);
    },
    [selectedId, handleSelectLocation]
  );

  const registerLabelRef = useCallback(
    (id: string) => (el: HTMLButtonElement | null) => {
      controllerRef.current?.registerLabelElement(id, el);
    },
    []
  );

  // Surface color tokens (strictly NO backdrop-blur over WebGL)
  const panelClass = isNight
    ? 'bg-slate-900/95 text-slate-100 border-slate-700/80 shadow-xl shadow-black/40'
    : 'bg-white/95 text-slate-900 border-slate-200/90 shadow-lg shadow-slate-900/10';
  const mutedText = isNight ? 'text-slate-400' : 'text-slate-500';
  const subtleSurface = isNight ? 'bg-slate-800/90' : 'bg-slate-100';
  const dividerClass = isNight ? 'border-slate-800' : 'border-slate-200/80';

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Dedicated isolated WebGL Canvas Mount */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full"
        aria-label="แผนที่มหาวิทยาลัย 3 มิติ มหาวิทยาลัยเทคโนโลยีราชมงคลตะวันออก เขตพื้นที่จักรพงษภูวนารถ"
      />

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/95 text-white p-6">
          <div className="max-w-sm text-center space-y-3">
            <h2 className="font-display text-lg font-semibold">การแสดงผล 3 มิติถูกหยุดชั่วคราว</h2>
            <p className="text-sm text-slate-300">
              กรุณารีเฟรชหน้าเว็บเพื่อโหลดแผนที่ 3 มิติใหม่อีกครั้ง
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium bg-amber-500 text-slate-950 rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
            >
              โหลดหน้าใหม่
            </button>
          </div>
        </div>
      )}

      {/* Floating 3D Thai Building Labels Layer (Zero React re-renders per frame) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
        {CAMPUS_LOCATIONS.map((loc) => {
          const isSelected = loc.id === selectedId;
          return (
            <button
              key={loc.id}
              ref={registerLabelRef(loc.id)}
              type="button"
              onClick={() => handleSelectLocation(loc.id)}
              style={{ opacity: 0, left: 0, top: 0, willChange: 'transform, opacity' }}
              className={`group absolute flex flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg transition-opacity duration-150`}
              title={`คลิกเพื่อซูมดู ${loc.fullName}`}
            >
              <span
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium whitespace-nowrap shadow-md transition-colors ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 border-amber-300 font-semibold'
                    : isNight
                    ? 'bg-slate-900/92 text-slate-100 border-slate-600/90 group-hover:bg-slate-800'
                    : 'bg-white/94 text-slate-800 border-slate-200 group-hover:bg-amber-50'
                }`}
              >
                <span
                  className="inline-block w-2 h-2 rounded-xs shrink-0"
                  style={{ backgroundColor: isSelected ? '#1e1b4b' : loc.accentColor }}
                />
                <span className="font-display tracking-tight">{loc.shortName}</span>
              </span>
              <span
                className="w-0.5 h-2.5"
                style={{
                  backgroundColor: isSelected
                    ? '#f59e0b'
                    : isNight
                    ? 'rgba(203, 213, 225, 0.7)'
                    : 'rgba(71, 85, 105, 0.6)',
                }}
              />
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* LEFT PANEL: University Header & Building Navigation Menu            */}
      {/* =================================================================== */}
      <aside className="absolute top-4 left-4 bottom-4 z-20 flex items-start pointer-events-none">
        {leftMenuOpen ? (
          <div
            className={`pointer-events-auto flex flex-col w-[276px] max-h-full rounded-2xl border overflow-hidden transition-colors duration-300 ${panelClass}`}
          >
            {/* Brand Header */}
            <div className={`px-4 pt-4 pb-3 border-b ${dividerClass}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h1 className="font-display text-[15px] font-bold leading-snug tracking-tight">
                    มทร.ตะวันออก
                  </h1>
                  <p className={`text-xs mt-0.5 leading-snug ${mutedText}`}>
                    เขตพื้นที่จักรพงษภูวนารถ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLeftMenuOpen(false)}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                    isNight
                      ? 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                  aria-label="ซ่อนเมนูอาคาร"
                  title="ซ่อนเมนูอาคาร"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              </div>

              {/* Zone Filter Segmented Control */}
              <div className={`mt-3 grid grid-cols-5 gap-1 p-1 rounded-xl ${subtleSurface}`}>
                {ZONE_SHORT_TABS.map((tab) => {
                  const active = zoneFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setZoneFilter(tab.key)}
                      className={`py-1.5 text-[11px] font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? isNight
                            ? 'bg-amber-500 text-slate-950 font-semibold shadow-xs'
                            : 'bg-white text-slate-900 font-semibold shadow-xs'
                          : isNight
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Building List */}
            <div className="flex-1 overflow-y-auto campus-scroll px-3 py-2.5 space-y-3">
              {groupedLocations.map((group) => (
                <div key={group.zone}>
                  <div className={`px-2 mb-1.5 text-[11px] font-semibold ${mutedText}`}>
                    {group.label}
                  </div>
                  <div className="space-y-1">
                    {group.items.map((loc) => {
                      const active = loc.id === selectedId;
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => handleSelectLocation(loc.id)}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                            active
                              ? isNight
                                ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/50'
                                : 'bg-amber-50 text-amber-950 ring-1 ring-amber-300'
                              : isNight
                              ? 'hover:bg-slate-800 text-slate-200'
                              : 'hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: loc.accentColor }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold truncate leading-tight">
                              {loc.shortName}
                            </div>
                            <div className={`text-[10px] truncate mt-0.5 ${mutedText}`}>
                              {loc.code}
                            </div>
                          </div>
                          <MapPin
                            className={`w-3.5 h-3.5 shrink-0 ${
                              active ? 'text-amber-500' : 'opacity-35'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer Action: Overview Reset */}
            <div className={`p-3 border-t ${dividerClass}`}>
              <button
                type="button"
                onClick={handleResetView}
                className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isNight
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-100'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>มุมมองภาพรวมมหาวิทยาลัย</span>
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setLeftMenuOpen(true)}
            className={`pointer-events-auto flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${panelClass}`}
          >
            <PanelLeftOpen className="w-4 h-4 text-amber-500" />
            <span className="font-display whitespace-nowrap">เมนูอาคาร ({CAMPUS_LOCATIONS.length})</span>
          </button>
        )}
      </aside>

      {/* =================================================================== */}
      {/* RIGHT PANEL: Day / Night Time Slider & Map Camera Utilities         */}
      {/* =================================================================== */}
      <aside className="absolute top-4 right-4 z-20 flex flex-col items-end gap-2.5 pointer-events-none">
        {rightPanelOpen ? (
          <div
            className={`pointer-events-auto w-[238px] rounded-2xl border p-4 transition-colors duration-300 ${panelClass}`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {timeInfo.period === 'night' ? (
                  <Moon className="w-4 h-4 text-indigo-400 shrink-0" />
                ) : timeInfo.period === 'sunset' ? (
                  <Sunset className="w-4 h-4 text-orange-500 shrink-0" />
                ) : timeInfo.period === 'dawn' ? (
                  <Sunrise className="w-4 h-4 text-amber-500 shrink-0" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-500 shrink-0" />
                )}
                <span className="font-display text-xs font-semibold">ช่วงเวลา</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold tabular-nums">
                  {formatThaiTime(timeHour)}
                </span>
                <button
                  type="button"
                  onClick={() => setRightPanelOpen(false)}
                  className={`p-1 rounded-md transition-colors cursor-pointer ${
                    isNight
                      ? 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      : 'text-slate-400 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                  aria-label="ย่อแถบเวลา"
                  title="ย่อแถบเวลา"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className={`mt-1 text-[11px] flex items-center justify-between ${mutedText}`}>
              <span>{timeInfo.label}</span>
              <span>{isNight ? 'เปิดไฟอาคารและไฟถนน' : 'แสงธรรมชาติ'}</span>
            </div>

            {/* Day / Night Continuous Slider */}
            <div className="mt-3">
              <div
                className="relative h-2 rounded-full"
                style={{
                  background:
                    'linear-gradient(90deg, #0f172a 0%, #1e3a8a 18%, #fb923c 28%, #38bdf8 48%, #7dd3fc 62%, #f97316 74%, #1e1b4b 85%, #0f172a 100%)',
                }}
              >
                <input
                  type="range"
                  min={0}
                  max={24}
                  step={0.05}
                  value={timeHour}
                  onChange={(e) => {
                    setAutoCycle(false);
                    setTimeHour(parseFloat(e.target.value));
                  }}
                  aria-label="ปรับเวลากลางวันและกลางคืน"
                  className="time-slider absolute inset-0 w-full h-full m-0"
                />
              </div>
              <div className={`mt-1.5 flex justify-between text-[10px] tabular-nums ${mutedText}`}>
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>24:00</span>
              </div>
            </div>

            {/* Quick Time Presets */}
            <div className={`mt-3 grid grid-cols-4 gap-1 p-1 rounded-xl ${subtleSurface}`}>
              {TIME_PRESETS.map((preset) => {
                const Icon = preset.icon;
                const active = Math.abs(timeHour - preset.hour) < 1.1;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setAutoCycle(false);
                      setTimeHour(preset.hour);
                    }}
                    className={`flex flex-col items-center gap-0.5 py-1.5 rounded-lg text-[10px] font-medium transition-colors cursor-pointer ${
                      active
                        ? isNight
                          ? 'bg-indigo-500 text-white shadow-xs'
                          : 'bg-white text-slate-900 shadow-xs font-semibold'
                        : isNight
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{preset.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Auto Cycle & Labels Toggle */}
            <div className="mt-2.5 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoCycle((v) => !v)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
                  autoCycle
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : isNight
                    ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {autoCycle ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{autoCycle ? 'หยุดเวลา' : 'วนเวลา'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer ${
                  isNight
                    ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {showLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                <span>{showLabels ? 'ซ่อนป้าย' : 'แสดงป้าย'}</span>
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setRightPanelOpen(true)}
            className={`pointer-events-auto flex items-center gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${panelClass}`}
          >
            {isNight ? (
              <Moon className="w-4 h-4 text-indigo-400" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500" />
            )}
            <span className="tabular-nums">{formatThaiTime(timeHour)}</span>
          </button>
        )}

        {/* Compact Camera Zoom / Reset Toolbar */}
        <div
          className={`pointer-events-auto flex items-center gap-1 p-1 rounded-xl border transition-colors duration-300 ${panelClass}`}
        >
          <button
            type="button"
            onClick={() => controllerRef.current?.zoomBy(0.8)}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isNight ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-700'
            }`}
            aria-label="ซูมเข้า"
            title="ซูมเข้า"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => controllerRef.current?.zoomBy(1.25)}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isNight ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-700'
            }`}
            aria-label="ซูมออก"
            title="ซูมออก"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isNight ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-700'
            }`}
            aria-label="รีเซ็ตมุมมอง"
            title="รีเซ็ตมุมมองภาพรวม"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* =================================================================== */}
      {/* BOTTOM-CENTER: Selected Building Detail Card OR Quiet Controls Hint */}
      {/* =================================================================== */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(520px,calc(100vw-32px))] flex justify-center">
        {selectedLocation ? (
          <div
            className={`pointer-events-auto w-full rounded-2xl border p-4 transition-colors duration-300 ${panelClass}`}
          >
            <div className="flex items-start gap-3">
              {selectedLocation.referenceImage && (
                <button
                  type="button"
                  onClick={() =>
                    setPreviewPhoto({
                      src: selectedLocation.referenceImage!,
                      title: selectedLocation.fullName,
                    })
                  }
                  className="group relative w-24 h-20 rounded-xl overflow-hidden shrink-0 border border-slate-300/50 bg-slate-200/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  title="คลิกเพื่อขยายภาพจริง"
                >
                  <img
                    src={selectedLocation.referenceImage}
                    alt={selectedLocation.fullName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                    onError={(e) => {
                      (e.currentTarget.parentElement as HTMLElement).style.display = 'none';
                    }}
                  />
                </button>
              )}

              <div className="min-w-0 flex-1">
                <div className={`flex items-center gap-2 text-xs ${mutedText}`}>
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: selectedLocation.accentColor }}
                  />
                  <span className="font-semibold">{selectedLocation.code}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{selectedLocation.zoneLabel}</span>
                </div>
                <h2 className="font-display text-base font-bold mt-1 leading-snug">
                  {selectedLocation.fullName}
                </h2>
                <p className={`mt-1.5 text-xs leading-relaxed ${isNight ? 'text-slate-300' : 'text-slate-600'}`}>
                  {selectedLocation.description}
                </p>
              </div>

              <button
                type="button"
                onClick={handleResetView}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                  isNight
                    ? 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-900'
                }`}
                aria-label="ปิดรายละเอียดและกลับมุมมองรวม"
                title="ปิด"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Highlights as clean unboxed typographic metadata */}
            <div className={`mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium ${mutedText}`}>
              {selectedLocation.highlights.map((hl, i) => (
                <span key={hl} className="inline-flex items-center gap-2">
                  {i > 0 && <span aria-hidden="true">·</span>}
                  <span>{hl}</span>
                </span>
              ))}
            </div>

            {/* Tour Navigation Footer */}
            <div className={`mt-3 pt-2.5 border-t flex items-center justify-between gap-2 ${dividerClass}`}>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleStepLocation(-1)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    isNight
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>ก่อนหน้า</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStepLocation(1)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    isNight
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <span>ถัดไป</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={handleResetView}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
              >
                ดูภาพรวมทั้งหมด
              </button>
            </div>
          </div>
        ) : (
          <div
            className={`pointer-events-auto px-4 py-2 rounded-xl border text-xs flex items-center gap-2.5 whitespace-nowrap transition-colors duration-300 ${panelClass}`}
          >
            <span className={mutedText}>ลากเพื่อหมุน 360°</span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span className={mutedText}>เลื่อนลูกกลิ้งเพื่อซูม</span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span className={mutedText}>คลิกขวาเพื่อเลื่อนมุมมอง</span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span className="font-medium">คลิกป้ายหรืออาคารเพื่อซูมเข้า</span>
          </div>
        )}
      </div>

      {/* Reference Photo Lightbox Modal */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-6"
          onClick={() => setPreviewPhoto(null)}
          role="dialog"
          aria-modal="true"
          aria-label={previewPhoto.title}
        >
          <div
            className="relative max-w-3xl w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 text-slate-100">
              <span className="font-display text-sm font-semibold truncate">{previewPhoto.title}</span>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer shrink-0"
                aria-label="ปิดภาพตัวอย่าง"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[76vh]">
              <img
                src={previewPhoto.src}
                alt={previewPhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[76vh] w-auto max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
