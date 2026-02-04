import React, { useState, useEffect, useRef } from 'react';

interface SliderProps {
    value: number;
    min: number;
    max: number;
    step?: number;
    onChange: (val: number) => void;
    label?: string;
    suffix?: string;
    prefix?: string;
    className?: string;
    logarithmic?: boolean;
}

export const Slider: React.FC<SliderProps> = ({
    value, min, max, step = 1, onChange, label, suffix = "", prefix = "", className = "", logarithmic = false
}) => {
    const [inputValue, setInputValue] = useState(value.toString());
    const [isEditing, setIsEditing] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    // Sync internal input state when prop value changes (and not editing)
    useEffect(() => {
        if (!isEditing) {
            setInputValue(value.toString());
        }
    }, [value, isEditing]);

    // Logarithmic helpers
    const minLog = Math.log(min || 1); // Avoid log(0)
    const maxLog = Math.log(max || 1);
    const scale = maxLog - minLog;

    const toLog = (val: number) => {
        if (val <= 0) return 0;
        return (Math.log(val) - minLog) / scale * 100;
    };

    const fromLog = (percent: number) => {
        if (percent <= 0) return min;
        if (percent >= 100) return max;
        return Math.exp(minLog + (scale * (percent / 100)));
    };

    const currentPercent = logarithmic
        ? toLog(Math.max(min, value))
        : Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);
        const numVal = parseFloat(e.target.value);
        if (!isNaN(numVal)) {
            if (numVal >= min && numVal <= max) {
                onChange(numVal);
            }
        }
    };

    const commitValue = () => {
        setIsEditing(false);
        let numVal = parseFloat(inputValue);
        if (isNaN(numVal)) {
            numVal = min;
        }
        // Clamp
        if (numVal < min) numVal = min;
        if (numVal > max) numVal = max;

        setInputValue(numVal.toString());
        onChange(numVal);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            inputRef.current?.blur();
        }
    };

    const handleSliderChange = (newVal: number) => {
        let finalVal = newVal;
        if (logarithmic) {
            // Input range 0-1000 mapped to log
            finalVal = fromLog(newVal / 10);
        }

        // Snap to step (only if step > 0)
        if (step > 0) {
            finalVal = Math.round(finalVal / step) * step;
        }

        // Clamp
        finalVal = Math.min(max, Math.max(min, finalVal));
        onChange(finalVal);
    }

    return (
        <div className={`w-full group ${className}`}>
            <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium text-muted-foreground">{label}</label>

                <div className="flex items-center bg-white/5 hover:bg-white/10 rounded-md px-2 py-1 focus-within:ring-2 focus-within:ring-primary/50 transition-all border border-white/5 focus-within:border-primary/50">
                    {prefix && <span className="text-foreground font-mono font-bold mr-1 select-none">{prefix}</span>}
                    <input
                        ref={inputRef}
                        type="text"
                        inputMode="decimal"
                        value={isEditing ? inputValue : value.toLocaleString('en-US', { useGrouping: true })}
                        onChange={(e) => {
                            setInputValue(e.target.value);
                            // remove commas for parsing
                            const raw = e.target.value.replace(/,/g, '');
                            const val = parseFloat(raw);
                            if (!isNaN(val)) onChange(Math.min(max, Math.max(min, val)));
                        }}
                        onFocus={() => {
                            setIsEditing(true);
                            // Show raw number when editing
                            setInputValue(value.toString());
                        }}
                        onBlur={commitValue}
                        onKeyDown={handleKeyDown}
                        className="bg-transparent border-none outline-none text-right font-mono font-bold text-foreground w-32 p-0"
                    />
                    {suffix && <span className="text-foreground font-mono font-bold ml-1 select-none">{suffix}</span>}
                </div>
            </div>

            <div className="relative w-full h-6 flex items-center">
                {/* Track Background */}
                <div className="absolute w-full h-2 bg-muted rounded-full overflow-hidden">
                    {/* Active Track - Removed transition duration for instant response */}
                    <div
                        className="h-full bg-gradient-to-r from-primary to-accent"
                        style={{ width: `${currentPercent}%` }}
                    />
                </div>

                {/* Standard Input Range (Invisible but clickable) */}
                <input
                    type="range"
                    min={logarithmic ? 0 : min}
                    max={logarithmic ? 1000 : max}
                    step={logarithmic ? 1 : step}
                    value={logarithmic ? currentPercent * 10 : value}
                    onChange={(e) => handleSliderChange(Number(e.target.value))}
                    className="absolute w-full h-full opacity-0 cursor-pointer z-10"
                />

                {/* Custom Thumb handle for visual only - Removed transition */}
                <div
                    className="absolute h-5 w-5 bg-white rounded-full shadow-lg border-2 border-primary pointer-events-none group-hover:scale-110 transition-transform"
                    style={{ left: `calc(${currentPercent}% - 10px)` }}
                />
            </div>
        </div>
    );
};
