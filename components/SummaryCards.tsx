import React from 'react';
import { LoanResult } from '@/lib/calculator';
import { formatCurrency } from '@/lib/utils';

interface SummaryCardsProps {
    result: LoanResult;
    currencySymbol?: string;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ result, currencySymbol = "$" }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {/* Hero Card - Monthly Payment */}
            <div className="md:col-span-2 glass-panel p-6 rounded-2xl border-l-4 border-l-primary relative overflow-hidden group">

                <h3 className="text-muted-foreground font-medium mb-1">Monthly Payment</h3>
                <p className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                    {formatCurrency(result.monthlyPayment, currencySymbol, { maximumFractionDigits: 0 })}
                </p>
                <p className="text-xs text-primary mt-2 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    Standard EMI
                </p>
            </div>

            {/* Total Interest */}
            <div className="glass-panel p-6 rounded-2xl border-t-4 border-t-destructive/80">
                <h3 className="text-muted-foreground text-sm font-medium mb-1">Total Interest</h3>
                <p className="text-2xl font-bold text-destructive-foreground">
                    {formatCurrency(result.totalInterest, currencySymbol, { maximumFractionDigits: 0 })}
                </p>
                <p className="text-xs text-muted-foreground mt-2">Cost of borrowing</p>
            </div>

            {/* Total Payable */}
            <div className="glass-panel p-6 rounded-2xl border-t-4 border-t-secondary">
                <h3 className="text-muted-foreground text-sm font-medium mb-1">Total Amount Payable</h3>
                <p className="text-2xl font-bold text-secondary-foreground">
                    {formatCurrency(result.totalPayment, currencySymbol, { maximumFractionDigits: 0 })}
                </p>
                <p className="text-xs text-muted-foreground mt-2">Principal + Interest</p>
            </div>

            {/* If saving exists */}
            {result.yearsSaved > 0 && (
                <div className="glass-panel p-6 rounded-2xl border-t-4 border-t-accent">
                    <h3 className="text-muted-foreground text-sm font-medium mb-1">Time Saved</h3>
                    <p className="text-2xl font-bold text-accent-foreground">
                        {result.yearsSaved.toFixed(1)} <span className="text-sm font-normal">Years</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">Due to extra payments</p>
                </div>
            )}
        </div>
    );
};
