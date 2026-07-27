import React from 'react';
import { CategoryProgress, InspectionStats } from '../types/inspection';
import { Search, CheckCircle2, Sparkles, Filter, Layers, ListFilter, AlertCircle } from 'lucide-react';

interface CategoryNavProps {
  categories: CategoryProgress[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  stats: InspectionStats;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilter: 'ALL' | 'PENDING' | 'COMPLETED' | 'NON_COMPLIANT';
  onStatusFilterChange: (filter: 'ALL' | 'PENDING' | 'COMPLETED' | 'NON_COMPLIANT') => void;
}

export const CategoryNav: React.FC<CategoryNavProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  stats,
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange
}) => {
  return (
    <aside className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm space-y-5 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto custom-scrollbar transition-colors">
      
      {/* SIDEBAR TITLE & PROGRESS */}
      <div className="space-y-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <span>Secciones del Checklist</span>
          </div>
          <span className="text-[11px] font-extrabold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2.5 py-0.5 rounded-full border border-sky-200 dark:border-sky-800/50">
            {stats.completionPercentage}%
          </span>
        </div>

        {/* PROGRESS BAR */}
        <div className="space-y-1">
          <div className="flex justify-between text-[11px] text-slate-500 font-medium">
            <span>Progreso General</span>
            <span className="font-bold text-slate-700 dark:text-slate-300">{stats.answeredItems} / {stats.totalItems}</span>
          </div>
          <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${stats.completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* SEARCH INPUT */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <Search className="w-3 h-3 text-sky-500" />
          <span>Buscar Pregunta</span>
        </label>
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Escriba palabra clave..."
            className="w-full bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 text-xs rounded-xl pl-8 pr-3 py-2 border border-slate-200 dark:border-slate-700 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none transition-all"
          />
        </div>
      </div>

      {/* STATUS FILTER PILLS */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <ListFilter className="w-3 h-3 text-sky-500" />
          <span>Filtrar Estado</span>
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => onStatusFilterChange('ALL')}
            className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all text-center ${
              statusFilter === 'ALL'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-sm'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800/60 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            Todas ({stats.totalItems})
          </button>

          <button
            type="button"
            onClick={() => onStatusFilterChange('PENDING')}
            className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all text-center ${
              statusFilter === 'PENDING'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 hover:bg-amber-100'
            }`}
          >
            Pend ({stats.pendingItems})
          </button>

          <button
            type="button"
            onClick={() => onStatusFilterChange('NON_COMPLIANT')}
            className={`px-2 py-1.5 rounded-xl text-[11px] font-bold transition-all text-center ${
              statusFilter === 'NON_COMPLIANT'
                ? 'bg-rose-500 text-white shadow-sm'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 hover:bg-rose-100'
            }`}
          >
            Novedad ({stats.parcialCount + stats.noCumpleCount})
          </button>
        </div>
      </div>

      {/* CATEGORY TABS / LIST */}
      <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between pb-1">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Navegación de Secciones
          </span>
          <span className="text-[10px] text-slate-400">{categories.length} Secciones</span>
        </div>

        {/* ALL SECTIONS BUTTON */}
        <button
          type="button"
          onClick={() => onSelectCategory('TODAS')}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            selectedCategory === 'TODAS'
              ? 'bg-sky-600 text-white shadow-md shadow-sky-500/20'
              : 'bg-slate-50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800'
          }`}
        >
          <span>Mostrar Todas las Secciones</span>
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
              selectedCategory === 'TODAS'
                ? 'bg-sky-500/40 text-white'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {stats.answeredItems}/{stats.totalItems}
          </span>
        </button>

        {/* LIST OF CATEGORIES */}
        <div className="space-y-1 mt-1 max-h-[380px] lg:max-h-none overflow-y-auto custom-scrollbar pr-0.5">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.category;
            const isFinished = cat.total > 0 && cat.answered === cat.total;

            return (
              <button
                key={cat.category}
                type="button"
                onClick={() => onSelectCategory(cat.category)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                  isSelected
                    ? 'bg-sky-600 text-white shadow-md shadow-sky-500/20 font-bold'
                    : isFinished
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-300 hover:bg-emerald-100/60 dark:hover:bg-emerald-900/30 border border-emerald-200/60 dark:border-emerald-900/40'
                    : 'bg-slate-50/80 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2 truncate pr-2">
                  <span className="truncate">{cat.category}</span>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      isSelected
                        ? 'bg-sky-500/40 text-white'
                        : isFinished
                        ? 'bg-emerald-200/80 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-200'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {cat.answered}/{cat.total}
                  </span>
                  {isFinished && (
                    <CheckCircle2 className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-emerald-500'}`} />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

    </aside>
  );
};

