import { InspectionSession, InspectionStats, CategoryProgress } from '../types/inspection';

export function calculateInspectionStats(session: InspectionSession): InspectionStats {
  const totalItems = session.items.length;
  let answeredItems = 0;
  let cumpleCount = 0;
  let parcialCount = 0;
  let noCumpleCount = 0;

  session.items.forEach(item => {
    const resp = session.responses[item.id];
    if (resp && resp.status && resp.status !== 'PENDIENTE') {
      answeredItems++;
      if (resp.status === 'CUMPLE') cumpleCount++;
      if (resp.status === 'PARCIALMENTE') parcialCount++;
      if (resp.status === 'NO_CUMPLE') noCumpleCount++;
    }
  });

  const pendingItems = totalItems - answeredItems;
  const maxPoints = totalItems * 2;
  const earnedPoints = (cumpleCount * 2) + (parcialCount * 1);
  const compliancePercentage = maxPoints > 0 ? Math.round((earnedPoints / maxPoints) * 100) : 0;
  const completionPercentage = totalItems > 0 ? Math.round((answeredItems / totalItems) * 100) : 0;

  let level: InspectionStats['level'] = 'EXCELENTE';
  let levelColor = '#10B981'; // Green

  if (compliancePercentage >= 90) {
    level = 'EXCELENTE';
    levelColor = '#10B981';
  } else if (compliancePercentage >= 75) {
    level = 'SATISFACTORIO';
    levelColor = '#3B82F6';
  } else if (compliancePercentage >= 50) {
    level = 'EN_RIESGO';
    levelColor = '#F59E0B';
  } else {
    level = 'CRITICO';
    levelColor = '#EF4444';
  }

  return {
    totalItems,
    answeredItems,
    pendingItems,
    cumpleCount,
    parcialCount,
    noCumpleCount,
    earnedPoints,
    maxPoints,
    compliancePercentage,
    completionPercentage,
    level,
    levelColor
  };
}

export function calculateCategoryStats(session: InspectionSession): CategoryProgress[] {
  const categoriesMap: Record<string, {
    total: number;
    answered: number;
    cumple: number;
    parcial: number;
    noCumple: number;
  }> = {};

  session.items.forEach(item => {
    const cat = item.category || 'General';
    if (!categoriesMap[cat]) {
      categoriesMap[cat] = { total: 0, answered: 0, cumple: 0, parcial: 0, noCumple: 0 };
    }

    categoriesMap[cat].total++;
    const resp = session.responses[item.id];
    if (resp && resp.status && resp.status !== 'PENDIENTE') {
      categoriesMap[cat].answered++;
      if (resp.status === 'CUMPLE') categoriesMap[cat].cumple++;
      if (resp.status === 'PARCIALMENTE') categoriesMap[cat].parcial++;
      if (resp.status === 'NO_CUMPLE') categoriesMap[cat].noCumple++;
    }
  });

  return Object.entries(categoriesMap).map(([category, stats]) => {
    const percentage = stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0;
    const maxCatPts = stats.total * 2;
    const earnedCatPts = (stats.cumple * 2) + (stats.parcial * 1);
    const scorePercentage = maxCatPts > 0 ? Math.round((earnedCatPts / maxCatPts) * 100) : 0;

    return {
      category,
      total: stats.total,
      answered: stats.answered,
      cumpleCount: stats.cumple,
      parcialCount: stats.parcial,
      noCumpleCount: stats.noCumple,
      percentage,
      scorePercentage
    };
  });
}
