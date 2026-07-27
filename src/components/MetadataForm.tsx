import React, { useState, useEffect } from 'react';
import { InspectionMetadata, InspectionStats } from '../types/inspection';
import { Building2, UserCheck, ShieldCheck, Calendar, Clock, Play, ArrowRight, FileSpreadsheet, Sparkles, Layers, AlertCircle, RefreshCw } from 'lucide-react';
import { getSystemLocalDate, getSystemLocalTime } from '../utils/dateUtils';

interface MetadataFormProps {
  metadata: InspectionMetadata;
  onChangeMetadata: (field: keyof InspectionMetadata, value: string) => void;
  onStartInspection: () => void;
  stats: InspectionStats;
  hasExistingDraft: boolean;
  onOpenExcelModal: () => void;
}

export const ESTABLECIMIENTO_OPTIONS = [
  'Edificio Pacífica Center - Guayaquil',
  'Edificio MetroPark - Guayaquil'
];

export const PISO_OPTIONS = [
  'Planta Baja - MetroPark',
  'Piso 1 - MetroPark',
  'Piso 3 - Pacifica Center',
  'Piso 5 - Pacifica Center',
  'Piso 8 - Pacifica Center',
  'Piso 10 - Pacifica Center',
  'Piso 11 - Pacifica Center'
];

export const MetadataForm: React.FC<MetadataFormProps> = ({
  metadata,
  onChangeMetadata,
  onStartInspection,
  stats,
  hasExistingDraft,
  onOpenExcelModal
}) => {
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  // Default fecha and hora to current system moment if not set
  useEffect(() => {
    const currentDate = getSystemLocalDate();
    const currentTime = getSystemLocalTime();

    if (!metadata.fecha) {
      onChangeMetadata('fecha', currentDate);
    }
    if (!metadata.hora) {
      onChangeMetadata('hora', currentTime);
    }
  }, []);

  const isFieldEmpty = (val: string) => !val || val.trim() === '';

  const handleStart = () => {
    const currentDate = getSystemLocalDate();
    const currentTime = getSystemLocalTime();

    let currentFecha = metadata.fecha;
    let currentHora = metadata.hora;

    if (!currentFecha) {
      currentFecha = currentDate;
      onChangeMetadata('fecha', currentDate);
    }
    if (!currentHora) {
      currentHora = currentTime;
      onChangeMetadata('hora', currentTime);
    }

    const isComplete =
      !isFieldEmpty(metadata.establecimiento) &&
      !isFieldEmpty(metadata.piso) &&
      !isFieldEmpty(metadata.administrador) &&
      !isFieldEmpty(metadata.inspector) &&
      !isFieldEmpty(currentFecha) &&
      !isFieldEmpty(currentHora);

    if (!isComplete) {
      setShowErrorAlert(true);
      window.scrollTo({ top: 300, behavior: 'smooth' });
    } else {
      setShowErrorAlert(false);
      onStartInspection();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      
      {/* HERO BANNER CARD */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 text-white rounded-3xl p-8 sm:p-10 shadow-xl mb-8">
        {/* Background decorative glows */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 bg-sky-500/20 text-sky-300 text-xs font-semibold px-3 py-1 rounded-full border border-sky-400/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Plataforma Digital de Calidad WorQ</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              CHECKLIST DE INSPECCIÓN DE INSTALACIONES
            </h1>
            <p className="text-slate-300 text-sm max-w-xl leading-relaxed">
              Complete los datos generales de la sede para iniciar la auditoría operativa. Todos los campos de esta sección son obligatorios para continuar.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 min-w-[200px] text-center">
            <div className="text-xs font-semibold text-sky-200 uppercase tracking-wider">
              Ítems a Evaluar
            </div>
            <div className="text-3xl font-black text-white mt-1">
              {stats.totalItems}
            </div>
            <div className="text-[11px] text-slate-300 mt-1">
              Categorías Organizadas
            </div>
          </div>
        </div>
      </div>

      {/* DRAFT RESUME ALERT */}
      {hasExistingDraft && stats.answeredItems > 0 && (
        <div className="mb-6 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold text-lg">
              {stats.completionPercentage}%
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Inspección en Curso Detectada
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Has completado {stats.answeredItems} de {stats.totalItems} preguntas.
              </p>
            </div>
          </div>
          <button
            onClick={handleStart}
            className="flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-md transition-colors"
          >
            <span>Empezar Inspección</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* FORM CARD */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 rounded-xl">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Información del Establecimiento
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ingrese los detalles de la ubicación y responsables
              </p>
            </div>
          </div>

          <button
            onClick={onOpenExcelModal}
            className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800/60 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Cargar otro Excel</span>
          </button>
        </div>

        {/* VALIDATION ERROR BANNER */}
        {showErrorAlert && (
          <div className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/80 rounded-2xl p-4 flex items-start gap-3 text-rose-800 dark:text-rose-200 animate-fadeIn">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <h5 className="font-bold text-sm">Campos obligatorios incompletos</h5>
              <p>
                Por favor complete todos los datos de la sección <strong>1. Datos</strong> (Establecimiento, Piso/Área, Administrador, Inspector, Fecha y Hora) para poder continuar a la sección <strong>2. Checklist</strong>.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* ESTABLECIMIENTO (DROPDOWN) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-sky-500" />
                Establecimiento / Sede *
              </span>
              {showErrorAlert && isFieldEmpty(metadata.establecimiento) && (
                <span className="text-[10px] text-rose-500 font-bold">Requerido</span>
              )}
            </label>
            <select
              value={metadata.establecimiento}
              onChange={(e) => {
                onChangeMetadata('establecimiento', e.target.value);
                if (showErrorAlert) setShowErrorAlert(false);
              }}
              className={`w-full bg-slate-50 dark:bg-slate-800/60 border rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 transition-all ${
                showErrorAlert && isFieldEmpty(metadata.establecimiento)
                  ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                  : 'border-slate-200 dark:border-slate-700 focus:ring-sky-500 dark:focus:ring-sky-400'
              }`}
            >
              <option value="">-- Seleccione un Establecimiento --</option>
              {ESTABLECIMIENTO_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
              {/* Fallback if existing custom value not in list */}
              {metadata.establecimiento && !ESTABLECIMIENTO_OPTIONS.includes(metadata.establecimiento) && (
                <option value={metadata.establecimiento}>
                  {metadata.establecimiento}
                </option>
              )}
            </select>
          </div>

          {/* PISO / SECTOR (DROPDOWN) */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-500" />
                Piso / Área *
              </span>
              {showErrorAlert && isFieldEmpty(metadata.piso) && (
                <span className="text-[10px] text-rose-500 font-bold">Requerido</span>
              )}
            </label>
            <select
              value={metadata.piso}
              onChange={(e) => {
                onChangeMetadata('piso', e.target.value);
                if (showErrorAlert) setShowErrorAlert(false);
              }}
              className={`w-full bg-slate-50 dark:bg-slate-800/60 border rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 transition-all ${
                showErrorAlert && isFieldEmpty(metadata.piso)
                  ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                  : 'border-slate-200 dark:border-slate-700 focus:ring-sky-500 dark:focus:ring-sky-400'
              }`}
            >
              <option value="">-- Seleccione Piso / Área --</option>
              {PISO_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
              {/* Fallback if existing custom value not in list */}
              {metadata.piso && !PISO_OPTIONS.includes(metadata.piso) && (
                <option value={metadata.piso}>
                  {metadata.piso}
                </option>
              )}
            </select>
          </div>

          {/* ADMINISTRADOR */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-sky-500" />
                Administrador de la Sede *
              </span>
              {showErrorAlert && isFieldEmpty(metadata.administrador) && (
                <span className="text-[10px] text-rose-500 font-bold">Requerido</span>
              )}
            </label>
            <input
              type="text"
              value={metadata.administrador}
              onChange={(e) => {
                onChangeMetadata('administrador', e.target.value);
                if (showErrorAlert) setShowErrorAlert(false);
              }}
              placeholder="Ej: Ing. Carlos Mendoza"
              className={`w-full bg-slate-50 dark:bg-slate-800/60 border rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 transition-all ${
                showErrorAlert && isFieldEmpty(metadata.administrador)
                  ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                  : 'border-slate-200 dark:border-slate-700 focus:ring-sky-500 dark:focus:ring-sky-400'
              }`}
            />
          </div>

          {/* INSPECTOR */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-500" />
                Inspector Evaluador *
              </span>
              {showErrorAlert && isFieldEmpty(metadata.inspector) && (
                <span className="text-[10px] text-rose-500 font-bold">Requerido</span>
              )}
            </label>
            <input
              type="text"
              value={metadata.inspector}
              onChange={(e) => {
                onChangeMetadata('inspector', e.target.value);
                if (showErrorAlert) setShowErrorAlert(false);
              }}
              placeholder="Ej: Ing. María José Fernández"
              className={`w-full bg-slate-50 dark:bg-slate-800/60 border rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 transition-all ${
                showErrorAlert && isFieldEmpty(metadata.inspector)
                  ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                  : 'border-slate-200 dark:border-slate-700 focus:ring-sky-500 dark:focus:ring-sky-400'
              }`}
            />
          </div>

          {/* FECHA */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-sky-500" />
                Fecha de Inspección *
              </span>
              <button
                type="button"
                onClick={() => {
                  onChangeMetadata('fecha', getSystemLocalDate());
                  if (showErrorAlert) setShowErrorAlert(false);
                }}
                className="text-[10px] font-bold text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300 flex items-center gap-1 cursor-pointer bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded-md border border-sky-200 dark:border-sky-800"
                title="Actualizar a la fecha del sistema"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Fecha del sistema</span>
              </button>
            </label>
            <input
              type="date"
              value={metadata.fecha}
              onChange={(e) => {
                onChangeMetadata('fecha', e.target.value);
                if (showErrorAlert) setShowErrorAlert(false);
              }}
              className={`w-full bg-slate-50 dark:bg-slate-800/60 border rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 transition-all ${
                showErrorAlert && isFieldEmpty(metadata.fecha)
                  ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                  : 'border-slate-200 dark:border-slate-700 focus:ring-sky-500 dark:focus:ring-sky-400'
              }`}
            />
          </div>

          {/* HORA */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-sky-500" />
                Hora de Inicio *
              </span>
              <button
                type="button"
                onClick={() => {
                  onChangeMetadata('hora', getSystemLocalTime());
                  if (showErrorAlert) setShowErrorAlert(false);
                }}
                className="text-[10px] font-bold text-sky-600 hover:text-sky-700 dark:text-sky-400 dark:hover:text-sky-300 flex items-center gap-1 cursor-pointer bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded-md border border-sky-200 dark:border-sky-800"
                title="Actualizar a la hora del sistema"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Hora del sistema</span>
              </button>
            </label>
            <input
              type="time"
              value={metadata.hora}
              onChange={(e) => {
                onChangeMetadata('hora', e.target.value);
                if (showErrorAlert) setShowErrorAlert(false);
              }}
              className={`w-full bg-slate-50 dark:bg-slate-800/60 border rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 transition-all ${
                showErrorAlert && isFieldEmpty(metadata.hora)
                  ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                  : 'border-slate-200 dark:border-slate-700 focus:ring-sky-500 dark:focus:ring-sky-400'
              }`}
            />
          </div>

        </div>

        {/* START BUTTON */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Criterios de Evaluación: <span className="text-emerald-600 font-semibold">🟢 Cumple (2 pts)</span> • <span className="text-amber-600 font-semibold">🟡 Parcialmente (1 pt)</span> • <span className="text-rose-600 font-semibold">🔴 No cumple (0 pts)</span>
          </div>

          <button
            type="button"
            onClick={handleStart}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 text-white font-bold text-sm px-8 py-3.5 rounded-2xl shadow-lg shadow-sky-500/25 active:scale-98 transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Empezar Inspección</span>
          </button>
        </div>

      </div>
    </div>
  );
};

