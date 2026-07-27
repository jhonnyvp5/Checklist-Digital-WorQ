/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { InspectionSession, InspectionMetadata, InspectionItem, ComplianceStatus } from './types/inspection';
import { StorageService } from './services/storageService';
import { ExcelService } from './services/excelService';
import { PdfService } from './services/pdfService';
import { calculateInspectionStats, calculateCategoryStats } from './utils/statsCalculator';

import { Header } from './components/Header';
import { MetadataForm } from './components/MetadataForm';
import { CategoryNav } from './components/CategoryNav';
import { QuestionCard } from './components/QuestionCard';
import { SummaryDashboard } from './components/SummaryDashboard';
import { UnansweredModal } from './components/UnansweredModal';
import { ExcelImportModal } from './components/ExcelImportModal';
import { DocumentationModal } from './components/DocumentationModal';

import { CheckCircle2, ChevronRight, ChevronLeft, ArrowRight, AlertCircle, FileText, FileSpreadsheet, ChevronDown, ChevronUp, FolderCheck, Layers, CheckCheck, XCircle, Maximize2, Minimize2, Sparkles } from 'lucide-react';

export default function App() {
  // Dark mode state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Active step flow: 'form' | 'checklist' | 'summary'
  const [activeStep, setActiveStep] = useState<'form' | 'checklist' | 'summary'>('form');

  // Inspection Session State
  const [session, setSession] = useState<InspectionSession>(() => StorageService.getCurrentSession());

  // Category & Filter state
  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED' | 'NON_COMPLIANT'>('ALL');
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  // Modals state
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const [isDocsModalOpen, setIsDocsModalOpen] = useState(false);
  const [isUnansweredModalOpen, setIsUnansweredModalOpen] = useState(false);
  const [isPdfLoading, setIsPdfLoading] = useState(false);

  // Auto-save timestamp
  const [autoSavedAt, setAutoSavedAt] = useState<string | null>(null);

  // Apply dark mode class to HTML element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Save session automatically whenever responses or metadata change
  useEffect(() => {
    StorageService.saveCurrentSession(session);
    const now = new Date();
    setAutoSavedAt(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  }, [session]);

  // Derived Statistics
  const stats = useMemo(() => calculateInspectionStats(session), [session]);
  const categoryStats = useMemo(() => calculateCategoryStats(session), [session]);

  // Filtered Questions list for Checklist View
  const filteredItems = useMemo(() => {
    return session.items.filter(item => {
      // Category match
      if (selectedCategory !== 'TODAS' && item.category !== selectedCategory) {
        return false;
      }

      // Search match
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesDesc = item.description.toLowerCase().includes(query);
        const matchesCat = item.category.toLowerCase().includes(query);
        if (!matchesDesc && !matchesCat) return false;
      }

      // Status match
      const resp = session.responses[item.id];
      const status = resp?.status || 'PENDIENTE';

      if (statusFilter === 'PENDING' && status !== 'PENDIENTE') return false;
      if (statusFilter === 'COMPLETED' && status === 'PENDIENTE') return false;
      if (statusFilter === 'NON_COMPLIANT' && (status !== 'PARCIALMENTE' && status !== 'NO_CUMPLE')) return false;

      return true;
    });
  }, [session, selectedCategory, searchTerm, statusFilter]);

  // Grouped Filtered Items by Category
  const groupedFilteredItems = useMemo(() => {
    const groupsMap: { [cat: string]: InspectionItem[] } = {};
    filteredItems.forEach(item => {
      if (!groupsMap[item.category]) {
        groupsMap[item.category] = [];
      }
      groupsMap[item.category].push(item);
    });

    return Object.entries(groupsMap).map(([category, items]) => {
      const totalInGroup = items.length;
      let answeredInGroup = 0;
      let cumpleInGroup = 0;
      let parcialInGroup = 0;
      let noCumpleInGroup = 0;

      items.forEach(item => {
        const resp = session.responses[item.id];
        if (resp?.status && resp.status !== 'PENDIENTE') {
          answeredInGroup++;
          if (resp.status === 'CUMPLE') cumpleInGroup++;
          if (resp.status === 'PARCIALMENTE') parcialInGroup++;
          if (resp.status === 'NO_CUMPLE') noCumpleInGroup++;
        }
      });

      const isComplete = answeredInGroup === totalInGroup && totalInGroup > 0;
      const completionPercent = totalInGroup > 0 ? Math.round((answeredInGroup / totalInGroup) * 100) : 0;

      return {
        category,
        items,
        totalInGroup,
        answeredInGroup,
        cumpleInGroup,
        parcialInGroup,
        noCumpleInGroup,
        isComplete,
        completionPercent
      };
    });
  }, [filteredItems, session.responses]);

  const toggleCategoryCollapse = (category: string) => {
    setCollapsedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  // Batch update all items in a group/category
  const handleBatchGroupStatusChange = (groupItems: InspectionItem[], targetStatus: ComplianceStatus) => {
    setSession(prev => {
      const updatedResponses = { ...prev.responses };
      groupItems.forEach(item => {
        const existingObs = updatedResponses[item.id]?.observation || '';
        const existingPhotos = updatedResponses[item.id]?.photos || [];
        updatedResponses[item.id] = {
          itemId: item.id,
          status: targetStatus,
          observation: existingObs,
          photos: existingPhotos,
          updatedAt: new Date().toISOString()
        };
      });
      return {
        ...prev,
        responses: updatedResponses,
        updatedAt: new Date().toISOString()
      };
    });
  };

  // Batch update ALL items in entire checklist
  const handleBatchAllItemsStatusChange = (targetStatus: ComplianceStatus) => {
    setSession(prev => {
      const updatedResponses = { ...prev.responses };
      prev.items.forEach(item => {
        const existingObs = updatedResponses[item.id]?.observation || '';
        const existingPhotos = updatedResponses[item.id]?.photos || [];
        updatedResponses[item.id] = {
          itemId: item.id,
          status: targetStatus,
          observation: existingObs,
          photos: existingPhotos,
          updatedAt: new Date().toISOString()
        };
      });
      return {
        ...prev,
        responses: updatedResponses,
        updatedAt: new Date().toISOString()
      };
    });
  };

  // Toggle collapse/expand all categories
  const handleToggleCollapseAll = (collapse: boolean) => {
    const nextState: Record<string, boolean> = {};
    groupedFilteredItems.forEach(group => {
      nextState[group.category] = collapse;
    });
    setCollapsedCategories(nextState);
  };

  // Step change with validation for required metadata
  const handleStepChange = (step: 'form' | 'checklist' | 'summary') => {
    if (step !== 'form') {
      const { establecimiento, piso, administrador, inspector, fecha, hora } = session.metadata;
      const isComplete =
        Boolean(establecimiento && establecimiento.trim()) &&
        Boolean(piso && piso.trim()) &&
        Boolean(administrador && administrador.trim()) &&
        Boolean(inspector && inspector.trim()) &&
        Boolean(fecha && fecha.trim()) &&
        Boolean(hora && hora.trim());

      if (!isComplete) {
        alert('⚠️ Para ingresar al Checklist o Resumen, debe completar todos los campos obligatorios de la opción "1. Datos" (Establecimiento, Piso/Área, Administrador, Inspector, Fecha y Hora).');
        setActiveStep('form');
        return;
      }
    }
    setActiveStep(step);
  };

  // Unanswered items list
  const unansweredItems = useMemo(() => {
    return session.items.filter(item => {
      const resp = session.responses[item.id];
      return !resp || !resp.status || resp.status === 'PENDIENTE';
    });
  }, [session]);

  // Handlers for Metadata changes
  const handleMetadataChange = (field: keyof InspectionMetadata, value: string) => {
    setSession(prev => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        [field]: value
      }
    }));
  };

  // Handler for Updating Response of an item
  const handleUpdateResponse = (
    itemId: number,
    status: ComplianceStatus,
    observation?: string,
    photos?: string[]
  ) => {
    setSession(prev => ({
      ...prev,
      responses: {
        ...prev.responses,
        [itemId]: {
          itemId,
          status,
          observation: observation || '',
          photos: photos || [],
          updatedAt: new Date().toISOString()
        }
      }
    }));
  };

  // Finish Inspection Action
  const handleFinishInspection = () => {
    if (unansweredItems.length > 0) {
      setIsUnansweredModalOpen(true);
    } else {
      setSession(prev => ({ ...prev, isCompleted: true }));
      StorageService.archiveSession(session);
      setActiveStep('summary');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Jump to specific unanswered item
  const handleJumpToItem = (itemId: number) => {
    const item = session.items.find(i => i.id === itemId);
    if (item) {
      setSelectedCategory(item.category);
      setStatusFilter('ALL');
      setSearchTerm('');
      setTimeout(() => {
        const elem = document.getElementById(`item-card-${itemId}`);
        if (elem) {
          elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    }
  };

  // Excel Import Handler
  const handleImportCustomItems = (newItems: InspectionItem[]) => {
    StorageService.saveCustomTemplate(newItems);
    const newSession = StorageService.resetCurrentSession(newItems, true);
    setSession(newSession);
    setActiveStep('checklist');
  };

  // Reset Session Handler
  const handleResetSession = () => {
    if (window.confirm('¿Está seguro de que desea reiniciar la inspección actual? Se borrarán las respuestas del borrador.')) {
      const reset = StorageService.resetCurrentSession(undefined, false);
      setSession(reset);
      setActiveStep('form');
    }
  };

  // PDF Export Handler
  const handleGeneratePdf = async () => {
    try {
      setIsPdfLoading(true);
      await PdfService.generateInspectionPdf(session, stats);
    } catch (e) {
      console.error('Error generating PDF', e);
      alert('Ocurrió un inconveniente al generar el reporte PDF. Por favor intente de nuevo.');
    } finally {
      setIsPdfLoading(false);
    }
  };

  // Excel Export Handler
  const handleExportExcel = () => {
    ExcelService.exportSessionToExcel(session, stats);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors flex flex-col font-sans antialiased selection:bg-sky-500 selection:text-white">
      
      {/* HEADER */}
      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onOpenExcelImport={() => setIsExcelModalOpen(true)}
        onOpenDocs={() => setIsDocsModalOpen(true)}
        onResetSession={handleResetSession}
        autoSavedAt={autoSavedAt}
        activeStep={activeStep}
        setActiveStep={handleStepChange}
      />

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 pb-20">
        
        {/* STEP 1: INITIAL METADATA FORM */}
        {activeStep === 'form' && (
          <MetadataForm
            metadata={session.metadata}
            onChangeMetadata={handleMetadataChange}
            onStartInspection={() => handleStepChange('checklist')}
            stats={stats}
            hasExistingDraft={stats.answeredItems > 0}
            onOpenExcelModal={() => setIsExcelModalOpen(true)}
          />
        )}

        {/* STEP 2: CHECKLIST QUESTIONS */}
        {activeStep === 'checklist' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24">
            <div className="flex flex-col lg:flex-row gap-6 items-start">
              
              {/* LEFT SIDEBAR: SECTIONS FILTER PANEL */}
              <div className="w-full lg:w-80 flex-shrink-0 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto custom-scrollbar z-20">
                <CategoryNav
                  categories={categoryStats}
                  selectedCategory={selectedCategory}
                  onSelectCategory={setSelectedCategory}
                  stats={stats}
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                  statusFilter={statusFilter}
                  onStatusFilterChange={setStatusFilter}
                />
              </div>

              {/* MAIN CONTENT AREA */}
              <div className="flex-1 w-full space-y-4">
                
                {/* TOP GLOBAL QUICK ACTIONS TOOLBAR */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-3.5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <Sparkles className="w-4 h-4 text-sky-500 animate-pulse" />
                    <span>Acciones Rápidas del Checklist</span>
                    <span className="text-[11px] text-slate-400 font-normal">({stats.answeredItems}/{stats.totalItems} respondidos)</span>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
                    {/* MARCAR TODO CUMPLE GLOBAL */}
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm('¿Desea marcar TODOS los ítems del checklist como "CUMPLE"?')) {
                          handleBatchAllItemsStatusChange('CUMPLE');
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                    >
                      <CheckCheck className="w-4 h-4 text-emerald-600" />
                      <span>Marcar TODO Cumple</span>
                    </button>

                    {/* EXPANDIR ALL */}
                    <button
                      type="button"
                      onClick={() => handleToggleCollapseAll(false)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5 text-slate-500" />
                      <span>Expandir Todos</span>
                    </button>

                    {/* COLAPSAR ALL */}
                    <button
                      type="button"
                      onClick={() => handleToggleCollapseAll(true)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1 whitespace-nowrap transition-colors cursor-pointer"
                    >
                      <Minimize2 className="w-3.5 h-3.5 text-slate-500" />
                      <span>Colapsar Todos</span>
                    </button>
                  </div>
                </div>

                {/* GROUPED CHECKLIST ITEMS BY CATEGORY */}
                {groupedFilteredItems.length > 0 ? (
                  <div className="space-y-4">
                    {groupedFilteredItems.map((group) => {
                      const isCollapsed = !!collapsedCategories[group.category];

                      return (
                        <div
                          key={group.category}
                          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm transition-all"
                        >
                          {/* GROUP HEADER BANNER */}
                          <div
                            onClick={() => toggleCategoryCollapse(group.category)}
                            className="p-3.5 sm:p-4 bg-gradient-to-r from-slate-50 via-sky-50/20 to-slate-50 dark:from-slate-900 dark:via-slate-800/60 dark:to-slate-900 cursor-pointer select-none flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/60 dark:border-slate-800 hover:bg-sky-50/40 dark:hover:bg-slate-800/80 transition-colors"
                          >
                            {/* CATEGORY TITLE & METRICS */}
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-xl bg-sky-500/10 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center flex-shrink-0">
                                <FolderCheck className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                                    {group.category}
                                  </h3>
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                                    {group.totalInGroup} ítems
                                  </span>
                                </div>

                                {/* MINI PROGRESS TEXT */}
                                <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                                  <span>
                                    {group.answeredInGroup} de {group.totalInGroup} respondidos ({group.completionPercent}%)
                                  </span>
                                  {group.isComplete && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                                      <CheckCircle2 className="w-3 h-3" /> Completo
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* ACTION BUTTONS & BREAKDOWN BADGES */}
                            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60 dark:border-slate-800">
                              
                              {/* SECTION BULK ACTION BUTTONS (CUMPLE / NO CUMPLE) */}
                              <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  onClick={() => handleBatchGroupStatusChange(group.items, 'CUMPLE')}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 transition-all shadow-sm active:scale-95 cursor-pointer"
                                  title="Marcar todos los ítems de esta sección como CUMPLE"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                                  <span>Todo Cumple</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleBatchGroupStatusChange(group.items, 'NO_CUMPLE')}
                                  className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] flex items-center gap-1 transition-all shadow-sm active:scale-95 cursor-pointer"
                                  title="Marcar todos los ítems de esta sección como NO CUMPLE"
                                >
                                  <XCircle className="w-3.5 h-3.5 text-white" />
                                  <span>Todo No Cumple</span>
                                </button>
                              </div>

                              {/* STATUS BREAKDOWN BADGES */}
                              <div className="flex items-center gap-1 text-xs font-semibold">
                                {group.cumpleInGroup > 0 && (
                                  <span className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-900/40 text-[10px] font-bold">
                                    🟢 {group.cumpleInGroup}
                                  </span>
                                )}
                                {group.parcialInGroup > 0 && (
                                  <span className="bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded-md border border-amber-200 dark:border-amber-900/40 text-[10px] font-bold">
                                    🟡 {group.parcialInGroup}
                                  </span>
                                )}
                                {group.noCumpleInGroup > 0 && (
                                  <span className="bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 px-1.5 py-0.5 rounded-md border border-rose-200 dark:border-rose-900/40 text-[10px] font-bold">
                                    🔴 {group.noCumpleInGroup}
                                  </span>
                                )}
                              </div>

                              {/* TOGGLE BUTTON */}
                              <button
                                type="button"
                                className="p-1.5 rounded-lg bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                                title={isCollapsed ? 'Expandir grupo' : 'Colapsar grupo'}
                              >
                                {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>

                          {/* PROGRESS BAR */}
                          <div className="w-full h-1 bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
                              style={{ width: `${group.completionPercent}%` }}
                            />
                          </div>

                          {/* QUESTIONS LIST IN GROUP */}
                          {!isCollapsed && (
                            <div className="p-3 sm:p-4 space-y-3 bg-slate-50/50 dark:bg-slate-950/30">
                              {group.items.map((item, idx) => (
                                <QuestionCard
                                  key={item.id}
                                  item={item}
                                  response={session.responses[item.id]}
                                  onUpdateResponse={handleUpdateResponse}
                                  index={idx}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center space-y-3">
                    <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
                    <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">
                      No se encontraron preguntas con los filtros aplicados
                    </h4>
                    <p className="text-xs text-slate-500">
                      Prueba cambiando el término de búsqueda o la sección seleccionada.
                    </p>
                    <button
                      onClick={() => {
                        setSelectedCategory('TODAS');
                        setStatusFilter('ALL');
                        setSearchTerm('');
                      }}
                      className="inline-block text-xs font-bold text-sky-600 hover:underline pt-2"
                    >
                      Restablecer Filtros
                    </button>
                  </div>
                )}

              </div>

            </div>

            {/* FLOATING BOTTOM ACTION BAR */}
            <div className="fixed bottom-0 inset-x-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 py-3 px-4 shadow-lg">
              <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                
                <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 hidden sm:block">
                  <span className="text-slate-900 dark:text-white font-bold">{stats.answeredItems}</span> de <span className="font-bold">{stats.totalItems}</span> respondidas ({stats.completionPercentage}%)
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  {unansweredItems.length > 0 && (
                    <button
                      onClick={() => setIsUnansweredModalOpen(true)}
                      className="text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-800 cursor-pointer"
                    >
                      {unansweredItems.length} pendientes
                    </button>
                  )}

                  <button
                    onClick={handleFinishInspection}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-md transition-all active:scale-98 cursor-pointer"
                  >
                    <span>Finalizar Inspección</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* STEP 3: FINAL SUMMARY & PDF EXPORT */}
        {activeStep === 'summary' && (
          <SummaryDashboard
            session={session}
            stats={stats}
            categories={categoryStats}
            onGeneratePdf={handleGeneratePdf}
            onExportExcel={handleExportExcel}
            onEditResponses={() => setActiveStep('checklist')}
            onNewInspection={handleResetSession}
            isPdfLoading={isPdfLoading}
          />
        )}

      </main>

      {/* MODALS */}
      <UnansweredModal
        isOpen={isUnansweredModalOpen}
        onClose={() => setIsUnansweredModalOpen(false)}
        unansweredItems={unansweredItems}
        onJumpToItem={handleJumpToItem}
      />

      <ExcelImportModal
        isOpen={isExcelModalOpen}
        onClose={() => setIsExcelModalOpen(false)}
        onImportItems={handleImportCustomItems}
        onRestoreDefault={() => {
          localStorage.removeItem('worq_custom_template_v1');
          const reset = StorageService.resetCurrentSession(undefined, true);
          setSession(reset);
          setIsExcelModalOpen(false);
        }}
      />

      <DocumentationModal
        isOpen={isDocsModalOpen}
        onClose={() => setIsDocsModalOpen(false)}
      />

    </div>
  );
}
