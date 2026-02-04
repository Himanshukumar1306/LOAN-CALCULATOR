import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { LoanResult, LoanDetails } from './calculator';
import { formatCurrency } from './utils';

export const generatePDF = (result: LoanResult, values: LoanDetails, currencySymbol: string) => {
    const doc = new jsPDF();

    const addText = (text: string, x: number, y: number, fontSize: number = 12, color: [number, number, number] = [0, 0, 0], fontStyle: string = 'normal') => {
        doc.setFontSize(fontSize);
        doc.setTextColor(color[0], color[1], color[2]);
        doc.setFont('helvetica', fontStyle);
        doc.text(text, x, y);
    };

    // --- Header ---
    // Background for header
    doc.setFillColor(15, 23, 42); // slate-950 like
    doc.rect(0, 0, 210, 40, 'F');

    // Title
    addText("FinCalc Loan Report", 14, 20, 24, [255, 255, 255], 'bold');
    addText(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30, 10, [200, 200, 200]);

    // --- Loan Parameters ---
    let yPos = 50;
    addText("Loan Parameters", 14, yPos, 16, [40, 40, 40], 'bold');

    // Helper to handle currency formatting and font issues
    const fmt = (amount: number) => {
        const str = formatCurrency(amount, currencySymbol);
        return currencySymbol === '₹' ? str.replace('₹', 'Rs. ') : str;
    };

    const detailsData = [
        ["Loan Amount", fmt(values.loanAmount)],
        // Down Payment removed as requested
        ["Interest Rate", `${values.interestRate}%`],
        ["Duration", `${values.durationYears} Years`],
        ["Start Date", new Date(values.startDate).toLocaleDateString()],
        ["Extra Monthly Payment", fmt(values.extraMonthly)],
        ["Annual Extra Payment", fmt(values.extraYearly)],
    ];

    autoTable(doc, {
        startY: yPos + 5,
        head: [['Parameter', 'Value']],
        body: detailsData,
        theme: 'grid',
        headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 10, cellPadding: 2, overflow: 'linebreak' },
        columnStyles: {
            0: { fontStyle: 'bold', cellWidth: 50 }, // Reduced from 80 to 50 to give Col 1 ~36mm
            1: { cellWidth: 'auto' } // Let value take remaining space
        },
        margin: { left: 14, right: 110 } // Width approx 86mm
    });

    // --- Summary Section (Right Side) ---
    // Custom formatted values as per user request to ensure single line fit
    // Using a safer font/char approach or ensuring width is enough

    // We force the symbol to be correct based on request (INR gets ₹ explicitly if needed, but formatCurrency handles it). 
    // The request specifically asked for "with ₹ sign before...". formatCurrency already does this for INR. 
    // We just need to ensure no wrapping.

    const summaryData = [
        ["Monthly Payment", fmt(result.monthlyPayment)],
        ["Total Interest", `${fmt(result.totalInterest)}%`], // Adding % at end for Interest
        ["Total Payment", fmt(result.totalPayment)],
        ["Years Saved", `${result.yearsSaved.toFixed(1)} Years`],
    ];

    // Reset Y to align with first table but on the right
    autoTable(doc, {
        startY: yPos + 5,
        head: [['Metric', 'Amount']],
        body: summaryData,
        theme: 'grid',
        headStyles: { fillColor: [59, 130, 246], textColor: 255, fontStyle: 'bold' }, // Blue
        styles: { fontSize: 10, cellPadding: 3, overflow: 'linebreak' }, // increased padding
        columnStyles: {
            0: { fontStyle: 'bold', cellWidth: 40 }, // Reduced metric column slightly
            1: { cellWidth: 'auto', halign: 'left' }, // Auto width for Amount to take remaining space, preventing wrap
        },
        margin: { left: 115, right: 14 }
    });

    // --- Amortization Schedule ---
    // @ts-ignore
    const finalY = (doc as any).lastAutoTable.finalY + 20;

    addText("Amortization Schedule", 14, finalY, 16, [40, 40, 40], 'bold');

    const tableRows = result.schedule.map((row, index) => {
        const prevRow = index > 0 ? result.schedule[index - 1] : null;
        // Re-calculate monthly principal/interest exactly as displayed in UI
        const principalMonth = row.paidPrincipal - (prevRow ? prevRow.paidPrincipal : 0);
        const interestMonth = row.paidInterest - (prevRow ? prevRow.paidInterest : 0);

        return [
            row.date,
            fmt(principalMonth),
            fmt(interestMonth),
            fmt(row.balance)
        ];
    });

    autoTable(doc, {
        startY: finalY + 5,
        head: [['Date', 'Principal', 'Interest', 'Balance']],
        body: tableRows,
        theme: 'striped',
        headStyles: { fillColor: [71, 85, 105], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 9, cellPadding: 2 },
        margin: { left: 14, right: 14 }
    });

    doc.save('FinCalc_Report.pdf');
};
