import React from 'react';
import { BookOpen, X, Code2, Layers, FileSpreadsheet, Terminal, CheckCircle2 } from 'lucide-react';

interface DocumentationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DocumentationModal: React.FC<DocumentationModalProps> = ({
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        
        {/* HEADER */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Documentación de Arquitectura e Instrucciones
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Guía técnica para desarrollo, extensión de checklist y ejecución
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* CLEAN ARCHITECTURE OVERVIEW */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-500" />
            <span>1. Arquitectura de Software (Clean Architecture)</span>
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/60 space-y-1">
              <span className="font-bold text-sky-600 dark:text-sky-400">Presentation</span>
              <p className="text-slate-600 dark:text-slate-400">UI Components, Views, Modals, Forms and Theme Controllers.</p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/60 space-y-1">
              <span className="font-bold text-emerald-600 dark:text-emerald-400">Domain</span>
              <p className="text-slate-600 dark:text-slate-400">Entities, Types, Inspection Rules, Score Calculator utilities.</p>
            </div>
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/60 space-y-1">
              <span className="font-bold text-indigo-600 dark:text-indigo-400">Data & Services</span>
              <p className="text-slate-600 dark:text-slate-400">Excel Importer, PDF Generator, LocalStorage Persistence.</p>
            </div>
          </div>
        </div>

        {/* DYNAMIC EXCEL EXTENSION */}
        <div className="space-y-2">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
            <span>2. Ampliación Dinámica sin Modificar Código</span>
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Puedes cargar cualquier archivo <strong className="text-slate-800 dark:text-slate-200">.xlsx, .xls o .csv</strong>. El parser mapea automáticamente las columnas <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-sky-600">Ítem</code>, <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-sky-600">Descripción</code> y <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-sky-600">Categoría</code> para reconstruir dinámicamente el checklist interactivo.
          </p>
        </div>

        {/* SOLID & CODE QUALITY */}
        <div className="space-y-2">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-amber-500" />
            <span>3. Buenas Prácticas y Principios SOLID</span>
          </h4>
          <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1 list-disc list-inside">
            <li><strong>Single Responsibility:</strong> Servicios aislados para almacenamiento, PDF e importación Excel.</li>
            <li><strong>Open/Closed:</strong> El checklist es extensible mediante archivos externos sin tocar el código fuente.</li>
            <li><strong>Componentes Reutilizables:</strong> Modales, tarjetas de preguntas y navegación desacoplados.</li>
          </ul>
        </div>

        {/* INSTRUCTIONS TO RUN */}
        <div className="space-y-2">
          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-purple-500" />
            <span>4. Instrucciones para Ejecutar y Compilar</span>
          </h4>
          <div className="bg-slate-950 text-slate-200 p-4 rounded-2xl text-xs font-mono space-y-2 overflow-x-auto">
            <div># 1. Instalar dependencias</div>
            <div className="text-emerald-400">npm install</div>
            <div className="pt-2"># 2. Iniciar servidor de desarrollo (Puerto 3000)</div>
            <div className="text-emerald-400">npm run dev</div>
            <div className="pt-2"># 3. Compilar para producción</div>
            <div className="text-emerald-400">npm run build</div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md transition-colors"
          >
            Entendido
          </button>
        </div>

      </div>
    </div>
  );
};
