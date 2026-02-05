import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, symbol: string = '', options?: Intl.NumberFormatOptions): string {
    const locale = symbol === '₹' ? 'en-IN' : 'en-US';
    return symbol + amount.toLocaleString(locale, options);
}

export function formatNumber(amount: number, symbol: string = ''): string {
    const locale = symbol === '₹' ? 'en-IN' : 'en-US';
    return amount.toLocaleString(locale);
}
