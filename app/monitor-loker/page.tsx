"use client";

import { useEffect, useState, useRef } from "react";
import { getAplications } from "../fetch/get/fetch";
import { useRouter } from "next/navigation";
import MainButton from "../component/buttons/MainButton";
import { editAplications } from "../fetch/edit/fetch";
import ArticleSkeleton from "../component/loading/ArticleSceleton";
import { Plus } from "lucide-react";

// ─── Status helpers ───────────────────────────────────────────────────────────
const STATUS_OPTIONS = ["dikirim", "interview", "ditolak", "digosting"];

const statusColor: Record<string, string> = {
  dikirim: "bg-blue-200 text-blue-800",
  interview: "bg-yellow-200 text-yellow-800",
  ditolak: "bg-red-200 text-red-800",
  digosting: "bg-gray-200 text-gray-600",
};

const statusDot: Record<string, string> = {
  dikirim: "bg-blue-500",
  interview: "bg-yellow-400",
  ditolak: "bg-red-500",
  digosting: "bg-gray-400",
};

function getStatusClass(status: string) {
  return statusColor[status] ?? "bg-secondary text-accent";
}

// ─── Calendar helpers ─────────────────────────────────────────────────────────
const MONTH_NAMES = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function firstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay(); // 0=Sun
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Page() {
  const [lokers, setLokers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [loadingIdAction, setLoadingIdAction] = useState<number | null>(null);
  const [openStatusId, setOpenStatusId] = useState<number | null>(null);

  // Calendar state
  const today = new Date();
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [calYear, setCalYear] = useState(today.getFullYear());

  // Tooltip state
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  const route = useRouter();

  // ── Fetch ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    const fetch = async () => {
      try {
        setLoadingData(true);
        const storedUser = localStorage.getItem("user");
        if (!storedUser) return;
        const userId = parseInt(storedUser, 10);
        const res = await getAplications(userId);
        setLokers(res?.data.data || []);
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingData(false);
      }
    };
    fetch();
  }, []);

  // Close status dropdown on outside click
  useEffect(() => {
    const handler = () => setOpenStatusId(null);
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const createNewAplication = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      route.push("/create-new-job");
    }, 1000);
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    setLoadingIdAction(id);
    try {
      const res = await editAplications({ id, status });
      setLokers(res?.data.applications ?? lokers);
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setLoadingIdAction(null);
      setOpenStatusId(null);
    }
  };

  // ── Calendar computation ───────────────────────────────────────────────────
  // Map: day-of-month → list of lokers active on that day (lamaran OR interview)
  const dayMap = new Map<number, any[]>();

  lokers.forEach((item) => {
    const dates: Date[] = [];

    if (item.created_at) {
      const d = new Date(item.created_at);
      if (d.getFullYear() === calYear && d.getMonth() === calMonth) {
        dates.push(d);
      }
    }
    if (item.interview_date) {
      const d = new Date(item.interview_date);
      if (d.getFullYear() === calYear && d.getMonth() === calMonth) {
        dates.push(d);
      }
    }

    dates.forEach((d) => {
      const day = d.getDate();
      if (!dayMap.has(day)) dayMap.set(day, []);
      // avoid duplicates per item
      const arr = dayMap.get(day)!;
      if (!arr.find((x: any) => x.id === item.id)) arr.push(item);
    });
  });

  const totalDays = daysInMonth(calYear, calMonth);
  const startOffset = firstDayOfMonth(calYear, calMonth); // 0=Sun

  // Build grid cells: leading empty + day cells
  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  // Pad to complete last row
  while (cells.length % 7 !== 0) cells.push(null);

  // ── Month navigation ───────────────────────────────────────────────────────
  const prevMonth = () => {
    if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); }
    else setCalMonth(m => m - 1);
    setHoveredDay(null);
  };
  const nextMonth = () => {
    if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); }
    else setCalMonth(m => m + 1);
    setHoveredDay(null);
  };

  const hoveredItems = hoveredDay !== null ? (dayMap.get(hoveredDay) ?? []) : [];

  const sortedLokers = [...lokers].sort((a: any, b: any) => {
    const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
    return dateB - dateA;
  });
  const totalPages = Math.max(1, Math.ceil(sortedLokers.length / PAGE_SIZE));
  const paginatedLokers = sortedLokers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="w-full flex flex-col items-center pb-10 bg-gray-50 md:py-[6rem] py-[4rem] text-black">
      <div className="w-full max-w-5xl px-4 md:px-6 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800">Monitor Loker</h1>
          <MainButton
            loading={loading}
            className="flex items-center gap-2 px-5 py-2 ring-1 ring-accent rounded-lg bg-secondary text-accent text-sm font-semibold hover:bg-secondary/80 transition-colors"
            onClick={createNewAplication}
          >
            <Plus className="w-3 h-3" />
            <span>Tambah Loker</span>
          </MainButton>
        </div>

        {loadingData && <ArticleSkeleton />}

        {/* ── Calendar Checker ── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">

          {/* Month/Year Navigator */}
          <div className="flex items-center justify-between mb-5">
            <button
              onClick={prevMonth}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <div className="flex items-center gap-3">
              {/* Month selector */}
              <select
                value={calMonth}
                onChange={(e) => { setCalMonth(Number(e.target.value)); setHoveredDay(null); }}
                className="text-sm font-semibold text-gray-800 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-accent/30 bg-white"
              >
                {MONTH_NAMES.map((m, i) => (
                  <option key={i} value={i}>{m}</option>
                ))}
              </select>

              {/* Year selector */}
              <select
                value={calYear}
                onChange={(e) => { setCalYear(Number(e.target.value)); setHoveredDay(null); }}
                className="text-sm font-semibold text-gray-800 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-accent/30 bg-white"
              >
                {Array.from({ length: 6 }, (_, i) => today.getFullYear() - 2 + i).map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <button
              onClick={nextMonth}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Day-of-week header */}
          <div className="grid grid-cols-7 mb-1">
            {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((d) => (
              <div key={d} className="text-center text-[10px] font-semibold text-gray-400 py-1">{d}</div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1.5 relative">
            {cells.map((day, idx) => {
              if (day === null) return <div key={`empty-${idx}`} />;

              const items = dayMap.get(day) ?? [];
              const hasLoker = items.length > 0;
              const isToday =
                day === today.getDate() &&
                calMonth === today.getMonth() &&
                calYear === today.getFullYear();
              const isHovered = hoveredDay === day;

              return (
                <div
                  key={day}
                  className="relative"
                  onMouseEnter={(e) => {
                    if (!hasLoker) return;
                    setHoveredDay(day);
                    const rect = e.currentTarget.getBoundingClientRect();
                    setTooltipPos({ x: rect.left + rect.width / 2, y: rect.bottom + 8 });
                  }}
                  onMouseLeave={() => setHoveredDay(null)}
                >
                  <div
                    className={`
                      aspect-square flex flex-col items-center justify-center rounded-xl text-xs font-semibold cursor-default select-none transition-all duration-150
                      ${hasLoker
                        ? "bg-green-100 text-green-800 hover:bg-green-200 hover:scale-105 cursor-pointer shadow-sm"
                        : isToday
                          ? "bg-accent/10 text-accent border border-accent/30"
                          : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      }
                      ${isHovered && hasLoker ? "ring-2 ring-green-400 bg-green-200 scale-105" : ""}
                    `}
                  >
                    <span>{day}</span>
                    {hasLoker && (
                      <span className="text-[8px] font-bold text-green-600 leading-none mt-0.5">
                        {items.length}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <div className="w-3 h-3 rounded bg-green-200" />
              Ada lamaran
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <div className="w-3 h-3 rounded bg-accent/10 border border-accent/30" />
              Hari ini
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <div className="w-3 h-3 rounded bg-gray-100" />
              Tidak ada
            </div>
          </div>
        </div>

        {/* ── Hover Tooltip ── */}
        {hoveredDay !== null && hoveredItems.length > 0 && (
          <div
            ref={tooltipRef}
            className="fixed z-50 pointer-events-none"
            style={{ left: tooltipPos.x, top: tooltipPos.y, transform: "translateX(-50%)" }}
          >
            <div className="bg-white rounded-xl shadow-2xl border border-gray-200 w-72 overflow-hidden">
              <div className="bg-gray-50 px-4 py-2 border-b border-gray-100">
                <p className="text-xs font-bold text-gray-700">
                  {hoveredDay} {MONTH_NAMES[calMonth]} {calYear} — {hoveredItems.length} lamaran
                </p>
              </div>
              <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
                {hoveredItems.map((item: any) => (
                  <div key={item.id} className="px-4 py-3 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-gray-800 leading-tight">{item.job?.company || "—"}</p>
                        <p className="text-[11px] text-gray-500">{item.job?.title || "—"}</p>
                      </div>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${getStatusClass(item.status)}`}>
                        {item.status || "—"}
                      </span>
                    </div>
                    <div className="text-[10px] text-gray-400 space-y-0.5 pt-1">
                      <div className="flex justify-between">
                        <span>Tanggal Lamaran</span>
                        <span className="text-gray-600 font-medium">
                          {item.created_at ? new Date(item.created_at).toLocaleDateString("id-ID") : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tanggal Interview</span>
                        <span className="text-gray-600 font-medium">
                          {item.interview_date ? new Date(item.interview_date).toLocaleDateString("id-ID") : "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {/* Arrow pointing up */}
            <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-l border-t border-gray-200 rotate-45" />
          </div>
        )}

        {/* ── Loker List Table ── */}
        {!loadingData && lokers.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="text-sm font-bold text-gray-800">Semua Lamaran</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100 text-xs">
                <thead className="bg-gray-50">
                  <tr>
                    {["Company", "Job Title", "Tanggal Lamaran", "Tanggal Interview", "Status"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 bg-white">
                  {paginatedLokers.map((item: any) => (
                    <tr
                      key={item.id}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => route.push(`/monitor-loker/detail/${item.id}`)}
                    >
                      <td className="px-4 py-3 font-medium text-gray-800">{item.job?.company || "—"}</td>
                      <td className="px-4 py-3 text-gray-600">{item.job?.title || "—"}</td>
                      <td className="px-4 py-3 text-gray-500">
                        {item.created_at ? new Date(item.created_at).toLocaleDateString("id-ID") : "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {item.interview_date ? new Date(item.interview_date).toLocaleDateString("id-ID") : "—"}
                      </td>
                      <td className="px-4 py-3 relative" onClick={(e) => e.stopPropagation()}>
                        <div className="relative inline-block">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenStatusId(openStatusId === item.id ? null : item.id);
                            }}
                            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold transition-colors ${getStatusClass(item.status)}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${statusDot[item.status] ?? "bg-gray-400"}`} />
                            {loadingIdAction === item.id ? "Memuat..." : item.status || "Pilih Status"}
                            <svg className={`w-2.5 h-2.5 transition-transform ${openStatusId === item.id ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>

                          {openStatusId === item.id && (
                            <div className="absolute left-0 top-full mt-1 w-36 bg-white rounded-xl shadow-xl ring-1 ring-black/5 z-30 overflow-hidden">
                              {STATUS_OPTIONS.map((opt) => (
                                <button
                                  key={opt}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleUpdateStatus(item.id, opt);
                                  }}
                                  className="flex items-center gap-2 w-full text-left px-3 py-2 text-xs hover:bg-gray-50 text-gray-700 transition-colors"
                                >
                                  <span className={`w-2 h-2 rounded-full ${statusDot[opt] ?? "bg-gray-400"}`} />
                                  {opt}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-xs text-gray-600">
                <span>
                  Halaman {currentPage} dari {totalPages} ({sortedLokers.length}{" "}
                  lamaran)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="rounded-lg border border-gray-200 px-3 py-1.5 font-medium hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-gray-200 px-3 py-1.5 font-medium hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {!loadingData && lokers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400 bg-white rounded-2xl border border-gray-200">
            <svg className="w-12 h-12 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <p className="text-sm font-medium text-gray-500">Belum ada lamaran tercatat.</p>
          </div>
        )}

      </div>
    </div>
  );
}
