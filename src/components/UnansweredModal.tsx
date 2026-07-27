import React from 'react';
import { InspectionItem } from '../types/inspection';
import { AlertCircle, X, ArrowRight } from 'lucide-react';

interface UnansweredModalProps {
  isOpen: boolean;
  onClose: () => void;
  unansweredItems: InspectionItem[];
  onJumpToItem: (itemId: number) => void;
}

export const UnansweredModal: React.FC<UnansweredModalProps> = ({
  isOpen,
  onClose,
  unansweredItems,
  onJumpToItem
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 rounded-xl">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Preguntas Pendientes ({unansweredItems.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Debe responder todos los ítems antes de finalizar.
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

        <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
          {unansweredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                onJumpToItem(item.id);
                onClose();
              }}
              className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 hover:bg-sky-50 dark:hover:bg-sky-950/40 border border-slate-100 dark:border-slate-700/60 cursor-pointer group transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-lg bg-amber-500 text-white font-bold text-xs flex items-center justify-center">
                  {item.id}
                </span>
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">
                    {item.category}
                  </span>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                    {item.description}
                  </p>
                </div>
              </div>

              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-sky-500 transition-colors" />
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="w-full sm:w-auto bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold text-xs px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity"
          >
            Entendido, ir a responder
          </button>
        </div>

      </div>
    </div>
  );
};
