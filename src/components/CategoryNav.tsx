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
    <aside className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3 shadow-sm space-y-2.5 transition-colors">
      
      {/* SIDEBAR TITLE & PROGRESS */}
      <div className="space-y-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-slate-900 dark:text-white font-bold text-xs">
            <div className="w-6 h-6 rounded-lg bg-sky-500/10 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <span>Secciones del Checklist</span>
          </div>
          <span className="text-[10px] font-extrabold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/60 px-2 py-0.5 rounded-full border border-sky-200 dark:border-sky-800/50">
            {stats.completionPercentage}%
          </span>
        </div>

        {/* PROGRESS BAR */}
        <div className="space-y-0.5">
          <div className="flex justify-between text-[10px] text-slate-500 font-medium">
            <span>Progreso General</span>
            <span className="font-bold text-slate-700 dark:text-slate-300">{stats.answeredItems} / {stats.totalItems}</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${stats.completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* SEARCH INPUT */}
      <div className="space-y-1">
        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <Search className="w-2.5 h-2.5 text-sky-500" />
          <span>Buscar Pregunta</span>
        </label>
        <div className="relative">
          <Search className="w-3 h-3 absolute left-2.5 top-2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Escriba palabra clave..."
            className="w-full bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 text-[11px] rounded-lg pl-7 pr-2.5 py-1 border border-slate-200 dark:border-slate-700 focus:border-sky-500 focus:ring-1 focus:ring-sky-500 focus:outline-none transition-all"
          />
        </div>
      </div>

      {/* STATUS FILTER PILLS */}
      <div className="space-y-1">
        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <ListFilter className="w-2.5 h-2.5 text-sky-500" />
          <span>Filtrar Estado</span>
        </label>
        <div className="grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => onStatusFilterChange('ALL')}
            className={`px-1.5 py-1 rounded-lg text-[10px] font-bold transition-all text-center cursor-pointer ${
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
            className={`px-1.5 py-1 rounded-lg text-[10px] font-bold transition-all text-center cursor-pointer ${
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
            className={`px-1.5 py-1 rounded-lg text-[10px] font-bold transition-all text-center cursor-pointer ${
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
      <div className="space-y-1 pt-1.5 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between pb-0.5">
          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Navegación de Secciones
          </span>
          <span className="text-[9px] font-bold text-slate-400">{categories.length} Secciones</span>
        </div>

        {/* ALL SECTIONS BUTTON */}
        <button
          type="button"
          onClick={() => onSelectCategory('TODAS')}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
            selectedCategory === 'TODAS'
              ? 'bg-sky-600 text-white shadow-sm shadow-sky-500/20'
              : 'bg-slate-50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800'
          }`}
        >
          <span>Mostrar Todas las Secciones</span>
          <span
            className={`text-[9px] px-1.5 py-0.5 rounded-full font-extrabold ${
              selectedCategory === 'TODAS'
                ? 'bg-sky-500/40 text-white'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {stats.answeredItems}/{stats.totalItems}
          </span>
        </button>

        {/* LIST OF CATEGORIES */}
        <div className="space-y-1 mt-1 pr-0.5 max-h-[calc(100vh-14rem)] overflow-y-auto custom-scrollbar">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.category;
            const isFinished = cat.total > 0 && cat.answered === cat.total;

            return (
              <button
                key={cat.category}
                type="button"
                onClick={() => onSelectCategory(cat.category)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer text-left ${
                  isSelected
                    ? 'bg-sky-600 text-white shadow-sm shadow-sky-500/20 font-bold'
                    : isFinished
                    ? 'bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-300 hover:bg-emerald-100/60 dark:hover:bg-emerald-900/30 border border-emerald-200/60 dark:border-emerald-900/40'
                    : 'bg-slate-50/80 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-1.5 truncate pr-1.5">
                  <span className="truncate">{cat.category}</span>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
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
                    <CheckCircle2 className={`w-3 h-3 ${isSelected ? 'text-white' : 'text-emerald-500'}`} />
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

