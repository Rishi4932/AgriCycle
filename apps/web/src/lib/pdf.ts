export type ActionPlanPdf = {
  crop: string;
  residue: string;
  location: string;
  pathway: string;
  quantityTonnes: number;
  moisturePct: number;
  circularityScore: number;
  suitabilityPct: number;
  valueMinInr: number;
  valueMaxInr: number;
  co2eAvoidedMinT: number;
  co2eAvoidedMaxT: number;
  nextSteps: string[];
  warnings: string[];
};

export async function exportPlan(plan: ActionPlanPdf, fileName: string): Promise<void> {
  try {
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 18;
    const textWidth = pageWidth - margin * 2;
    let y = 21;
    const addText = (text: string, fontSize = 10, lineHeight = 5) => {
      pdf.setFontSize(fontSize);
      const lines = pdf.splitTextToSize(text, textWidth) as string[];
      pdf.text(lines, margin, y);
      y += lines.length * lineHeight + 3;
    };
    const addSection = (title: string) => {
      y += 3;
      pdf.setDrawColor(31, 122, 77);
      pdf.setLineWidth(.5);
      pdf.line(margin, y, pageWidth - margin, y);
      y += 7;
      pdf.setTextColor(31, 122, 77);
      addText(title.toUpperCase(), 9, 4);
      pdf.setTextColor(28, 43, 34);
    };

    pdf.setTextColor(31, 122, 77);
    addText('AGRICYCLE  /  ACTION PLAN', 10, 5);
    pdf.setTextColor(25, 39, 30);
    addText(`${plan.crop} residue to ${plan.pathway}`, 19, 8);
    pdf.setTextColor(85, 101, 91);
    addText('Indicative planning estimate. Verify assumptions with a local agriculture extension officer or processor before acting.', 9, 4.5);
    pdf.setTextColor(28, 43, 34);
    addSection('Farm input');
    addText(`Residue: ${plan.residue}`);
    addText(`Location: ${plan.location}`);
    addText(`Quantity: ${plan.quantityTonnes.toFixed(2)} tonnes  |  Moisture: ${plan.moisturePct}%`);
    addSection('Pathway estimate');
    addText(`Suitability: ${plan.suitabilityPct}%  |  Circularity score: ${plan.circularityScore}/100`);
    addText(`Indicative value: INR ${plan.valueMinInr.toLocaleString('en-IN')} to INR ${plan.valueMaxInr.toLocaleString('en-IN')}`);
    addText(`Potential CO2e avoided: ${plan.co2eAvoidedMinT.toFixed(2)} to ${plan.co2eAvoidedMaxT.toFixed(2)} tonnes`);
    addSection('Next steps');
    plan.nextSteps.forEach(step => addText(`- ${step}`));
    if (plan.warnings.length) {
      addSection('Warnings');
      plan.warnings.forEach(warning => addText(warning));
    }
    y += 3;
    pdf.setTextColor(100, 110, 103);
    addText('All figures are indicative defaults. Processor entries are demo data. This plan is not a guarantee of price, safety, availability or environmental outcome.', 8, 4);
    pdf.save(fileName);
  } catch {
    window.print();
  }
}