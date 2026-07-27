import React, { useEffect } from 'react';
import { InspectionSession, InspectionStats, CategoryProgress } from '../types/inspection';
import { FileText, FileSpreadsheet, RotateCcw, Edit3, CheckCircle2, AlertTriangle, XCircle, ShieldCheck, Sparkles, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

interface SummaryDashboardProps {
  session: InspectionSession;
  stats: InspectionStats;
  categories: CategoryProgress[];
  onGeneratePdf: () => void;
  onExportExcel: () => void;
  onEditResponses: () => void;
  onNewInspection: () => void;
  isPdfLoading: boolean;
}

export const SummaryDashboard: React.FC<SummaryDashboardProps> = ({
  session,
  stats,
  categories,
  onGeneratePdf,
  onExportExcel,
  onEditResponses,
  onNewInspection,
  isPdfLoading
}) => {

  useEffect(() => {
    if (stats.compliancePercentage >= 75) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [stats.compliancePercentage]);

  const nonCompliantResponses = session.items
    .map(item => ({ item, resp: session.responses[item.id] }))
    .filter(pair => pair.resp && (pair.resp.status === 'PARCIALMENTE' || pair.resp.status === 'NO_CUMPLE'));

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      
      {/* EXECUTIVE HEADER */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 text-xs font-semibold px-3 py-1 rounded-full border border-sky-200 dark:border-sky-800/60">
              <ShieldCheck className="w-4 h-4" />
              <span>Resultado Oficial de la Evaluación</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              RESUMEN DE INSPECCIÓN DE INSTALACIONES
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {session.metadata.establecimiento} • {session.metadata.piso} • Inspector: {session.metadata.inspector || 'N/A'}
            </p>
          </div>

          {/* ACTION BUTTONS TOP */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onGeneratePdf}
              disabled={isPdfLoading}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 text-white font-bold text-sm px-6 py-3.5 rounded-2xl shadow-lg shadow-sky-500/20 active:scale-98 transition-all disabled:opacity-50"
            >
              <FileText className="w-4 h-4" />
              <span>{isPdfLoading ? 'Generando PDF...' : 'Generar PDF'}</span>
            </button>

            <button
              onClick={onExportExcel}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm px-5 py-3.5 rounded-2xl shadow-lg shadow-emerald-600/20 active:scale-98 transition-all"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Exportar Excel</span>
            </button>
          </div>
        </div>
      </div>

      {/* CIRCULAR GAUGE & STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* CIRCULAR GAUGE CARD */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col items-center justify-center text-center space-y-4">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Nivel de Cumplimiento Global
          </div>

          <div className="relative w-40 h-40 flex items-center justify-center">
            {/* SVG CIRCULAR PROGRESS */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="64"
                stroke="currentColor"
                strokeWidth="14"
                className="text-slate-100 dark:text-slate-800"
                fill="transparent"
              />
              <circle
                cx="80"
                cy="80"
                r="64"
                stroke={stats.levelColor}
                strokeWidth="14"
                strokeDasharray={402}
                strokeDashoffset={402 - (402 * stats.compliancePercentage) / 100}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
                fill="transparent"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-slate-900 dark:text-white" style={{ color: stats.levelColor }}>
                {stats.compliancePercentage}%
              </span>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Puntaje Obtenido
              </span>
            </div>
          </div>

          <div
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold text-white shadow-sm"
            style={{ backgroundColor: stats.levelColor }}
          >
            <Award className="w-3.5 h-3.5" />
            <span>{stats.level}</span>
          </div>
        </div>

        {/* METRICS COUNTERS GRID */}
        <div className="md:col-span-2 grid grid-cols-2 gap-4">
          
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Ítems Evaluados
            </div>
            <div className="text-3xl font-black text-slate-900 dark:text-white">
              {stats.totalItems}
            </div>
            <div className="text-[11px] text-slate-500">
              100% Respondido
            </div>
          </div>

          {/* CUMPLE */}
          <div className="bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-5 shadow-sm space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>🟢 Cumple</span>
            </div>
            <div className="text-3xl font-black text-emerald-700 dark:text-emerald-400">
              {stats.cumpleCount}
            </div>
            <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              {Math.round((stats.cumpleCount / (stats.totalItems || 1)) * 100)}% del total
            </div>
          </div>

          {/* PARCIALMENTE */}
          <div className="bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-5 shadow-sm space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>🟡 Parcialmente</span>
            </div>
            <div className="text-3xl font-black text-amber-700 dark:text-amber-400">
              {stats.parcialCount}
            </div>
            <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
              {Math.round((stats.parcialCount / (stats.totalItems || 1)) * 100)}% del total
            </div>
          </div>

          {/* NO CUMPLE */}
          <div className="bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 rounded-2xl p-5 shadow-sm space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-rose-800 dark:text-rose-300">
              <XCircle className="w-4 h-4 text-rose-500" />
              <span>🔴 No Cumple</span>
            </div>
            <div className="text-3xl font-black text-rose-700 dark:text-rose-400">
              {stats.noCumpleCount}
            </div>
            <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
              {Math.round((stats.noCumpleCount / (stats.totalItems || 1)) * 100)}% del total
            </div>
          </div>

        </div>

      </div>

      {/* CATEGORY PROGRESS BREAKDOWN */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-sky-500" />
          <span>Desglose por Secciones Evaluadas</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {categories.map((cat) => (
            <div key={cat.category} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex justify-between text-xs font-semibold text-slate-800 dark:text-slate-200">
                <span>{cat.category}</span>
                <span className="font-bold text-sky-600 dark:text-sky-400">{cat.scorePercentage}%</span>
              </div>

              <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    cat.scorePercentage >= 90 ? 'bg-emerald-500' :
                    cat.scorePercentage >= 75 ? 'bg-sky-500' :
                    cat.scorePercentage >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                  }`}
                  style={{ width: `${cat.scorePercentage}%` }}
                />
              </div>

              <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                <span>Total: {cat.total} ítems</span>
                <span className="space-x-1">
                  <span className="text-emerald-600 font-semibold">{cat.cumpleCount} C</span> • 
                  <span className="text-amber-600 font-semibold"> {cat.parcialCount} P</span> • 
                  <span className="text-rose-600 font-semibold"> {cat.noCumpleCount} NC</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* NON-COMPLIANT FINDINGS LIST */}
      {nonCompliantResponses.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <span>Novedades y Observaciones ({nonCompliantResponses.length})</span>
            </h3>
            <span className="text-xs text-slate-500">Requieren plan de acción</span>
          </div>

          <div className="space-y-3">
            {nonCompliantResponses.map(({ item, resp }) => (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border ${
                  resp?.status === 'NO_CUMPLE'
                    ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40'
                    : 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-slate-900 text-white font-bold text-[10px] flex items-center justify-center">
                        {item.id}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 uppercase">
                        {item.category}
                      </span>
                    </div>
                    <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                      {item.description}
                    </h5>
                    {resp?.observation && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 italic pt-1">
                        "{resp.observation}"
                      </p>
                    )}
                  </div>

                  <span
                    className={`text-[10px] font-extrabold px-2.5 py-1 rounded-lg ${
                      resp?.status === 'NO_CUMPLE'
                        ? 'bg-rose-500 text-white'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    {resp?.status === 'NO_CUMPLE' ? 'NO CUMPLE' : 'PARCIAL'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BOTTOM FOOTER ACTIONS */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={onEditResponses}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs px-5 py-3 rounded-xl transition-colors"
        >
          <Edit3 className="w-4 h-4" />
          <span>Revisar / Modificar Respuestas</span>
        </button>

        <button
          onClick={onNewInspection}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs px-6 py-3 rounded-xl hover:opacity-90 transition-opacity"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Iniciar Nueva Inspección</span>
        </button>
      </div>

    </div>
  );
};
