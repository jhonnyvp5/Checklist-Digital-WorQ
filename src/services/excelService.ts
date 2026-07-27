import * as XLSX from 'xlsx';
import { InspectionItem, InspectionSession, InspectionStats } from '../types/inspection';

export class ExcelService {
  /**
   * Parse an Excel file (.xlsx, .xls) or CSV into a list of InspectionItems
   */
  static async parseExcelFile(file: File): Promise<InspectionItem[]> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });

          if (!workbook.SheetNames.length) {
            throw new Error('El archivo Excel no contiene ninguna hoja.');
          }

          // Use first worksheet or find one with "checklist" or "inspección"
          const sheetName = workbook.SheetNames.find(s => 
            s.toLowerCase().includes('checklist') || s.toLowerCase().includes('inspeccion')
          ) || workbook.SheetNames[0];

          const worksheet = workbook.Sheets[sheetName];
          const rawData = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1 });

          if (!rawData || rawData.length < 2) {
            throw new Error('El archivo Excel está vacío o no tiene encabezados válidos.');
          }

          const items = this.processRawRows(rawData);
          if (items.length === 0) {
            throw new Error('No se pudieron encontrar ítems de inspección válidos en el archivo.');
          }

          resolve(items);
        } catch (error) {
          reject(error instanceof Error ? error : new Error('Error al procesar el archivo Excel.'));
        }
      };

      reader.onerror = () => reject(new Error('Error al leer el archivo desde el sistema.'));
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * Process raw rows matrix from sheet_to_json(..., { header: 1 })
   */
  private static processRawRows(matrix: any[][]): InspectionItem[] {
    let headerRowIndex = -1;
    let descCol = -1;
    let itemCol = -1;
    let categoryCol = -1;

    // Scan top 15 rows for header row
    for (let r = 0; r < Math.min(matrix.length, 15); r++) {
      const row = matrix[r];
      if (!row || !Array.isArray(row)) continue;

      for (let c = 0; c < row.length; c++) {
        const val = String(row[c] || '').trim().toUpperCase();

        if (val.includes('DESCRIPCI') || val.includes('PREGUNTA') || val.includes('ITEM /') || val.includes('CRITERIO')) {
          descCol = c;
          headerRowIndex = r;
        }
        if (val.includes('ÍTEM') || val.includes('ITEM') || val === 'N°' || val === 'NO.') {
          itemCol = c;
        }
        if (val.includes('SECCI') || val.includes('CATEGOR') || val.includes('ÁREA') || val.includes('AREA')) {
          categoryCol = c;
        }
      }

      if (descCol !== -1) break;
    }

    // Fallback if header row wasn't explicitly matched by text
    if (descCol === -1) {
      // Find row with longest strings
      let maxLen = 0;
      for (let r = 0; r < Math.min(matrix.length, 10); r++) {
        const row = matrix[r];
        if (!row) continue;
        for (let c = 0; c < row.length; c++) {
          const str = String(row[c] || '');
          if (str.length > maxLen && !str.toLowerCase().includes('establecimiento')) {
            maxLen = str.length;
            descCol = c;
            headerRowIndex = r;
          }
        }
      }
    }

    if (descCol === -1) return [];

    const items: InspectionItem[] = [];
    let currentCategory = 'General';
    let autoId = 1;

    for (let r = headerRowIndex + 1; r < matrix.length; r++) {
      const row = matrix[r];
      if (!row || !row.length) continue;

      const descVal = String(row[descCol] || '').trim();
      const itemVal = itemCol !== -1 ? String(row[itemCol] || '').trim() : '';
      const catVal = categoryCol !== -1 ? String(row[categoryCol] || '').trim() : '';

      if (catVal) {
        currentCategory = catVal;
      }

      // Check if this row is a category header (e.g. bold or single text spanning row)
      if (descVal && descVal.length > 3) {
        const isHeaderLike = descVal.toUpperCase() === descVal && descVal.length < 50 && !row[descCol + 1];
        if (isHeaderLike && !itemVal) {
          currentCategory = descVal;
          continue;
        }

        // Ignore metadata or title rows
        if (descVal.toLowerCase().includes('criterio de evaluacion') || descVal.toLowerCase().includes('marcar con una x')) {
          continue;
        }

        const parsedId = parseInt(itemVal, 10);
        const finalId = !isNaN(parsedId) && parsedId > 0 ? parsedId : autoId;

        items.push({
          id: finalId,
          category: currentCategory,
          description: descVal
        });

        autoId++;
      }
    }

    return items;
  }

  /**
   * Export full inspection session and results into an Excel workbook (.xlsx)
   */
  static exportSessionToExcel(session: InspectionSession, stats: InspectionStats): void {
    const wb = XLSX.utils.book_new();

    // Sheet 1: Resumen Ejecutivo
    const metadataSheetData = [
      ['RESUMEN DE INSPECCIÓN DE INSTALACIONES'],
      ['Código Documento', session.metadata.codigoDocumento || 'WORQ-CHK-001'],
      ['Establecimiento', session.metadata.establecimiento],
      ['Piso / Área', session.metadata.piso],
      ['Administrador', session.metadata.administrador],
      ['Inspector', session.metadata.inspector],
      ['Fecha', session.metadata.fecha],
      ['Hora', session.metadata.hora],
      [''],
      ['MÉTRICAS DE CUMPLIMIENTO'],
      ['Total de Ítems Evaluados', stats.totalItems],
      ['🟢 Cumple', `${stats.cumpleCount} (${Math.round((stats.cumpleCount / (stats.totalItems || 1)) * 100)}%)`],
      ['🟡 Parcialmente', `${stats.parcialCount} (${Math.round((stats.parcialCount / (stats.totalItems || 1)) * 100)}%)`],
      ['🔴 No Cumple', `${stats.noCumpleCount} (${Math.round((stats.noCumpleCount / (stats.totalItems || 1)) * 100)}%)`],
      ['Puntaje Global (%)', `${stats.compliancePercentage}%`],
      ['Nivel de Cumplimiento', stats.level]
    ];

    const ws1 = XLSX.utils.aoa_to_sheet(metadataSheetData);
    XLSX.utils.book_append_sheet(wb, ws1, 'Resumen');

    // Sheet 2: Detalle Completo
    const itemsTableData = [
      ['N°', 'Categoría', 'Descripción de Criterio / Pregunta', 'Resultado', 'Observaciones / Hallazgos']
    ];

    session.items.forEach(item => {
      const resp = session.responses[item.id];
      const statusLabel = resp?.status === 'CUMPLE' ? 'CUMPLE (2)' :
                          resp?.status === 'PARCIALMENTE' ? 'PARCIALMENTE (1)' :
                          resp?.status === 'NO_CUMPLE' ? 'NO CUMPLE (0)' : 'PENDIENTE';
      
      itemsTableData.push([
        String(item.id),
        item.category,
        item.description,
        statusLabel,
        resp?.observation || ''
      ]);
    });

    const ws2 = XLSX.utils.aoa_to_sheet(itemsTableData);
    XLSX.utils.book_append_sheet(wb, ws2, 'Detalle Checklist');

    // Generate filename with timestamp
    const cleanName = (session.metadata.establecimiento || 'Inspeccion')
      .replace(/[^a-zA-Z0-9]/g, '_')
      .toLowerCase();
    const fileName = `Inspeccion_${cleanName}_${session.metadata.fecha}.xlsx`;

    XLSX.writeFile(wb, fileName);
  }
}
