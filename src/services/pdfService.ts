import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { InspectionSession, InspectionStats } from '../types/inspection';

export class PdfService {
  /**
   * Generates a multi-page executive PDF report from an inspection session
   * containing all items across as many pages as required.
   */
  static async generateInspectionPdf(session: InspectionSession, stats: InspectionStats): Promise<void> {
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.style.width = '794px'; // Standard A4 width at 96 DPI
    container.style.backgroundColor = '#FFFFFF';
    container.style.fontFamily = "'Segoe UI', Roboto, 'Helvetica Neue', sans-serif";
    container.style.color = '#0F172A';

    const nonCompliantItems = session.items.filter(item => {
      const resp = session.responses[item.id];
      return resp && (resp.status === 'PARCIALMENTE' || resp.status === 'NO_CUMPLE');
    });

    const formattedDate = session.metadata.fecha;
    const formattedTime = session.metadata.hora;

    // Pagination calculations: 36 items per page to extend table cleanly towards footer
    const ITEMS_PER_PAGE = 36;
    const totalItemPages = Math.max(1, Math.ceil(session.items.length / ITEMS_PER_PAGE));
    const totalPages = 1 + totalItemPages;

    // PAGE 1 HTML - EXECUTIVE COVER & DASHBOARD
    const page1Html = `
      <div id="pdf-page-1" style="width: 794px; height: 1122px; padding: 40px; box-sizing: border-box; position: relative; background: #FFFFFF; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <!-- HEADER BAR -->
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0EA5E9; padding-bottom: 16px; margin-bottom: 20px;">
            <div style="display: flex; align-items: center; gap: 12px;">
              <div style="background: linear-gradient(135deg, #0EA5E9, #0284C7); color: white; font-weight: 800; font-size: 24px; padding: 6px 16px; border-radius: 8px; letter-spacing: 1px;">
                WorQ
              </div>
              <div>
                <h1 style="margin: 0; font-size: 18px; font-weight: 700; color: #0F172A; text-transform: uppercase; letter-spacing: 0.5px;">
                  INSPECCIÓN DE INSTALACIONES
                </h1>
                <p style="margin: 2px 0 0 0; font-size: 12px; color: #64748B;">
                  Informe Ejecutivo de Cumplimiento Operativo
                </p>
              </div>
            </div>

            <div style="text-align: right; font-size: 11px; color: #475569;">
              <div style="font-weight: 700; color: #0EA5E9;">CÓDIGO: ${session.metadata.codigoDocumento || 'CHK-2026-01'}</div>
              <div>Versión: ${session.metadata.versionDoc || '01'}</div>
              <div>Emisión: ${formattedDate} ${formattedTime}</div>
            </div>
          </div>

          <!-- METADATA BOX -->
          <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 16px; margin-bottom: 24px;">
            <div style="font-size: 12px; font-weight: 700; color: #334155; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 10px;">
              DATOS GENERALES DE LA INSPECCIÓN
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 12px;">
              <div><strong style="color: #64748B;">Establecimiento:</strong> <span style="color: #0F172A; font-weight: 600;">${session.metadata.establecimiento}</span></div>
              <div><strong style="color: #64748B;">Piso / Área:</strong> <span style="color: #0F172A; font-weight: 600;">${session.metadata.piso}</span></div>
              <div><strong style="color: #64748B;">Administrador:</strong> <span style="color: #0F172A; font-weight: 600;">${session.metadata.administrador || 'N/A'}</span></div>
              <div><strong style="color: #64748B;">Inspector Evaluador:</strong> <span style="color: #0F172A; font-weight: 600;">${session.metadata.inspector || 'N/A'}</span></div>
              <div><strong style="color: #64748B;">Fecha de Inspección:</strong> <span style="color: #0F172A; font-weight: 600;">${session.metadata.fecha}</span></div>
              <div><strong style="color: #64748B;">Hora de Ejecución:</strong> <span style="color: #0F172A; font-weight: 600;">${session.metadata.hora}</span></div>
            </div>
          </div>

          <!-- EXECUTIVE SUMMARY CARDS & CIRCULAR PROGRESS -->
          <div style="display: grid; grid-template-columns: 200px 1fr; gap: 20px; margin-bottom: 24px; align-items: center;">
            <!-- Gauge / Donut representation -->
            <div style="background: linear-gradient(180deg, #F0F9FF 0%, #E0F2FE 100%); border: 1px solid #BAE6FD; border-radius: 12px; padding: 20px; text-align: center;">
              <div style="font-size: 11px; font-weight: 700; color: #0369A1; text-transform: uppercase; margin-bottom: 8px;">
                PUNTAJE GLOBAL
              </div>
              <div style="font-size: 42px; font-weight: 900; color: ${stats.levelColor}; line-height: 1;">
                ${stats.compliancePercentage}%
              </div>
              <div style="display: inline-block; background: ${stats.levelColor}; color: white; font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 12px; margin-top: 8px; text-transform: uppercase;">
                ${stats.level}
              </div>
            </div>

            <!-- STATS COUNTERS MATRIX -->
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
              <div style="background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 8px; padding: 12px; border-left: 4px solid #64748B;">
                <div style="font-size: 11px; color: #64748B; font-weight: 600;">Ítems Evaluados</div>
                <div style="font-size: 20px; font-weight: 800; color: #0F172A;">${stats.totalItems}</div>
              </div>

              <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 8px; padding: 12px; border-left: 4px solid #10B981;">
                <div style="font-size: 11px; color: #166534; font-weight: 600;">🟢 Cumple (100%)</div>
                <div style="font-size: 20px; font-weight: 800; color: #15803D;">${stats.cumpleCount} <span style="font-size: 12px; font-weight: 500;">(${Math.round((stats.cumpleCount / (stats.totalItems || 1)) * 100)}%)</span></div>
              </div>

              <div style="background: #FEFCE8; border: 1px solid #FEF08A; border-radius: 8px; padding: 12px; border-left: 4px solid #F59E0B;">
                <div style="font-size: 11px; color: #854D0E; font-weight: 600;">🟡 Parcialmente (50%)</div>
                <div style="font-size: 20px; font-weight: 800; color: #A16207;">${stats.parcialCount} <span style="font-size: 12px; font-weight: 500;">(${Math.round((stats.parcialCount / (stats.totalItems || 1)) * 100)}%)</span></div>
              </div>

              <div style="background: #FEF2F2; border: 1px solid #FECACA; border-radius: 8px; padding: 12px; border-left: 4px solid #EF4444;">
                <div style="font-size: 11px; color: #991B1B; font-weight: 600;">🔴 No Cumple (0%)</div>
                <div style="font-size: 20px; font-weight: 800; color: #B91C1C;">${stats.noCumpleCount} <span style="font-size: 12px; font-weight: 500;">(${Math.round((stats.noCumpleCount / (stats.totalItems || 1)) * 100)}%)</span></div>
              </div>
            </div>
          </div>

          <!-- TOP HIGHLIGHTS / CRITICAL OBSERVATIONS BOX -->
          <div style="border: 1px solid #E2E8F0; border-radius: 10px; padding: 16px; background: #FFFFFF;">
            <div style="font-size: 12px; font-weight: 700; color: #0F172A; text-transform: uppercase; margin-bottom: 10px; display: flex; align-items: center; justify-content: space-between;">
              <span>RESUMEN DE NOVEDADES Y OBSERVACIONES</span>
              <span style="font-size: 11px; font-weight: 600; color: #64748B;">Total novedades: ${nonCompliantItems.length} ítems</span>
            </div>
            ${nonCompliantItems.length === 0 ? `
              <div style="background: #F0FDF4; color: #166534; padding: 12px; border-radius: 6px; font-size: 12px; text-align: center; font-weight: 600;">
                ✓ Todos los criterios evaluados cumplen satisfactoriamente con los estándares de la instalación.
              </div>
            ` : `
              <div style="display: flex; flex-direction: column; gap: 8px;">
                ${nonCompliantItems.slice(0, 6).map(item => {
                  const resp = session.responses[item.id];
                  const badgeBg = resp?.status === 'NO_CUMPLE' ? '#FEE2E2' : '#FEF3C7';
                  const badgeColor = resp?.status === 'NO_CUMPLE' ? '#991B1B' : '#92400E';
                  return `
                    <div style="display: flex; gap: 10px; padding: 8px; background: #F8FAFC; border-radius: 6px; font-size: 11px; align-items: flex-start;">
                      <span style="background: ${badgeBg}; color: ${badgeColor}; font-weight: 700; padding: 2px 6px; border-radius: 4px; white-space: nowrap;">
                        ${resp?.status === 'NO_CUMPLE' ? 'NO CUMPLE' : 'PARCIAL'}
                      </span>
                      <div style="flex: 1;">
                        <strong style="color: #1E293B;">Ítem ${item.id} [${item.category}]:</strong> ${item.description}
                        ${resp?.observation ? `<div style="color: #475569; margin-top: 2px; font-style: italic;">"${resp.observation}"</div>` : ''}
                      </div>
                    </div>
                  `;
                }).join('')}
                ${nonCompliantItems.length > 6 ? `<div style="font-size: 11px; color: #64748B; text-align: center; margin-top: 4px;">+ Ver ${nonCompliantItems.length - 6} novedades adicionales en las tablas detalladas</div>` : ''}
              </div>
            `}
          </div>
        </div>

        <!-- FOOTER PAGE 1 -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #E2E8F0; padding-top: 12px; margin-top: 20px; font-size: 10px; color: #94A3B8;">
          <div>Sistema de Inspección WorQ - Reporte Digital Autogenerado</div>
          <div>Página 1 de ${totalPages}</div>
        </div>
      </div>
    `;

    // GENERATE ITEM TABLE PAGES (PAGES 2..N)
    let itemPagesHtml = '';

    for (let p = 0; p < totalItemPages; p++) {
      const pageNumber = p + 2;
      const startIdx = p * ITEMS_PER_PAGE;
      const endIdx = Math.min(startIdx + ITEMS_PER_PAGE, session.items.length);
      const pageItems = session.items.slice(startIdx, endIdx);
      const isLastPage = p === totalItemPages - 1;

      itemPagesHtml += `
        <div id="pdf-page-${pageNumber}" style="width: 794px; height: 1122px; padding: 40px; box-sizing: border-box; position: relative; background: #FFFFFF; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            <!-- HEADER MINI -->
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #E2E8F0; padding-bottom: 10px; margin-bottom: 16px;">
              <div style="font-size: 13px; font-weight: 700; color: #0F172A; text-transform: uppercase;">
                DETALLE DE EVALUACIÓN (${startIdx + 1} - ${endIdx} DE ${session.items.length} ÍTEMS)
              </div>
              <div style="font-size: 10px; color: #64748B;">
                ${session.metadata.establecimiento} - ${session.metadata.fecha}
              </div>
            </div>

            <!-- COMPACT ITEM TABLE -->
            <table style="width: 100%; border-collapse: collapse; font-size: 9px; text-align: left;">
              <thead>
                <tr style="background: #F1F5F9; color: #334155; border-bottom: 2px solid #CBD5E1;">
                  <th style="padding: 6px 8px; width: 32px; text-align: center;">N°</th>
                  <th style="padding: 6px 8px; width: 130px;">Categoría</th>
                  <th style="padding: 6px 8px;">Criterio / Pregunta Evaluada</th>
                  <th style="padding: 6px 8px; width: 85px; text-align: center;">Resultado</th>
                  <th style="padding: 6px 8px; width: 170px;">Observaciones</th>
                </tr>
              </thead>
              <tbody>
                ${pageItems.map((item, idx) => {
                  const resp = session.responses[item.id];
                  const status = resp?.status || 'PENDIENTE';
                  let bgBadge = '#E2E8F0';
                  let colorBadge = '#475569';
                  let statusTxt = 'PENDIENTE';

                  if (status === 'CUMPLE') {
                    bgBadge = '#DCFCE7';
                    colorBadge = '#15803D';
                    statusTxt = 'CUMPLE';
                  } else if (status === 'PARCIALMENTE') {
                    bgBadge = '#FEF08A';
                    colorBadge = '#854D0E';
                    statusTxt = 'PARCIAL';
                  } else if (status === 'NO_CUMPLE') {
                    bgBadge = '#FEE2E2';
                    colorBadge = '#B91C1C';
                    statusTxt = 'NO CUMPLE';
                  }

                  const rowBg = idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC';

                  return `
                    <tr style="background: ${rowBg}; border-bottom: 1px solid #E2E8F0;">
                      <td style="padding: 4px 6px; text-align: center; font-weight: 700; color: #475569;">${item.id}</td>
                      <td style="padding: 4px 6px; color: #475569; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 120px;">${item.category}</td>
                      <td style="padding: 4px 6px; color: #1E293B; line-height: 1.2;">${item.description}</td>
                      <td style="padding: 4px 6px; text-align: center;">
                        <span style="background: ${bgBadge}; color: ${colorBadge}; font-weight: 700; font-size: 8px; padding: 2px 5px; border-radius: 4px; display: inline-block;">
                          ${statusTxt}
                        </span>
                      </td>
                      <td style="padding: 4px 6px; color: #475569; font-style: italic; font-size: 8.5px; line-height: 1.2;">
                        ${resp?.observation || '-'}
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>

          <!-- FOOTER / SIGNATURES ON LAST PAGE -->
          <div>
            ${isLastPage ? `
              <!-- SIGNATURE BOXES -->
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 16px; padding-top: 16px;">
                <div style="text-align: center;">
                  <div style="border-bottom: 1.5px dashed #94A3B8; width: 80%; margin: 0 auto 6px auto; height: 26px;"></div>
                  <div style="font-size: 11px; font-weight: 700; color: #0F172A;">${session.metadata.inspector || 'Inspector de Instalaciones'}</div>
                  <div style="font-size: 10px; color: #64748B;">Firma Inspeccionado Por</div>
                </div>

                <div style="text-align: center;">
                  <div style="border-bottom: 1.5px dashed #94A3B8; width: 80%; margin: 0 auto 6px auto; height: 26px;"></div>
                  <div style="font-size: 11px; font-weight: 700; color: #0F172A;">${session.metadata.administrador || 'Administrador de Sede'}</div>
                  <div style="font-size: 10px; color: #64748B;">Firma Administrador</div>
                </div>
              </div>
            ` : ''}

            <!-- PAGE FOOTER -->
            <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #E2E8F0; padding-top: 10px; margin-top: 16px; font-size: 10px; color: #94A3B8;">
              <div>WorQ Facilities Management • Documento Confidencial</div>
              <div>Página ${pageNumber} de ${totalPages}</div>
            </div>
          </div>
        </div>
      `;
    }

    container.innerHTML = page1Html + itemPagesHtml;
    document.body.appendChild(container);

    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Render Page 1
      const p1Element = document.getElementById('pdf-page-1')!;
      const canvas1 = await html2canvas(p1Element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#FFFFFF',
      });
      const imgData1 = canvas1.toDataURL('image/jpeg', 0.95);
      pdf.addImage(imgData1, 'JPEG', 0, 0, 210, 297);

      // Render Item Pages (Page 2..N)
      for (let p = 0; p < totalItemPages; p++) {
        const pageNum = p + 2;
        pdf.addPage();
        const pElem = document.getElementById(`pdf-page-${pageNum}`)!;
        const canvas = await html2canvas(pElem, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#FFFFFF',
        });
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
      }

      // Download PDF
      const cleanFileName = (session.metadata.establecimiento || 'Reporte_Inspeccion')
        .replace(/[^a-zA-Z0-9]/g, '_')
        .toLowerCase();
      pdf.save(`Reporte_Inspeccion_${cleanFileName}_${session.metadata.fecha}.pdf`);
    } finally {
      document.body.removeChild(container);
    }
  }
}

