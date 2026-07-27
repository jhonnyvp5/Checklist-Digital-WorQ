import React from 'react';
import { FileSpreadsheet, RotateCcw, BookOpen, Sun, Moon, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  onOpenExcelImport: () => void;
  onOpenDocs: () => void;
  onResetSession: () => void;
  autoSavedAt: string | null;
  activeStep: 'form' | 'checklist' | 'summary';
  setActiveStep: (step: 'form' | 'checklist' | 'summary') => void;
}

export const Header: React.FC<HeaderProps> = ({
  darkMode,
  setDarkMode,
  onOpenExcelImport,
  onOpenDocs,
  onResetSession,
  autoSavedAt,
  activeStep,
  setActiveStep
}) => {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* BRAND & LOGO */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveStep('form')}>
          <div className="bg-gradient-to-tr from-sky-600 to-cyan-500 text-white font-extrabold text-xl px-3 py-1.5 rounded-xl shadow-md shadow-sky-500/20 flex items-center gap-1.5">
            <ShieldCheck className="w-5 h-5 text-sky-100" />
            <span>Digital WorQ</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-none">
              INSPECCIÓN DE INSTALACIONES
            </h1>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
              Gestión Digital de Calidad
            </p>
          </div>
        </div>

        {/* STEP NAVIGATION BADGES */}
        <div className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300">
          <button
            onClick={() => setActiveStep('form')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeStep === 'form'
                ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            1. Datos
          </button>
          <button
            onClick={() => setActiveStep('checklist')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeStep === 'checklist'
                ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            2. Checklist
          </button>
          <button
            onClick={() => setActiveStep('summary')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeStep === 'summary'
                ? 'bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-400 shadow-sm'
                : 'hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            3. Resumen & PDF
          </button>
        </div>

        {/* RIGHT ACTIONS */}
        <div className="flex items-center gap-2">
          {/* AUTO-SAVE STATUS INDICATOR */}
          {autoSavedAt && (
            <div className="hidden lg:flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800/50">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Guardado {autoSavedAt}</span>
            </div>
          )}

          {/* EXCEL IMPORT BUTTON */}
          <button
            onClick={onOpenExcelImport}
            className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/60 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 transition-colors"
            title="Cargar nuevo archivo Excel de checklist"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">Cargar Excel</span>
          </button>

          {/* DOCS BUTTON */}
          <button
            onClick={onOpenDocs}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-3 py-1.5 rounded-xl transition-colors"
            title="Documentación de Arquitectura e Instrucciones"
          >
            <BookOpen className="w-4 h-4 text-sky-500" />
            <span className="hidden sm:inline">Docs & Guía</span>
          </button>

          {/* RESET / RESTART BUTTON */}
          <button
            onClick={onResetSession}
            className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors"
            title="Reiniciar Inspección"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* DARK MODE TOGGLE */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors"
            title={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>

      </div>
    </header>
  );
};
