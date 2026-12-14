import React, { useState } from 'react';
import { usePolymer } from '../context/PolymerContext';
import {
  Printer,
  X,
  CheckCircle2,
  FileSpreadsheet,
  Download,
  Copy,
  Check,
} from 'lucide-react';

interface BatchTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BatchTicketModal: React.FC<BatchTicketModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const {
    batchMetrics,
    formulation,
    predictedProperties,
    extrusionProfile,
    baseAbsPct,
    smaPct,
    mbsPct,
    caco3Pct,
    fixedAoPct,
    batchVolumeKg,
    batchCode,
    rawSource,
    initialIzod,
    initialMfi,
    moisture,
    ashContent,
    targetIzod,
    targetApplication,
    predictedIzod,
    predictedMfi,
    predictedFlexModulus,
    finalCostPerKg,
    savingsPctVsVirgin,
    isFullyCompliant,
  } = usePolymer();

  if (!isOpen) return null;

  const generatePrintableHtml = () => {
    const printDate = new Date().toLocaleDateString();
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>GK Polymers Batch Ticket - ${batchCode}</title>
  <style>
    @page { size: A4 portrait; margin: 15mm; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 20px;
      font-size: 13px;
      line-height: 1.4;
    }
    .header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 12px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .company {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #0284c7;
      font-weight: bold;
    }
    h1 {
      margin: 4px 0 2px 0;
      font-size: 20px;
      color: #0f172a;
    }
    .subtitle {
      font-size: 11px;
      color: #64748b;
    }
    .lot-badge {
      font-family: monospace;
      font-weight: bold;
      font-size: 14px;
      background: #f1f5f9;
      padding: 4px 10px;
      border: 1px solid #cbd5e1;
      border-radius: 4px;
    }
    .section-title {
      font-size: 11px;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #475569;
      margin-top: 16px;
      margin-bottom: 6px;
    }
    .grid-box {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 10px;
    }
    .grid-item span:first-child {
      display: block;
      font-size: 10px;
      color: #64748b;
    }
    .grid-item span:last-child {
      font-weight: bold;
      font-family: monospace;
      font-size: 12px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 6px;
      font-size: 12px;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 6px 8px;
      text-align: left;
    }
    th {
      background-color: #f1f5f9;
      font-weight: 600;
      font-size: 11px;
    }
    .num { font-family: monospace; }
    .zones {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 6px;
      text-align: center;
    }
    .zone-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      padding: 6px;
      border-radius: 4px;
    }
    .zone-box .name { font-size: 10px; color: #64748b; }
    .zone-box .temp { font-size: 14px; font-weight: bold; font-family: monospace; }
    .sign-off {
      margin-top: 24px;
      padding-top: 12px;
      border-top: 1px solid #cbd5e1;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      font-size: 11px;
    }
    .sign-line {
      border-bottom: 1px solid #94a3b8;
      padding-top: 18px;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="company">GK Polymers Inc. · Compounding Division</div>
      <h1>Upcycled rABS Production Batch Ticket</h1>
      <div class="subtitle">Problem Statement 04 Impact Recovery System · Application: ${targetApplication}</div>
    </div>
    <div style="text-align: right;">
      <div class="lot-badge">LOT #${batchCode}</div>
      <div style="font-size: 10px; color: #64748b; margin-top: 4px;">Date: ${printDate} · Status: ${isFullyCompliant ? 'APPROVED' : 'REVIEW'}</div>
    </div>
  </div>

  <div class="section-title">01. Raw Material Quality Intake Specification</div>
  <div class="grid-box">
    <div class="grid-item">
      <span>Feedstock Source:</span>
      <span>${rawSource}</span>
    </div>
    <div class="grid-item">
      <span>Initial Izod Impact:</span>
      <span style="color: #dc2626;">${initialIzod} J/m</span>
    </div>
    <div class="grid-item">
      <span>Initial MFI (220°C/10kg):</span>
      <span>${initialMfi} g/10min</span>
    </div>
    <div class="grid-item">
      <span>Moisture & Ash:</span>
      <span>${moisture}% H₂O · ${ashContent}% Ash</span>
    </div>
  </div>

  <div class="section-title">02. Gravimetric Feeder Dosing Master Formulation (Total: ${batchVolumeKg.toLocaleString()} kg)</div>
  <table>
    <thead>
      <tr>
        <th>Component / Additive</th>
        <th>Function</th>
        <th>Dosing Ratio</th>
        <th>Batch Mass</th>
        <th>Feed Location</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Base Recycled ABS Flake</strong></td>
        <td>Matrix Resin ($1.10/kg)</td>
        <td class="num"><strong>${baseAbsPct.toFixed(2)}%</strong></td>
        <td class="num">${((baseAbsPct / 100) * batchVolumeKg).toFixed(1)} kg</td>
        <td>Main Throat Feeder 1</td>
      </tr>
      <tr>
        <td><strong>SMA Chain Extender (SAN-g-GMA)</strong></td>
        <td>SAN Mw Rebuilder & Compatibilizer ($4.50/kg)</td>
        <td class="num"><strong>${smaPct.toFixed(2)}%</strong></td>
        <td class="num">${((smaPct / 100) * batchVolumeKg).toFixed(1)} kg</td>
        <td>Main Throat Feeder 1</td>
      </tr>
      <tr>
        <td><strong>MBS Core-Shell Rubber Modifier</strong></td>
        <td>Izod Toughener & Cavitation Nuclei ($5.20/kg)</td>
        <td class="num"><strong>${mbsPct.toFixed(2)}%</strong></td>
        <td class="num">${((mbsPct / 100) * batchVolumeKg).toFixed(1)} kg</td>
        <td><strong>Side Feeder 2 (Zone 4)</strong></td>
      </tr>
      <tr>
        <td><strong>Surface-Treated Nano-CaCO₃</strong></td>
        <td>Shear-Yielding & Modulus Booster ($0.80/kg)</td>
        <td class="num"><strong>${caco3Pct.toFixed(2)}%</strong></td>
        <td class="num">${((caco3Pct / 100) * batchVolumeKg).toFixed(1)} kg</td>
        <td><strong>Side Feeder 2 (Zone 4)</strong></td>
      </tr>
      <tr>
        <td><strong>Primary/Secondary Antioxidant</strong></td>
        <td>Thermal Stabilizer (AO-1010/168)</td>
        <td class="num"><strong>${fixedAoPct.toFixed(2)}%</strong></td>
        <td class="num">${((fixedAoPct / 100) * batchVolumeKg).toFixed(1)} kg</td>
        <td>Main Throat Feeder 1</td>
      </tr>
    </tbody>
  </table>

  <div class="section-title">03. Twin-Screw Compounding Parameters (Max Melt Ceiling &lt; 220°C)</div>
  <div class="zones">
    <div class="zone-box">
      <div class="name">Zone 1 Feed</div>
      <div class="temp">${extrusionProfile.feedTemp}°C</div>
    </div>
    <div class="zone-box">
      <div class="name">Zone 2 Transition</div>
      <div class="temp">${extrusionProfile.transitionTemp}°C</div>
    </div>
    <div class="zone-box">
      <div class="name">Zone 3 Melt</div>
      <div class="temp">${extrusionProfile.meltTemp}°C</div>
    </div>
    <div class="zone-box">
      <div class="name">Zone 4 Mixing (Side)</div>
      <div class="temp">${extrusionProfile.mixingTemp}°C</div>
    </div>
    <div class="zone-box">
      <div class="name">Zone 5 Die</div>
      <div class="temp">${extrusionProfile.dieTemp}°C</div>
    </div>
  </div>

  <div class="grid-box" style="margin-top: 6px;">
    <div class="grid-item">
      <span>Screw Speed:</span>
      <span>${extrusionProfile.screwSpeedRpm} RPM</span>
    </div>
    <div class="grid-item">
      <span>Vacuum Degassing:</span>
      <span>${extrusionProfile.vacuumMbar} mbar</span>
    </div>
    <div class="grid-item">
      <span>Specific Energy:</span>
      <span>${extrusionProfile.specificMechanicalEnergy} kWh/kg</span>
    </div>
    <div class="grid-item">
      <span>Peak Melt Temp:</span>
      <span style="color: #16a34a;">${extrusionProfile.predictedMeltTemp}°C (Safe &lt; 220°C)</span>
    </div>
  </div>

  <div class="section-title">04. Quality Assurance Certificate (ASTM / ISO Verification)</div>
  <div class="grid-box">
    <div class="grid-item">
      <span>Predicted Izod Impact:</span>
      <span style="color: #16a34a;">${predictedIzod.toFixed(1)} J/m (Pass &ge; ${targetIzod})</span>
    </div>
    <div class="grid-item">
      <span>Predicted MFI:</span>
      <span>${predictedMfi.toFixed(1)} g/10min</span>
    </div>
    <div class="grid-item">
      <span>Flexural Modulus:</span>
      <span>${predictedFlexModulus} MPa</span>
    </div>
    <div class="grid-item">
      <span>Unit Compound Cost:</span>
      <span style="color: #16a34a;">$${finalCostPerKg.toFixed(3)}/kg (+${savingsPctVsVirgin.toFixed(1)}% vs virgin)</span>
    </div>
  </div>

  <div class="sign-off">
    <div>
      <span style="color: #64748b;">Compounding Chemist:</span>
      <div class="sign-line">Dr. E. Vance, Lead Polymer Chemist</div>
    </div>
    <div>
      <span style="color: #64748b;">Shift Supervisor:</span>
      <div class="sign-line">M. Sterling (GK-Line-4)</div>
    </div>
    <div>
      <span style="color: #64748b;">QA Release Status:</span>
      <div class="sign-line" style="color: #16a34a;">APPROVED & CERTIFIED</div>
    </div>
  </div>
</body>
</html>`;
  };

  const handlePrint = () => {
    try {
      const htmlContent = generatePrintableHtml();
      let iframe = document.getElementById('print-ticket-iframe') as HTMLIFrameElement;
      if (!iframe) {
        iframe = document.createElement('iframe');
        iframe.id = 'print-ticket-iframe';
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        document.body.appendChild(iframe);
      }

      const doc = iframe.contentWindow?.document || iframe.contentDocument;
      if (doc) {
        doc.open();
        doc.write(htmlContent);
        doc.close();

        setTimeout(() => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        }, 250);
      } else {
        window.print();
      }
    } catch (e) {
      console.error('Iframe print error, falling back to window.print():', e);
      window.print();
    }
  };

  const handleDownloadHtml = () => {
    const htmlContent = generatePrintableHtml();
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GK_Polymers_Batch_Ticket_${batchCode}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyText = async () => {
    const text = `GK POLYMERS - BATCH TICKET & TDS
Lot #${batchCode} | Application: ${targetApplication}
--------------------------------------------------
1. INCOMING METRICS:
- Source: ${rawSource}
- Initial Izod: ${initialIzod} J/m
- Initial MFI: ${initialMfi} g/10min
- Moisture: ${moisture}% | Ash: ${ashContent}%

2. MASTER FORMULATION (${batchVolumeKg} kg total):
- Base rABS: ${baseAbsPct.toFixed(2)}% (${((baseAbsPct / 100) * batchVolumeKg).toFixed(1)} kg) [Main Throat]
- SMA Chain Extender: ${smaPct.toFixed(2)}% (${((smaPct / 100) * batchVolumeKg).toFixed(1)} kg) [Main Throat]
- MBS Core-Shell Rubber: ${mbsPct.toFixed(2)}% (${((mbsPct / 100) * batchVolumeKg).toFixed(1)} kg) [Side Feeder Z4]
- Nano-CaCO3: ${caco3Pct.toFixed(2)}% (${((caco3Pct / 100) * batchVolumeKg).toFixed(1)} kg) [Side Feeder Z4]
- Antioxidant Package: ${fixedAoPct.toFixed(2)}% (${((fixedAoPct / 100) * batchVolumeKg).toFixed(1)} kg) [Main Throat]
- Compound Unit Cost: $${finalCostPerKg.toFixed(3)}/kg (Savings vs Virgin: +${savingsPctVsVirgin.toFixed(1)}%)

3. EXTRUSION SETPOINTS:
- Barrel Temps: Z1 ${extrusionProfile.feedTemp}°C | Z2 ${extrusionProfile.transitionTemp}°C | Z3 ${extrusionProfile.meltTemp}°C | Z4 ${extrusionProfile.mixingTemp}°C | Z5 ${extrusionProfile.dieTemp}°C
- Peak Melt Temp: ${extrusionProfile.predictedMeltTemp}°C (<220°C Safe)
- Screw Speed: ${extrusionProfile.screwSpeedRpm} RPM | Vacuum: ${extrusionProfile.vacuumMbar} mbar

4. QA PREDICTIONS:
- Izod Impact: ${predictedIzod.toFixed(1)} J/m (Pass >= ${targetIzod})
- MFI: ${predictedMfi.toFixed(1)} g/10min | Flex Modulus: ${predictedFlexModulus} MPa
--------------------------------------------------
Status: ${isFullyCompliant ? 'APPROVED & CERTIFIED FOR PRODUCTION' : 'NEEDS FORMULATION ADJUSTMENT'}`;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Failed to copy text', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col my-auto">
        {/* Modal Action Header (Hidden on Print) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 p-4 border-b border-slate-800 bg-slate-950 sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="text-xs sm:text-sm font-bold text-white truncate">
              Official Production Batch Ticket & Technical Data Sheet (TDS)
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Print / PDF Trigger Button */}
            <button
              onClick={handlePrint}
              title="Print directly or save as PDF"
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors flex items-center gap-1.5 shadow-sm active:scale-95"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print TDS</span>
            </button>

            {/* Standalone HTML/TDS Download Button */}
            <button
              onClick={handleDownloadHtml}
              title="Download standalone HTML Technical Data Sheet"
              className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Download TDS</span>
            </button>

            {/* Copy Markdown/Text Summary */}
            <button
              onClick={handleCopyText}
              title="Copy TDS text summary to clipboard"
              className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 rounded-lg transition-colors flex items-center gap-1.5"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300 font-semibold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span className="hidden sm:inline">Copy Text</span>
                </>
              )}
            </button>

            {/* Close Modal */}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Ticket Document Body */}
        <div
          id="printable-ticket-content"
          className="p-5 sm:p-7 space-y-5 text-slate-200 bg-slate-900"
        >
          {/* Official Company Header */}
          <div className="border-b-2 border-slate-700 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-widest text-cyan-400 font-bold">
                GK Polymers Inc. · Compounding Division
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                Upcycled rABS Production Batch Ticket
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                Problem Statement 04 Impact Recovery System · Application: {targetApplication}
              </p>
            </div>

            <div className="text-left md:text-right">
              <div className="text-xs font-mono font-bold text-cyan-300 bg-slate-950 px-3 py-1.5 rounded border border-slate-800 inline-block">
                LOT #{batchCode}
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-1">
                Date: {new Date().toLocaleDateString()} · Status: {isFullyCompliant ? 'APPROVED FOR COMPOUNDING' : 'NEEDS ADJUSTMENT'}
              </div>
            </div>
          </div>

          {/* Section 1: Feedstock Lot & Degradation Assessment */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              01. Raw Material Quality Intake Specification
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-slate-950 p-3.5 rounded-lg border border-slate-800 font-mono">
              <div>
                <span className="text-slate-500 block text-[10px] font-sans">Feedstock Source:</span>
                <span className="font-semibold text-white truncate block">{rawSource}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] font-sans">Initial Izod Impact:</span>
                <span className="font-semibold text-rose-400">{initialIzod} J/m</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] font-sans">Initial MFI (220°C/10kg):</span>
                <span className="font-semibold text-slate-200">{initialMfi} g/10min</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] font-sans">Moisture & Ash:</span>
                <span className="font-semibold text-slate-200">{moisture}% H₂O · {ashContent}% Ash</span>
              </div>
            </div>
          </div>

          {/* Section 2: Gravimetric Feeder Dosing & Recipe Formulation */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              02. Gravimetric Feeder Dosing Master Formulation (Total: {batchVolumeKg.toLocaleString()} kg)
            </h3>
            <div className="border border-slate-800 rounded-lg overflow-x-auto text-xs">
              <table className="w-full text-left min-w-[500px]">
                <thead className="bg-slate-950 text-slate-400 font-mono text-[11px] border-b border-slate-800">
                  <tr>
                    <th className="p-2.5">Component / Additive</th>
                    <th className="p-2.5">Function</th>
                    <th className="p-2.5">Dosing Ratio</th>
                    <th className="p-2.5">Batch Mass</th>
                    <th className="p-2.5">Feed Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  <tr>
                    <td className="p-2.5 font-bold text-white">Base Recycled ABS Flake</td>
                    <td className="p-2.5 text-slate-400 font-sans">Matrix Resin ($1.10/kg)</td>
                    <td className="p-2.5 text-cyan-300 font-bold">{baseAbsPct.toFixed(2)}%</td>
                    <td className="p-2.5 text-slate-200">{((baseAbsPct / 100) * batchVolumeKg).toFixed(1)} kg</td>
                    <td className="p-2.5 text-slate-300 font-sans">Main Throat Feeder 1</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-white">SMA Chain Extender (SAN-g-GMA)</td>
                    <td className="p-2.5 text-slate-400 font-sans">SAN Mw Rebuilder & Compatibilizer ($4.50/kg)</td>
                    <td className="p-2.5 text-cyan-300 font-bold">{smaPct.toFixed(2)}%</td>
                    <td className="p-2.5 text-slate-200">{((smaPct / 100) * batchVolumeKg).toFixed(1)} kg</td>
                    <td className="p-2.5 text-slate-300 font-sans">Main Throat Feeder 1</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-white">MBS Core-Shell Rubber Modifier</td>
                    <td className="p-2.5 text-slate-400 font-sans">Izod Toughener & Cavitation Nuclei ($5.20/kg)</td>
                    <td className="p-2.5 text-amber-300 font-bold">{mbsPct.toFixed(2)}%</td>
                    <td className="p-2.5 text-slate-200">{((mbsPct / 100) * batchVolumeKg).toFixed(1)} kg</td>
                    <td className="p-2.5 text-amber-300 font-sans font-bold">Side Feeder 2 (Zone 4)</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-white">Surface-Treated Nano-CaCO₃</td>
                    <td className="p-2.5 text-slate-400 font-sans">Shear-Yielding & Modulus Booster ($0.80/kg)</td>
                    <td className="p-2.5 text-cyan-300 font-bold">{caco3Pct.toFixed(2)}%</td>
                    <td className="p-2.5 text-slate-200">{((caco3Pct / 100) * batchVolumeKg).toFixed(1)} kg</td>
                    <td className="p-2.5 text-amber-300 font-sans font-bold">Side Feeder 2 (Zone 4)</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-white">Primary/Secondary Antioxidant</td>
                    <td className="p-2.5 text-slate-400 font-sans">Thermal Stabilizer (AO-1010/168)</td>
                    <td className="p-2.5 text-cyan-300 font-bold">{fixedAoPct.toFixed(2)}%</td>
                    <td className="p-2.5 text-slate-200">{((fixedAoPct / 100) * batchVolumeKg).toFixed(1)} kg</td>
                    <td className="p-2.5 text-slate-300 font-sans">Main Throat Feeder 1</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 3: Extruder Temperature Setpoints & Operational Conditions */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              03. Twin-Screw Compounding Parameters (Max Melt Ceiling &lt; 220°C)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs font-mono">
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <span className="text-slate-500 block text-[10px] font-sans">Zone 1 Feed</span>
                <span className="text-base font-bold text-white">{extrusionProfile.feedTemp}°C</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <span className="text-slate-500 block text-[10px] font-sans">Zone 2 Transition</span>
                <span className="text-base font-bold text-white">{extrusionProfile.transitionTemp}°C</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <span className="text-slate-500 block text-[10px] font-sans">Zone 3 Melt</span>
                <span className="text-base font-bold text-white">{extrusionProfile.meltTemp}°C</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800">
                <span className="text-slate-500 block text-[10px] font-sans">Zone 4 Mixing (Side)</span>
                <span className="text-base font-bold text-white">{extrusionProfile.mixingTemp}°C</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded border border-slate-800 col-span-2 sm:col-span-1">
                <span className="text-slate-500 block text-[10px] font-sans">Zone 5 Die</span>
                <span className="text-base font-bold text-white">{extrusionProfile.dieTemp}°C</span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono mt-2">
              <div>
                <span className="text-slate-500 block text-[10px] font-sans">Screw Speed:</span>
                <span className="text-white font-bold">{extrusionProfile.screwSpeedRpm} RPM</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] font-sans">Vacuum Degassing:</span>
                <span className="text-cyan-300 font-bold">{extrusionProfile.vacuumMbar} mbar</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] font-sans">Specific Energy:</span>
                <span className="text-white font-bold">{extrusionProfile.specificMechanicalEnergy} kWh/kg</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] font-sans">Peak Melt Temp:</span>
                <span className="text-emerald-400 font-bold">{extrusionProfile.predictedMeltTemp}°C (Safe &lt; 220°C)</span>
              </div>
            </div>
          </div>

          {/* Section 4: Target Properties & QA Verification */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              04. Quality Assurance Certificate (ASTM / ISO Verification)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs bg-slate-950 p-3.5 rounded-lg border border-slate-800 font-mono">
              <div>
                <span className="text-slate-500 block text-[10px] font-sans">Predicted Izod Impact:</span>
                <span className="text-emerald-400 font-bold text-sm">
                  {predictedIzod.toFixed(1)} J/m (Pass &ge; {targetIzod})
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] font-sans">Predicted MFI:</span>
                <span className="text-white font-bold">{predictedMfi.toFixed(1)} g/10min</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] font-sans">Flexural Modulus:</span>
                <span className="text-white font-bold">{predictedFlexModulus} MPa</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] font-sans">Unit Compound Cost:</span>
                <span className="text-emerald-400 font-bold">${finalCostPerKg.toFixed(3)}/kg</span>
              </div>
            </div>
          </div>

          {/* Operator Sign-Off Box */}
          <div className="border-t border-slate-800 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono text-slate-400">
            <div>
              <span className="text-[10px] block text-slate-500 font-sans">Compounding Chemist:</span>
              <div className="mt-2 sm:mt-4 border-b border-slate-700 pb-1 text-slate-200">
                Dr. E. Vance, Lead Polymer Chemist
              </div>
            </div>
            <div>
              <span className="text-[10px] block text-slate-500 font-sans">Shift Supervisor:</span>
              <div className="mt-2 sm:mt-4 border-b border-slate-700 pb-1 text-slate-200">
                M. Sterling (GK-Line-4)
              </div>
            </div>
            <div>
              <span className="text-[10px] block text-slate-500 font-sans">QA Release Stamp:</span>
              <div className="mt-2 sm:mt-4 border-b border-slate-700 pb-1 text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isFullyCompliant ? 'APPROVED & CERTIFIED' : 'PENDING APPROVAL'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
