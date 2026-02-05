"use client";

import React, { useState } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { LoanResult, LoanDetails } from '@/lib/calculator';
import { formatCurrency } from '@/lib/utils';

interface ChartsSectionProps {
    result: LoanResult;
    currencySymbol: string;
    values: LoanDetails;
}

export const ChartsSection: React.FC<ChartsSectionProps> = ({ result, currencySymbol, values }) => {

    // Prepare Data: Add initial start point (Month 0)
    const startObj = new Date(values.startDate);
    const day = startObj.getDate().toString().padStart(2, '0');
    const month = (startObj.getMonth() + 1).toString().padStart(2, '0');
    const year = startObj.getFullYear();
    const startDateStr = `${day}/${month}/${year}`;

    const startPoint = {
        month: 0,
        date: startDateStr,
        HomeValue: values.propertyValue,
        LoanBalance: values.loanAmount - values.downPayment, // Starting Balance = Principal
        TotalPaid: 0
    };

    const scheduleData = result.schedule.map(point => ({
        month: point.month,
        date: point.date, // e.g. "1/1/24"
        HomeValue: Math.round(point.propertyValue),
        LoanBalance: Math.round(point.balance),
        TotalPaid: Math.round(point.totalPaid),
    }));

    const data = [startPoint, ...scheduleData];

    // Get last point for "Label at end" simulation
    const lastPoint = data[data.length - 1];

    // Custom Label for line ends
    const CustomLabel = (props: any) => {
        const { x, y, stroke, value, index } = props;
        // Only render on the very last point
        if (index === data.length - 1) {
            return (
                <text x={x + 10} y={y} dy={4} fill={stroke} fontSize={12} textAnchor="start" fontWeight="bold">
                    {props.name} {formatCurrency(value, currencySymbol, { maximumFractionDigits: 0 })}
                </text>
            );
        }
        return null;
    };

    // Formatter for XAxis to show dd/mm/yy (2 digit year)
    // Input is dd/mm/yyyy
    const xAxisFormatter = (dateStr: string) => {
        if (!dateStr) return '';
        const parts = dateStr.split('/');
        if (parts.length === 3) {
            return `${parts[0]}/${parts[1]}/${parts[2].slice(2)}`;
        }
        return dateStr;
    };

    return (
        <div className="glass-panel p-6 rounded-2xl min-h-[500px] flex flex-col bg-slate-950/50">
            <div className="flex justify-between items-center mb-10 pl-2">
                <h3 className="text-2xl font-normal text-white tracking-wide">The Mortgage Illusion</h3>
            </div>

            <div className="w-full h-[400px] pr-32">
                {/* Added padding right for labels */}
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={data}
                        margin={{ top: 10, right: 30, left: 20, bottom: 40 }}
                    >
                        {/* Minimal Axis styles */}
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />

                        <XAxis
                            dataKey="date"
                            stroke="#ffffff"
                            tick={{ fontSize: 12, fill: '#ffffff' }}
                            tickLine={false}
                            axisLine={{ stroke: '#ffffff', strokeWidth: 1 }}
                            minTickGap={30} // Reduced gap
                            interval="preserveStartEnd"
                            tickFormatter={xAxisFormatter}
                        />

                        <YAxis
                            stroke="#ffffff"
                            tick={{ fontSize: 12, fill: '#ffffff' }}
                            tickFormatter={(value) => `${currencySymbol}${(value / 1000).toFixed(0)}k`}
                            tickLine={false}
                            axisLine={{ stroke: '#ffffff', strokeWidth: 1 }}
                            domain={[0, values.loanAmount - values.downPayment]} // Upper limit to Principal
                        />

                        <Tooltip
                            contentStyle={{ backgroundColor: '#000000', borderColor: '#333', color: '#fff' }}
                            itemStyle={{ color: '#fff' }}
                            formatter={(value: any) => formatCurrency(value, currencySymbol, { maximumFractionDigits: 0 })}
                            labelStyle={{ color: '#aaa', marginBottom: '0.5rem' }}
                        />

                        {/* 
                        <Line 
                            type="linear" 
                            dataKey="HomeValue" 
                            name="Home Value"
                            stroke="#fbbf24" // Amber/Gold
                            strokeWidth={3} 
                            dot={false}
                            activeDot={{ r: 6, fill: '#fbbf24', stroke: '#000' }}
                            label={<CustomLabel name="Home Value" />}
                            isAnimationActive={true}
                        /> 
                        */}

                        <Line
                            type="linear"
                            dataKey="LoanBalance"
                            name="Loan Balance"
                            stroke="#22d3ee" // Cyan
                            strokeWidth={3}
                            dot={false}
                            activeDot={{ r: 6, fill: '#22d3ee', stroke: '#000' }}
                            label={<CustomLabel name="Loan Balance" />}
                            isAnimationActive={true}
                        />

                        <Line
                            type="linear"
                            dataKey="TotalPaid"
                            name="Total Paid"
                            stroke="#cbd5e1" // Slate-300 / Grey
                            strokeWidth={3}
                            dot={false}
                            activeDot={{ r: 6, fill: '#cbd5e1', stroke: '#000' }}
                            label={<CustomLabel name="Total Paid" />}
                            isAnimationActive={true}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>

            {/* Big Date Display at bottom - can be static end date or dynamic */}
            <div className="text-center mt-4">
                <p className="text-5xl font-light text-white tracking-widest opacity-90">
                    {lastPoint?.date || "—"}
                </p>
            </div>
        </div>
    );
};

