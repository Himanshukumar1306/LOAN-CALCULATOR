import React from 'react';
import { LoanDetails } from '@/lib/calculator';
import { Slider } from './ui/Slider';
import { RefreshCcw } from 'lucide-react';

interface InputSectionProps {
    values: LoanDetails;
    onChange: (values: LoanDetails) => void;
    currencySymbol: string;
}

export const InputSection: React.FC<InputSectionProps> = ({ values, onChange, currencySymbol }) => {

    const handleChange = (key: keyof LoanDetails, val: number) => {
        onChange({ ...values, [key]: val });
    };

    return (
        <div className="glass-panel p-6 rounded-2xl h-full">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                    Loan Parameters
                </h2>
                <button
                    onClick={() => onChange({
                        loanAmount: 5000000,
                        downPayment: 1000000,
                        interestRate: 8.5,
                        durationYears: 20,
                        extraMonthly: 0,
                        extraYearly: 0,
                        propertyValue: 6000000,
                        propertyAppreciation: 4.0,
                        startDate: new Date().toISOString().split('T')[0]
                    })}
                    className="p-2 hover:bg-white/10 rounded-full transition-colors text-muted-foreground hover:text-white"
                    title="Reset Defaults"
                >
                    <RefreshCcw size={18} />
                </button>
            </div>

            <div className="space-y-8">

                {/* Loan Amount */}
                <div>
                    <Slider
                        label="Loan Amount"
                        value={values.loanAmount}
                        min={10000}
                        max={100000000}
                        step={10000}
                        onChange={(v) => handleChange('loanAmount', v)}
                        prefix={currencySymbol}
                        logarithmic={true}
                    />
                </div>

                {/* Down Payment */}
                <div>
                    <Slider
                        label="Down Payment"
                        value={values.downPayment}
                        min={0}
                        max={values.loanAmount}
                        step={10000}
                        onChange={(v) => handleChange('downPayment', v)}
                        prefix={currencySymbol}
                    />
                    <p className="text-xs text-muted-foreground text-right mt-1">
                        {((values.downPayment / values.loanAmount) * 100).toFixed(1)}% of Loan
                    </p>
                </div>

                {/* Interest Rate */}
                <div>
                    <Slider
                        label="Interest Rate"
                        value={values.interestRate}
                        min={0.1}
                        max={20}
                        step={0.1}
                        onChange={(v) => handleChange('interestRate', v)}
                        suffix="%"
                    />
                </div>

                {/* Duration */}
                <div>
                    <Slider
                        label="Loan Duration"
                        value={values.durationYears}
                        min={1}
                        max={40}
                        step={1}
                        onChange={(v) => handleChange('durationYears', v)}
                        suffix=" Years"
                    />
                </div>

                <div className="border-t border-white/10 my-6"></div>

                {/* Optional Inputs */}
                <div className="space-y-6">
                    <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider">Advanced</h3>



                    {/* Start Date */}
                    <div>
                        <label className="text-sm font-medium text-muted-foreground mb-2 block">Start Date</label>
                        <input
                            type="date"
                            value={values.startDate}
                            onChange={(e) => {
                                // Simple validation or direct update
                                onChange({ ...values, startDate: e.target.value });
                            }}
                            className="w-full bg-black/20 border border-white/10 rounded-lg py-2 px-4 focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-xs font-mono"
                        />
                    </div>

                    {/* Extra Payment */}
                    <div className="space-y-4">
                        <Slider
                            label="Extra Monthly Payment"
                            value={values.extraMonthly}
                            min={0}
                            max={500000}
                            step={1000}
                            onChange={(v) => handleChange('extraMonthly', v)}
                            prefix={currencySymbol}
                        />

                        <Slider
                            label="Annual Extra Payment (Bonus)"
                            value={values.extraYearly || 0}
                            min={0}
                            max={2000000}
                            step={5000}
                            onChange={(v) => handleChange('extraYearly', v)}
                            prefix={currencySymbol}
                        />

                        <p className="text-xs text-accent mt-1">
                            Add to principal to finish earlier
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
};
