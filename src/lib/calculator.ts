export interface LoanDetails {
    loanAmount: number;
    downPayment: number;
    interestRate: number;
    durationYears: number;
    extraMonthly: number;
    extraYearly: number;
    propertyValue: number;
    propertyAppreciation: number;
    startDate: string;
}

export interface AmortizationPoint {
    month: number;
    year: number;
    date: string;
    balance: number;
    paidPrincipal: number;
    paidInterest: number;
    totalPaid: number;
    equity: number;
    propertyValue: number;
}

export interface LoanResult {
    monthlyPayment: number;
    totalInterest: number;
    totalPayment: number;
    yearsSaved: number;
    schedule: AmortizationPoint[];
}

export function calculateLoan(details: LoanDetails): LoanResult {
    const principal = details.loanAmount - details.downPayment;
    // If principal is <= 0 handle gracefully
    if (principal <= 0) {
        return {
            monthlyPayment: 0,
            totalInterest: 0,
            totalPayment: 0,
            yearsSaved: 0,
            schedule: [],
        };
    }

    const monthlyRate = (details.interestRate || 0) / 100 / 12;
    const totalMonths = (details.durationYears || 30) * 12;
    const growthRateMonthly = (details.propertyAppreciation || 0) / 100 / 12;
    const start = details.startDate ? new Date(details.startDate) : new Date();
    if (isNaN(start.getTime())) start.setTime(Date.now());

    // Standard EMI
    let emi = 0;
    if (monthlyRate === 0) {
        emi = principal / totalMonths;
    } else {
        emi =
            (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
            (Math.pow(1 + monthlyRate, totalMonths) - 1);
    }

    const schedule: AmortizationPoint[] = [];
    let balance = principal;
    let totalInterest = 0;
    let totalPrincipal = 0;

    // Real initial equity is down payment + (Property Value - Loan Amount if checking strictly property equity)
    // But usually Equity = Property Value - Remaining Loan Balance
    // We assume Property Value stays constant for simplicity or can grow (let's assume constant for this calc unless specified)

    let currentMonth = 0;
    let currentPropertyValue = details.propertyValue;

    // Loop until balance is 0 or max months reached (safety cap 100 years)
    while (balance > 0.01 && currentMonth < 1200) {
        currentMonth++;

        // Update date
        const currentDate = new Date(start);
        currentDate.setMonth(start.getMonth() + currentMonth);
        const day = currentDate.getDate().toString().padStart(2, '0');
        const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
        const year = currentDate.getFullYear();
        const dateStr = `${day}/${month}/${year}`;

        // Update Property Value
        currentPropertyValue = currentPropertyValue * (1 + growthRateMonthly);

        const interestForMonth = balance * monthlyRate;
        let principalForMonth = emi - interestForMonth;

        // Add extra monthly payment
        let actualPayment = emi + (details.extraMonthly || 0);

        // Add extra yearly payment (bonus) every 12 months
        if (currentMonth % 12 === 0 && details.extraYearly > 0) {
            actualPayment += details.extraYearly;
        }

        // If last payment is smaller than calculated
        if (balance + interestForMonth < actualPayment) {
            actualPayment = balance + interestForMonth;
            principalForMonth = actualPayment - interestForMonth;
        } else {
            // If extra payment makes principalForMonth > balance
            principalForMonth = actualPayment - interestForMonth;
            if (principalForMonth > balance) {
                principalForMonth = balance;
                actualPayment = principalForMonth + interestForMonth;
            }
        }

        balance -= principalForMonth;
        if (balance < 0) balance = 0;

        totalInterest += interestForMonth;
        totalPrincipal += principalForMonth;

        schedule.push({
            month: currentMonth,
            year: Math.floor(currentMonth / 12),
            date: dateStr,
            balance: balance,
            paidPrincipal: totalPrincipal,
            paidInterest: totalInterest,
            totalPaid: totalPrincipal + totalInterest + details.downPayment, // include downpayment in total money out? Maybe separate.
            equity: currentPropertyValue - balance,
            propertyValue: currentPropertyValue
        });
    }

    const originalMonths = details.durationYears * 12;
    const actualMonths = schedule.length;
    const yearsSaved = Math.max(0, (originalMonths - actualMonths) / 12);

    return {
        monthlyPayment: emi,
        totalInterest,
        totalPayment: totalPrincipal + totalInterest,
        yearsSaved,
        schedule,
    };
}
