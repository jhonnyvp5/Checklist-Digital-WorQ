import React, { useRef } from 'react';
import { InspectionItem, ItemResponse, ComplianceStatus } from '../types/inspection';
import { CheckCircle2, AlertTriangle, XCircle, Camera, Trash2, MessageSquare, Check } from 'lucide-react';

interface QuestionCardProps {
  item: InspectionItem;
  response: ItemResponse | undefined;
  onUpdateResponse: (itemId: number, status: ComplianceStatus, observation?: string, photos?: string[]) => void;
  index: number;
}

const PRESET_OBSERVATIONS = [
  'Limpio y en buen estado',
  'Requiere mantenimiento preventivo',
  'Suciedad acumulada',
  'Desgaste visible',
  'No operativo',
  'Falta insumos'
];

export const QuestionCard: React.FC<QuestionCardProps> = ({
  item,
  response,
  onUpdateResponse,
  index
}) => {
  const currentStatus = response?.status || 'PENDIENTE';
  const currentObservation = response?.observation || '';
  const currentPhotos = response?.photos || [];
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleStatusChange = (newStatus: ComplianceStatus) => {
    onUpdateResponse(item.id, newStatus, currentObservation, currentPhotos);
  };

  const handleObservationChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    onUpdateResponse(item.id, currentStatus, e.target.value, currentPhotos);
  };

  const handleApplyPreset = (presetText: string) => {
    const updated = currentObservation
      ? `${currentObservation}. ${presetText}`
      : presetText;
    onUpdateResponse(item.id, currentStatus, updated, currentPhotos);
  };

  const handleAddPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      const file = files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        onUpdateResponse(item.id, currentStatus, currentObservation, [...currentPhotos, base64]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = (photoIdx: number) => {
    const updatedPhotos = currentPhotos.filter((_, i) => i !== photoIdx);
    onUpdateResponse(item.id, currentStatus, currentObservation, updatedPhotos);
  };

  return (
    <div
      id={`item-card-${item.id}`}
      className={`relative bg-white dark:bg-slate-900 border rounded-2xl p-3 sm:p-4 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden ${
        currentStatus === 'CUMPLE'
          ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/10'
          : currentStatus === 'PARCIALMENTE'
          ? 'border-amber-300 dark:border-amber-800/80 bg-amber-50/20'
          : currentStatus === 'NO_CUMPLE'
          ? 'border-rose-300 dark:border-rose-800/80 bg-rose-50/20'
          : 'border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* LEFT COMPLIANCE ACCENT BAR */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1.5 transition-colors ${
          currentStatus === 'CUMPLE'
            ? 'bg-emerald-500'
            : currentStatus === 'PARCIALMENTE'
            ? 'bg-amber-500'
            : currentStatus === 'NO_CUMPLE'
            ? 'bg-rose-500'
            : 'bg-slate-200 dark:bg-slate-700'
        }`}
      />

      <div className="pl-2 space-y-2.5">
        
        {/* COMPACT TOP ROW: NUMBER, CATEGORY TAG, STATUS BADGE */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-black px-2 py-0.5 rounded-lg flex items-center justify-center transition-all ${
                currentStatus === 'CUMPLE'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : currentStatus === 'PARCIALMENTE'
                  ? 'bg-amber-500 text-white shadow-sm'
                  : currentStatus === 'NO_CUMPLE'
                  ? 'bg-rose-500 text-white shadow-sm'
                  : 'bg-emerald-600 text-white'
              }`}
            >
              #{item.id}
            </span>

            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200/60 dark:border-slate-700/60">
              {item.category}
            </span>
          </div>

          {currentStatus !== 'PENDIENTE' && (
            <span
              className={`text-[10px] font-black tracking-wider px-2.5 py-0.5 rounded-full uppercase ${
                currentStatus === 'CUMPLE'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-800'
                  : currentStatus === 'PARCIALMENTE'
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300/60 dark:border-amber-800'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300/60 dark:border-rose-800'
              }`}
            >
              {currentStatus === 'CUMPLE' ? 'CUMPLE' : currentStatus === 'PARCIALMENTE' ? 'PARCIAL' : 'NO CUMPLE'}
            </span>
          )}
        </div>

        {/* ITEM DESCRIPTION */}
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug">
          {item.description}
        </h4>

        {/* COMPACT ACTION BUTTONS ROW */}
        <div className="grid grid-cols-3 gap-2 pt-0.5">
          {/* CUMPLE */}
          <button
            type="button"
            onClick={() => handleStatusChange('CUMPLE')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border-2 font-bold text-xs transition-all cursor-pointer active:scale-95 ${
              currentStatus === 'CUMPLE'
                ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:border-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20'
            }`}
          >
            <CheckCircle2 className={`w-3.5 h-3.5 ${currentStatus === 'CUMPLE' ? 'text-white' : 'text-emerald-500'}`} />
            <span>Cumple</span>
          </button>

          {/* PARCIAL */}
          <button
            type="button"
            onClick={() => handleStatusChange('PARCIALMENTE')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border-2 font-bold text-xs transition-all cursor-pointer active:scale-95 ${
              currentStatus === 'PARCIALMENTE'
                ? 'bg-amber-500 border-amber-500 text-white shadow-sm shadow-amber-500/30'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:border-amber-400 hover:bg-amber-50/50 dark:hover:bg-amber-950/20'
            }`}
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${currentStatus === 'PARCIALMENTE' ? 'text-white' : 'text-amber-500'}`} />
            <span>Parcial</span>
          </button>

          {/* NO CUMPLE */}
          <button
            type="button"
            onClick={() => handleStatusChange('NO_CUMPLE')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border-2 font-bold text-xs transition-all cursor-pointer active:scale-95 ${
              currentStatus === 'NO_CUMPLE'
                ? 'bg-rose-500 border-rose-500 text-white shadow-sm shadow-rose-500/30'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:border-rose-400 hover:bg-rose-50/50 dark:hover:bg-rose-950/20'
            }`}
          >
            <XCircle className={`w-3.5 h-3.5 ${currentStatus === 'NO_CUMPLE' ? 'text-white' : 'text-rose-500'}`} />
            <span>No Cumple</span>
          </button>
        </div>

        {/* OBSERVATION & PHOTO SECTION */}
        <div className="pt-1.5 space-y-2 border-t border-slate-100 dark:border-slate-800/80">
          
          {/* COMPACT INPUT */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <MessageSquare className="w-3 h-3 text-sky-500" />
                <span>Observación / Comentario (Opcional)</span>
              </label>
              {currentObservation && (
                <button
                  type="button"
                  onClick={() => onUpdateResponse(item.id, currentStatus, '', currentPhotos)}
                  className="text-[10px] text-slate-400 hover:text-rose-500 transition-colors"
                >
                  Limpiar
                </button>
              )}
            </div>

            <input
              type="text"
              value={currentObservation}
              onChange={handleObservationChange}
              placeholder="Agregar notas o aclaraciones adicionales..."
              className="w-full bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-sky-500 transition-all"
            />

            {/* PRESET TAGS FOR PARCIAL/NO_CUMPLE */}
            {(currentStatus === 'PARCIALMENTE' || currentStatus === 'NO_CUMPLE') && (
              <div className="flex flex-wrap gap-1 pt-0.5">
                {PRESET_OBSERVATIONS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="text-[9px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-sky-950/60 hover:text-sky-600 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-lg transition-colors cursor-pointer"
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ATTACH PHOTO BAR */}
          <div className="flex items-center justify-between pt-0.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-sky-600 dark:hover:text-sky-400 px-2.5 py-1 rounded-lg border border-slate-200/80 dark:border-slate-700 transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 text-sky-500" />
              <span>Adjuntar Foto {currentPhotos.length > 0 ? `(${currentPhotos.length})` : ''}</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAddPhoto}
              accept="image/*"
              className="hidden"
            />

            {currentPhotos.length > 0 && (
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <Check className="w-3 h-3" />
                {currentPhotos.length} {currentPhotos.length === 1 ? 'foto' : 'fotos'}
              </span>
            )}
          </div>

          {/* PHOTO THUMBNAILS */}
          {currentPhotos.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {currentPhotos.map((photo, pIdx) => (
                <div key={pIdx} className="relative group w-12 h-12 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100">
                  <img src={photo} alt={`Evidencia ${pIdx}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(pIdx)}
                    className="absolute inset-0 bg-slate-900/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Eliminar foto"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  </button>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};


