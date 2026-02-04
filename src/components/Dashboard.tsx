"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { calculateLoan, LoanDetails } from '@/lib/calculator';
import { InputSection } from './InputSection';
import { SummaryCards } from './SummaryCards';
import { ChartsSection } from './ChartsSection';
import { motion } from 'framer-motion';
import { formatCurrency } from '@/lib/utils';
import { generatePDF } from '@/lib/pdfGenerator';

export default function Dashboard() {
    const [values, setValues] = useState<LoanDetails>({
        loanAmount: 5000000,
        downPayment: 1000000,
        interestRate: 8.5,
        durationYears: 20,
        extraMonthly: 0,
        extraYearly: 0,
        propertyValue: 6000000,
        propertyAppreciation: 4.0,
        startDate: new Date().toISOString().split('T')[0]
    });

    const [currency, setCurrency] = useState('₹');
    const [copied, setCopied] = useState(false);

    // Parse URL params on mount
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            const updates: Partial<LoanDetails> = {};
            let hasUpdates = false;

            if (params.get('amount')) { updates.loanAmount = Number(params.get('amount')); hasUpdates = true; }
            if (params.get('down')) { updates.downPayment = Number(params.get('down')); hasUpdates = true; }
            if (params.get('rate')) { updates.interestRate = Number(params.get('rate')); hasUpdates = true; }
            if (params.get('years')) { updates.durationYears = Number(params.get('years')); hasUpdates = true; }
            if (params.get('extra')) { updates.extraMonthly = Number(params.get('extra')); hasUpdates = true; }
            if (params.get('extraY')) { updates.extraYearly = Number(params.get('extraY')); hasUpdates = true; }

            if (params.get('curr')) {
                setCurrency(decodeURIComponent(params.get('curr')!));
            }

            if (hasUpdates) {
                setValues(prev => ({ ...prev, ...updates }));
            }
        }
    }, []);

    const [isShareMenuOpen, setIsShareMenuOpen] = useState(false);

    const getShareUrl = () => {
        const params = new URLSearchParams();
        params.set('amount', values.loanAmount.toString());
        params.set('down', values.downPayment.toString());
        params.set('rate', values.interestRate.toString());
        params.set('years', values.durationYears.toString());
        params.set('extra', values.extraMonthly.toString());
        params.set('extraY', values.extraYearly.toString());
        params.set('curr', encodeURIComponent(currency));
        return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(getShareUrl()).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
            setIsShareMenuOpen(false);
        });
    };

    const handleWhatsAppShare = () => {
        const url = encodeURIComponent(getShareUrl());
        const text = encodeURIComponent(`Check out my loan calculation: `);
        window.open(`https://wa.me/?text=${text}${url}`, '_blank');
        setIsShareMenuOpen(false);
    };

    const handleGmailShare = () => {
        const url = getShareUrl();
        const subject = "Loan Calculation Report";
        const body = `Here is the loan calculation report I created using FinCalc:\n\n${url}`;

        // Use specific Gmail web link instead of generic mailto
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.open(gmailUrl, '_blank');
        setIsShareMenuOpen(false);
    };

    const currencies = [
        { code: 'AUD', symbol: '$', name: 'Australian Dollar' },
        { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
        { code: 'GBP', symbol: '£', name: 'British Pound Sterling' },
        { code: 'CAD', symbol: '$', name: 'Canadian Dollar' },
        { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
        { code: 'EUR', symbol: '€', name: 'Euro' },
        { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar' },
        { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
        { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
        { code: 'MXN', symbol: '$', name: 'Mexican Peso' },
        { code: 'NZD', symbol: '$', name: 'New Zealand Dollar' },
        { code: 'RUB', symbol: '₽', name: 'Russian Ruble' },
        { code: 'SGD', symbol: '$', name: 'Singapore Dollar' },
        { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
        { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc' },
        { code: 'USD', symbol: '$', name: 'United States Dollar' },
    ];

    const result = useMemo(() => calculateLoan(values), [values]);

    const [tablePage, setTablePage] = useState(0);

    const totalYears = Math.ceil(result.schedule.length / 12);
    const startIdx = tablePage * 12;
    const endIdx = Math.min((tablePage + 1) * 12, result.schedule.length);
    const currentYearData = result.schedule.slice(startIdx, endIdx);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="container mx-auto px-4 py-8 max-w-[1600px]"
        >
            <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-4xl md:text-5xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white via-white/80 to-transparent tracking-tight">
                        FinCalc<span className="text-primary">.</span>
                    </h1>
                    <p className="text-muted-foreground text-lg mt-2">
                        Professional Mortgage & Loan Analytics
                    </p>
                </div>
                <div className="flex gap-2 items-center">
                    <div className="relative group">
                        <select
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value)}
                            className="appearance-none bg-white/5 border border-white/10 hover:bg-white/10 text-white py-2 pl-4 pr-8 rounded-lg outline-none focus:ring-2 focus:ring-primary transition-all cursor-pointer"
                        >
                            {currencies.map(c => (
                                <option key={c.code} value={c.symbol} className="bg-slate-900 text-white">
                                    {c.code} ({c.symbol})
                                </option>
                            ))}
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                            <svg width="10" height="6" viewBox="0 0 10 6" fill="currentColor"><path d="M0 0.5L5 5.5L10 0.5H0Z" /></svg>
                        </div>
                    </div>

                    <button
                        onClick={() => generatePDF(result, values, currency)}
                        className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium transition-colors hidden sm:block"
                    >
                        Export PDF
                    </button>
                    <div className="relative">
                        <button
                            onClick={() => setIsShareMenuOpen(!isShareMenuOpen)}
                            className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-white text-sm font-medium shadow-lg shadow-primary/20 transition-all flex items-center gap-2"
                        >
                            Share Report
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${isShareMenuOpen ? 'rotate-180' : ''}`}><polyline points="6 9 12 15 18 9"></polyline></svg>
                        </button>

                        {isShareMenuOpen && (
                            <div className="absolute right-0 top-full mt-2 w-48 rounded-xl bg-slate-900 border border-white/10 shadow-xl overflow-hidden z-50">
                                <button onClick={handleCopyLink} className="w-full text-left px-4 py-3 hover:bg-white/5 flex items-center gap-2 text-sm text-slate-200 transition-colors">
                                    {copied ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-400"><polyline points="20 6 9 17 4 12" /></svg> : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>}
                                    {copied ? 'Copied!' : 'Copy Link'}
                                </button>
                                <button onClick={handleWhatsAppShare} className="w-full text-left px-4 py-3 hover:bg-white/5 flex items-center gap-2 text-sm text-slate-200 transition-colors">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="text-green-500"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                                    WhatsApp
                                </button>
                                <button onClick={handleGmailShare} className="w-full text-left px-4 py-3 hover:bg-white/5 flex items-center gap-2 text-sm text-slate-200 transition-colors">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                                    Gmail
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column - Inputs */}
                <div className="lg:col-span-4 xl:col-span-3">
                    <InputSection values={values} onChange={setValues} currencySymbol={currency} />

                    <div className="mt-6 p-6 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/10 border border-primary/20">
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                            <span className="p-1 rounded-md bg-primary text-white text-xs">TIP</span>
                            Did you know?
                        </h4>
                        <p className="text-sm text-muted-foreground">
                            Paying an extra <span className="text-white font-bold">{formatCurrency(1000, currency)}/mo</span> could save you over <span className="text-white font-bold">3 years</span> of payments on a 20-year mortgage.
                        </p>
                    </div>
                </div>

                {/* Right Column - Results */}
                <div className="lg:col-span-8 xl:col-span-9">
                    <SummaryCards result={result} currencySymbol={currency} />
                    <ChartsSection result={result} currencySymbol={currency} values={values} />

                    {/* Detailed Table Preview */}
                    <div className="mt-8 glass-panel rounded-2xl overflow-hidden">
                        <div className="p-4 border-b border-white/10 flex justify-between items-center">
                            <h3 className="font-semibold">Amortization Schedule</h3>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setTablePage(p => Math.max(0, p - 1))}
                                    disabled={tablePage === 0}
                                    className="p-1 rounded hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                                >
                                    ← Prev Year
                                </button>
                                <span className="text-xs text-muted-foreground font-mono w-24 text-center">
                                    Year {tablePage + 1} of {totalYears}
                                </span>
                                <button
                                    onClick={() => setTablePage(p => Math.min(totalYears - 1, p + 1))}
                                    disabled={tablePage >= totalYears - 1}
                                    className="p-1 rounded hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                                >
                                    Next Year →
                                </button>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-white/5 text-muted-foreground">
                                    <tr>
                                        <th className="p-3">Date</th>
                                        <th className="p-3">Payment</th>
                                        <th className="p-3">Principal</th>
                                        <th className="p-3">Interest</th>
                                        <th className="p-3">Balance</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentYearData.map((row, index) => {
                                        // Calculate actual index in full array to compare with previous month correctly
                                        const actualIndex = startIdx + index;
                                        const prevRow = actualIndex > 0 ? result.schedule[actualIndex - 1] : null;

                                        // Principal for this month = diff in paidPrincipal
                                        const principalForMonth = row.paidPrincipal - (prevRow ? prevRow.paidPrincipal : 0);
                                        const interestForMonth = row.paidInterest - (prevRow ? prevRow.paidInterest : 0);

                                        return (
                                            <tr key={row.month} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                                <td className="p-3">{row.date}</td>
                                                <td className="p-3 font-mono">{formatCurrency(result.monthlyPayment + values.extraMonthly, currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                                <td className="p-3 font-mono text-blue-400">
                                                    {formatCurrency(principalForMonth, currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                </td>
                                                <td className="p-3 font-mono text-red-400">
                                                    {formatCurrency(interestForMonth, currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                </td>
                                                <td className="p-3 font-mono">{formatCurrency(row.balance, currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
