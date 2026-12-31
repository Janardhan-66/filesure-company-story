import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from "recharts";
import {
  Building2,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Info,
  Download,
  Users,
  Calendar,
  FileText,
  Sparkles,
  SlidersHorizontal,
  RefreshCw,
  ShieldAlert
} from "lucide-react";
import { TARANGINI_RAW_JSON } from "./data/taranginiData";
import { parseCompanyFilings } from "./utils/filingParser";

function formatLakhs(val) {
  if (val === null || val === undefined || isNaN(val)) return "—";
  if (Math.abs(val) >= 100) {
    return `₹${(val / 100).toFixed(2)} Cr (₹${val.toFixed(1)}L)`;
  }
  return `₹${val.toFixed(2)} L`;
}

function generateStressTestJson() {
  const base = JSON.parse(JSON.stringify(TARANGINI_RAW_JSON));
  base.company = "Tarangini Packaging (250-Filing Stress Test)";
  for (let i = 1; i <= 231; i++) {
    base.filings.push({
      id: `BULK-${1300 + i}`,
      form: i % 3 === 0 ? "Board resolution" : i % 2 === 0 ? "Charge modification" : "Compliance certificate",
      filed: `2024-${String((i % 12) + 1).padStart(2, "0")}-${String((i % 28) + 1).padStart(2, "0")}`,
      financial_year: "2023-24",
      note: `Automated bulk stress-test record #${i}`
    });
  }
  return JSON.stringify(base, null, 2);
}

export default function App() {
  const [rawText, setRawText] = useState(() => JSON.stringify(TARANGINI_RAW_JSON, null, 2));
  const [applyTypoFix, setApplyTypoFix] = useState(true);
  const [showAllFilings, setShowAllFilings] = useState(false);
  const [activeTab, setActiveTab] = useState("story"); // 'story' | 'audit' | 'filings'

  const parsed = useMemo(() => parseCompanyFilings(rawText), [rawText]);

  const chartData = useMemo(() => {
    if (!parsed || parsed.error) return [];
    return parsed.financialSeries.map((row) => ({
      fy: `FY ${row.fy}`,
      isMissing: row.isMissing,
      suspectedUnitTypo: row.suspectedUnitTypo,
      revenue: row.isMissing
        ? null
        : applyTypoFix && row.suspectedUnitTypo
        ? row.adjustedRevenueLakhs
        : row.revenueLakhs,
      profit: row.isMissing
        ? null
        : applyTypoFix && row.suspectedUnitTypo
        ? row.adjustedProfitLakhs
        : row.profitLakhs
    }));
  }, [parsed, applyTypoFix]);

  const handleDownloadJson = (type) => {
    const payload =
      type === "raw"
        ? rawText
        : JSON.stringify(
            {
              company: parsed.companyName,
              generatedAt: new Date().toISOString(),
              activeDirectors: parsed.activeDirectors,
              standardizedFinancialsLakhs: parsed.financialSeries,
              auditFlags: parsed.auditIssues,
              deduplicatedFilings: parsed.normalizedFilings
            },
            null,
            2
          );

    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download =
      type === "raw"
        ? "tarangini-packaging-raw-filings.json"
        : "tarangini-packaging-cleaned-story.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasTypoFlag = parsed && !parsed.error && parsed.financialSeries.some((f) => f.suspectedUnitTypo);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
              FS
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-slate-900 text-base">FileSure</span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Company Story
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                MCA filings translated into plain business intelligence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleDownloadJson("raw")}
              disabled={!!parsed?.error}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Raw JSON</span>
            </button>
            <button
              onClick={() => handleDownloadJson("cleaned")}
              disabled={!!parsed?.error}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Cleaned JSON</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Error State Banner (Empty or Malformed JSON) */}
        {parsed?.error ? (
          <div className="bg-white border border-rose-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 shrink-0">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="space-y-2 flex-1">
                <h2 className="text-base font-semibold text-slate-900">Unable to build company story</h2>
                <p className="text-sm text-rose-700 bg-rose-50/70 border border-rose-100 rounded-lg px-3 py-2 font-mono">
                  {parsed.error}
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => setRawText(JSON.stringify(TARANGINI_RAW_JSON, null, 2))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Restore Tarangini Packaging Sample
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Hero Company Header & 1-Minute Story */}
            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      Private Limited · Sample Record
                    </span>
                    {parsed.incorporation && (
                      <span>· Incorporated {parsed.incorporation.filedIso}</span>
                    )}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                    {parsed.companyName}
                  </h1>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    {parsed.auditIssues.length} Data Issues Flagged
                  </span>
                </div>
              </div>

              {/* 1-Minute Plain English Summary */}
              <div className="bg-slate-50/90 border border-slate-200/80 rounded-xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  <Sparkles className="w-4 h-4" />
                  <span>The Story in 60 Seconds</span>
                </div>
                <p className="text-base sm:text-lg font-semibold text-slate-900 leading-snug">
                  {parsed.summary.headline}
                </p>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                  {parsed.summary.bullets.map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* KPI Strip */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-1">
                <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                  <p className="text-xs text-slate-500">Latest Revenue (FY {parsed.summary.latestFY})</p>
                  <p className="text-lg sm:text-xl font-bold text-slate-900 mt-1 tabular-nums">
                    {formatLakhs(parsed.summary.latestRevenueLakhs)}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                  <p className="text-xs text-slate-500">Latest Net Profit (FY {parsed.summary.latestFY})</p>
                  <p className="text-lg sm:text-xl font-bold text-emerald-600 mt-1 tabular-nums">
                    {formatLakhs(parsed.summary.latestProfitLakhs)}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                  <p className="text-xs text-slate-500">Current Directors</p>
                  <p className="text-sm sm:text-base font-semibold text-slate-900 mt-1 truncate">
                    {parsed.activeDirectors.join(", ") || "None listed"}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {parsed.summary.latestShareholders} shareholders on record
                  </p>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                  <p className="text-xs text-slate-500">Filings Processed</p>
                  <p className="text-lg sm:text-xl font-bold text-slate-900 mt-1 tabular-nums">
                    {parsed.summary.cleanFilingsCount}{" "}
                    <span className="text-xs font-normal text-slate-400">
                      (of {parsed.summary.totalRawFilings} raw)
                    </span>
                  </p>
                </div>
              </div>
            </section>

            {/* Revenue & Profit Trajectory Chart */}
            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-emerald-600" />
                    <span>Revenue & Net Profit Trajectory (Standardized in ₹ Lakhs)</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    All units converted from rupees & crores into ₹ Lakhs. FY 2020-21 gap preserved.
                  </p>
                </div>

                {hasTypoFlag && (
                  <label className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={applyTypoFix}
                      onChange={(e) => setApplyTypoFix(e.target.checked)}
                      className="rounded text-amber-600 focus:ring-amber-500"
                    />
                    <span className="text-xs font-medium text-amber-900">
                      Adjust FY 2023-24 unit typo (₹8.91L → ₹891L)
                    </span>
                  </label>
                )}
              </div>

              <div className="h-72 sm:h-80 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="fy"
                      tick={{ fontSize: 12, fill: "#475569" }}
                      axisLine={{ stroke: "#CBD5E1" }}
                    />
                    <YAxis
                      tick={{ fontSize: 12, fill: "#475569" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `₹${v}L`}
                    />
                    <Tooltip
                      formatter={(value, name) => [
                        value === null ? "Missing Filing" : `₹${Number(value).toFixed(2)} Lakhs`,
                        name
                      ]}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E2E8F0",
                        boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)"
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                    <ReferenceLine y={0} stroke="#94A3B8" />
                    <Bar
                      dataKey="revenue"
                      name="Revenue (₹ Lakhs)"
                      fill="#0F172A"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                    />
                    <Line
                      type="monotone"
                      dataKey="profit"
                      name="Net Profit (₹ Lakhs)"
                      stroke="#10B981"
                      strokeWidth={3}
                      dot={{ r: 4, fill: "#10B981", strokeWidth: 2, stroke: "#fff" }}
                      connectNulls={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Mobile-Friendly Navigation Tabs for Deep Dive */}
            <div className="flex gap-2 border-b border-slate-200 overflow-x-auto pb-px">
              <button
                onClick={() => setActiveTab("story")}
                className={`px-4 py-2.5 text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                  activeTab === "story"
                    ? "border-slate-900 text-slate-900"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                Year-by-Year Story ({parsed.financialSeries.length} yrs)
              </button>
              <button
                onClick={() => setActiveTab("audit")}
                className={`px-4 py-2.5 text-sm font-semibold border-b-2 whitespace-nowrap transition flex items-center gap-1.5 ${
                  activeTab === "audit"
                    ? "border-slate-900 text-slate-900"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                <span>Hidden Data Problems</span>
                <span className="px-1.5 py-0.5 text-xs rounded-full bg-amber-100 text-amber-800">
                  {parsed.auditIssues.length}
                </span>
              </button>
              <button
                onClick={() => setActiveTab("filings")}
                className={`px-4 py-2.5 text-sm font-semibold border-b-2 whitespace-nowrap transition ${
                  activeTab === "filings"
                    ? "border-slate-900 text-slate-900"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                All Clean Filings ({parsed.normalizedFilings.length})
              </button>
            </div>

            {/* TAB 1: Year-by-Year Story Timeline */}
            {activeTab === "story" && (
              <section className="space-y-4">
                {parsed.financialSeries.map((yearRow) => {
                  const yearEvents = parsed.normalizedFilings.filter(
                    (f) => f.effectiveFY === yearRow.fy && f.form.toLowerCase() !== "accounts"
                  );

                  return (
                    <div
                      key={yearRow.fy}
                      className={`rounded-2xl border p-5 transition ${
                        yearRow.isMissing
                          ? "bg-amber-50/40 border-dashed border-amber-300"
                          : "bg-white border-slate-200 shadow-sm"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                          <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-bold tabular-nums">
                            FY {yearRow.fy}
                          </span>
                          {yearRow.isMissing ? (
                            <span className="text-xs font-semibold text-amber-800">
                              Missing Annual Accounts & Return
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500">
                              Filing <strong className="text-slate-700">{yearRow.filingId}</strong> · Filed{" "}
                              {yearRow.filed}
                            </span>
                          )}
                        </div>

                        {!yearRow.isMissing && (
                          <div className="flex flex-wrap items-center gap-3 text-sm tabular-nums">
                            <div>
                              <span className="text-slate-500 text-xs mr-1">Revenue:</span>
                              <span className="font-bold text-slate-900">
                                {formatLakhs(
                                  applyTypoFix && yearRow.suspectedUnitTypo
                                    ? yearRow.adjustedRevenueLakhs
                                    : yearRow.revenueLakhs
                                )}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 text-xs mr-1">Profit:</span>
                              <span
                                className={`font-bold ${
                                  yearRow.profitLakhs < 0 ? "text-rose-600" : "text-emerald-600"
                                }`}
                              >
                                {formatLakhs(
                                  applyTypoFix && yearRow.suspectedUnitTypo
                                    ? yearRow.adjustedProfitLakhs
                                    : yearRow.profitLakhs
                                )}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Contextual Notes & Corporate Events */}
                      <div className="pt-3 space-y-2 text-sm text-slate-600">
                        {yearRow.isMissing && (
                          <p className="text-amber-900">
                            No financial statements were filed with MCA for FY {yearRow.fy}. However, board
                            and loan filings during this period show major structural changes below.
                          </p>
                        )}

                        {yearRow.suspectedUnitTypo && (
                          <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                            <strong>Data Anomaly Detected:</strong> Raw filing reported{" "}
                            <code>{yearRow.rawRevenue} lakhs</code> revenue and{" "}
                            <code>{yearRow.rawProfit} lakhs</code> profit—a 98.6% drop followed by a 126x
                            jump. {applyTypoFix ? "Currently displaying adjusted Crores equivalent (₹891L)." : "Showing raw unadjusted figure (₹8.91L)."}
                          </div>
                        )}

                        {yearRow.superseded?.length > 0 && (
                          <p className="text-xs text-slate-500">
                            <strong>Revision Note:</strong> Replaced earlier filing{" "}
                            {yearRow.superseded.map((s) => `${s.id} (Rev ₹${s.revLakhs}L)`).join(", ")}.
                          </p>
                        )}

                        {yearEvents.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {yearEvents.map((ev, idx) => (
                              <span
                                key={`${ev.id}-${idx}`}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs"
                              >
                                <Calendar className="w-3 h-3 text-slate-500" />
                                <strong>{ev.form}:</strong>
                                <span>
                                  {ev.name
                                    ? `${ev.name} (${ev.filedIso})`
                                    : ev.raised_inr
                                    ? `₹${(ev.raised_inr / 100000).toFixed(0)}L raised (${ev.filedIso})`
                                    : ev.amount_inr
                                    ? `₹${(ev.amount_inr / 10000000).toFixed(2)} Cr — ${ev.lender} (${ev.filedIso})`
                                    : ev.shareholders
                                    ? `${ev.shareholders} shareholders`
                                    : ev.directors
                                    ? `Directors: ${ev.directors.join(", ")}`
                                    : ev.filedIso}
                                </span>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </section>
            )}

            {/* TAB 2: Problems Hidden in the Data & How We Handled Them */}
            {activeTab === "audit" && (
              <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {parsed.auditIssues.map((issue) => {
                  const isCrit = issue.severity === "critical";
                  const isWarn = issue.severity === "warning";
                  return (
                    <div
                      key={issue.id}
                      className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                            isCrit
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : isWarn
                              ? "bg-amber-50 text-amber-800 border border-amber-200"
                              : "bg-sky-50 text-sky-700 border border-sky-200"
                          }`}
                        >
                          {issue.category}
                        </span>
                        {issue.filingIds?.length > 0 && (
                          <span className="text-xs font-mono text-slate-400">
                            {issue.filingIds.join(", ")}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">{issue.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{issue.detail}</p>
                    </div>
                  );
                })}
              </section>
            )}

            {/* TAB 3: Deduplicated Filings Table (Paginated for Very Long Inputs) */}
            {activeTab === "filings" && (
              <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                        <th className="py-3 px-4">ID</th>
                        <th className="py-3 px-4">Form</th>
                        <th className="py-3 px-4">Filed Date (ISO)</th>
                        <th className="py-3 px-4">FY</th>
                        <th className="py-3 px-4">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(showAllFilings
                        ? parsed.normalizedFilings
                        : parsed.normalizedFilings.slice(0, 25)
                      ).map((f, i) => (
                        <tr key={`${f.id}-${i}`} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-4 font-mono text-xs font-semibold text-slate-700">
                            {f.id}
                          </td>
                          <td className="py-2.5 px-4 font-medium text-slate-900">{f.form}</td>
                          <td className="py-2.5 px-4 text-slate-600 tabular-nums">{f.filedIso}</td>
                          <td className="py-2.5 px-4 text-slate-600">{f.financial_year || "—"}</td>
                          <td className="py-2.5 px-4 text-xs text-slate-600">
                            {f.revenue !== undefined &&
                              `Rev: ${f.revenue} ${f.unit || ""} | Profit: ${f.profit} ${f.unit || ""}`}
                            {f.directors && `Directors: ${f.directors.join(", ")}`}
                            {f.name && `Director: ${f.name}`}
                            {f.lender && `${f.lender} (₹${(f.amount_inr / 10000000).toFixed(2)} Cr)`}
                            {f.shares && `${f.shares.toLocaleString()} shares (₹${(f.raised_inr / 100000).toFixed(0)}L)`}
                            {f.shareholders && `${f.shareholders} shareholders`}
                            {f.note && ` · [${f.note}]`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {parsed.normalizedFilings.length > 25 && (
                  <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                    <span>
                      Showing {showAllFilings ? parsed.normalizedFilings.length : 25} of{" "}
                      {parsed.normalizedFilings.length} filings
                    </span>
                    <button
                      onClick={() => setShowAllFilings(!showAllFilings)}
                      className="font-semibold text-slate-900 underline"
                    >
                      {showAllFilings ? "Show less" : "Show all rows"}
                    </button>
                  </div>
                )}
              </section>
            )}
          </>
        )}

        {/* Interactive Data Playground & Edge-Case Tester */}
        <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-500" />
              <h2 className="text-sm font-bold text-slate-900">
                Inspect or Test Input JSON (Edge-Case Simulator)
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setRawText(JSON.stringify(TARANGINI_RAW_JSON, null, 2))}
                className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
              >
                Sample Company
              </button>
              <button
                onClick={() => setRawText("")}
                className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
              >
                Test Empty
              </button>
              <button
                onClick={() => setRawText('{ "company": "Broken Corp", "filings": [ { bad json ')}
                className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
              >
                Test Malformed
              </button>
              <button
                onClick={() => setRawText(generateStressTestJson())}
                className="px-2.5 py-1 text-xs font-medium rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
              >
                Test Very Long (250 Filings)
              </button>
            </div>
          </div>

          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={7}
            spellCheck={false}
            placeholder="Paste MCA filings JSON here..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </section>
      </main>
    </div>
  );
}
