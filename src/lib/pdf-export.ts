import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { EstimateResult } from './types';

function pdfInr(amount: number): string {
  // jsPDF built-in Helvetica doesn't include the ₹ glyph; use "INR " for clean PDF rendering
  return `INR ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(amount))}`;
}

export function exportScenarioPdf(estimate: EstimateResult, title?: string): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const scenarioTitle = title || estimate.workload.name || 'CloudWise Workload Scenario';

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('CloudWise — Architecture & Cost Report', 14, 13);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `ABES Cloud Rate Card (Simulated) | Target Util: ${Math.round(estimate.systemParameters.targetUtilisation * 100)}% | Scale-up Delay: ${estimate.systemParameters.scaleUpDelayHours} hr`,
    14,
    21,
  );

  // Scenario Overview
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(scenarioTitle, 14, 38);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 14, 44);
  doc.text(
    `Users: ${estimate.workload.users.toLocaleString('en-IN')}  |  Storage: ${estimate.workload.storageGb} GB  |  Data Out: ${estimate.workload.dataOutGb} GB  |  OS Control: ${estimate.workload.needsOsControl ? 'Yes' : 'No'}  |  On-Campus Data: ${estimate.workload.dataMustStayOnCampus ? 'Yes' : 'No'}`,
    14,
    50,
  );

  // Recommendation Box
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(147, 197, 253);
  doc.roundedRect(14, 56, 182, 26, 2, 2, 'FD');
  doc.setTextColor(30, 64, 175);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(
    `Recommendation: ${estimate.recommendation.serviceModel} on ${estimate.recommendation.deploymentModel} Cloud`,
    18,
    63,
  );
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);
  const serviceLines = doc.splitTextToSize(`Service: ${estimate.recommendation.serviceReason}`, 174);
  doc.text(serviceLines.slice(0, 2), 18, 69);
  const deployLines = doc.splitTextToSize(`Deployment: ${estimate.recommendation.deploymentReason}`, 174);
  doc.text(deployLines.slice(0, 2), 18, 76);

  // Monthly Cost Comparison Table
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11.5);
  doc.setFont('helvetica', 'bold');
  doc.text('Monthly Cost Comparison (30 Days / 720 Hours)', 14, 92);

  autoTable(doc, {
    startY: 95,
    head: [['Option', 'Model', 'Compute', 'Storage', 'Transfer Out', 'Total / Month']],
    body: estimate.costComparison.map((row) => [
      row.option,
      row.serviceModel,
      pdfInr(row.computeCost),
      pdfInr(row.storageCost),
      pdfInr(row.transferCost),
      pdfInr(row.totalMonthlyCost),
    ]),
    theme: 'grid',
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontSize: 8.5 },
    bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 },
  });

  // Elasticity & Mixed Plan Summary
  const afterTableY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 155;
  doc.setFontSize(11.5);
  doc.setFont('helvetica', 'bold');
  doc.text('Elasticity Simulation & Optimization Highlights', 14, afterTableY + 10);

  autoTable(doc, {
    startY: afterTableY + 13,
    head: [['Metric', 'Value']],
    body: [
      ['Cheapest Cloud Option', `${estimate.cheapestOption.option} (${pdfInr(estimate.cheapestOption.totalMonthlyCost)}/mo)`],
      ['Optimal Mixed Plan', `${estimate.mixedPlan.reservedInstances} reserved + up to ${estimate.mixedPlan.peakOnDemandInstances} on-demand (${pdfInr(estimate.mixedPlan.totalMonthlyCompute)}/mo compute)`],
      ['Peak / Average Traffic', `${estimate.elasticity.peakRps} req/s peak / ${estimate.elasticity.avgRps.toFixed(1)} req/s avg (${estimate.elasticity.peakToAvgRatio.toFixed(2)}x ratio)`],
      ['Peak vs Elastic Instance-Hours/Day', `${estimate.elasticity.fixedInstanceHoursPerDay} fixed vs ${estimate.elasticity.elasticInstanceHoursPerDay} elastic`],
      ['Over-Provisioning Waste Avoided', `${estimate.elasticity.overProvisionWastePct.toFixed(1)}%`],
      ['Money Saved by Scaling (Monthly)', pdfInr(estimate.elasticity.moneySavedPerMonth)],
      ['SLA Breach Hours (Scale-up Delay)', String(estimate.elasticity.breachCount)],
      [
        'On-Premise Break-Even vs Cheapest Cloud',
        estimate.breakEven.breakEvenMonthVsCheapestCloud
          ? `Month ${estimate.breakEven.breakEvenMonthVsCheapestCloud}`
          : 'Not within 60 months',
      ],
    ],
    theme: 'striped',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontSize: 8.5 },
    bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
    margin: { left: 14, right: 14 },
  });

  // SLA Breach Details (if any)
  if (estimate.elasticity.breachHours.length > 0) {
    const afterSummaryY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 220;
    doc.setFontSize(10.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(185, 28, 28);
    doc.text('SLA Breach Hours (Caused by 1-Hour Scale-Up Delay)', 14, afterSummaryY + 9);

    autoTable(doc, {
      startY: afterSummaryY + 12,
      head: [['Hour', 'Traffic (req/s)', 'Needed', 'Active', 'Shortfall (req/s)']],
      body: estimate.elasticity.breachHours.map((b) => [
        b.label,
        String(b.rps),
        String(b.neededInstances),
        String(b.activeInstances),
        String(b.shortfallRps),
      ]),
      theme: 'grid',
      headStyles: { fillColor: [185, 28, 28], textColor: 255, fontSize: 8 },
      bodyStyles: { fontSize: 8 },
      margin: { left: 14, right: 14 },
    });
  }

  const safeName = scenarioTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  doc.save(`${safeName || 'cloudwise-report'}.pdf`);
}
