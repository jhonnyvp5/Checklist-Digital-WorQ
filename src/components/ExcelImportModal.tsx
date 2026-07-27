import React, { useState } from 'react';
import { InspectionItem } from '../types/inspection';
import { ExcelService } from '../services/excelService';
import { FileSpreadsheet, Upload, X, Check, RefreshCw, AlertCircle, FileCheck } from 'lucide-react';

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportItems: (newItems: InspectionItem[]) => void;
  onRestoreDefault: () => void;
}

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
  isOpen,
  onClose,
  onImportItems,
  onRestoreDefault
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<InspectionItem[] | null>(null);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    try {
      const items = await ExcelService.parseExcelFile(file);
      setParsedPreview(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido al leer el archivo Excel.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmImport = () => {
    if (parsedPreview && parsedPreview.length > 0) {
      onImportItems(parsedPreview);
      setParsedPreview(null);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-5">
        
        {/* HEADER */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Importar Cuestionario Excel
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sube tu propio archivo .xlsx para ampliar el checklist dinámicamente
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

        {/* UPLOAD AREA */}
        {!parsedPreview ? (
          <div className="space-y-4">
            <label className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-3xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-slate-50/50 dark:bg-slate-800/30">
              <Upload className="w-10 h-10 text-emerald-500 mb-2" />
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Arrastra tu archivo Excel aquí o haz clic para examinar
              </span>
              <span className="text-xs text-slate-400 mt-1">
                Formatos soportados: .xlsx, .xls, .csv
              </span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {loading && (
              <div className="text-center py-4 text-xs font-semibold text-emerald-600 flex items-center justify-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Analizando estructura del archivo Excel...</span>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-600 dark:text-slate-400 space-y-1">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                💡 Estructura recomendada en Excel:
              </span>
              <p>• Columna <strong className="text-slate-700 dark:text-slate-300">ÍTEM</strong> o N°</p>
              <p>• Columna <strong className="text-slate-700 dark:text-slate-300">DESCRIPCIÓN</strong> o Pregunta</p>
              <p>• Columna <strong className="text-slate-700 dark:text-slate-300">CATEGORÍA</strong> o Sección (opcional)</p>
            </div>
          </div>
        ) : (
          /* PREVIEW STATE */
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center gap-3">
              <FileCheck className="w-6 h-6 text-emerald-500 flex-shrink-0" />
              <div>
                <h4 className="text-xs font-bold uppercase">Lectura Exitosa</h4>
                <p className="text-xs">
                  Se detectaron <strong>{parsedPreview.length} ítems de inspección</strong> listos para importar.
                </p>
              </div>
            </div>

            <div className="max-h-48 overflow-y-auto space-y-1.5 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs">
              {parsedPreview.slice(0, 10).map((item) => (
                <div key={item.id} className="p-2 bg-white dark:bg-slate-800 rounded-xl flex items-center gap-2 shadow-xs">
                  <span className="font-bold text-emerald-600 w-5">{item.id}.</span>
                  <span className="text-slate-700 dark:text-slate-300 flex-1 truncate">{item.description}</span>
                  <span className="text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-md">{item.category}</span>
                </div>
              ))}
              {parsedPreview.length > 10 && (
                <div className="text-center text-slate-400 text-[11px] py-1">
                  ... y {parsedPreview.length - 10} preguntas más.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ACTIONS */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={onRestoreDefault}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 underline"
          >
            Restaurar Plantilla WorQ Original
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100"
            >
              Cancelar
            </button>

            {parsedPreview && (
              <button
                type="button"
                onClick={handleConfirmImport}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md transition-colors"
              >
                <Check className="w-4 h-4" />
                <span>Aplicar Cuestionario</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
