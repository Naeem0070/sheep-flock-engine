'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface PinPadProps {
  onSuccess: (pin: string) => void;
  expectedPin?: string;
  userName?: string;
}

export function PinPad({
  onSuccess,
  expectedPin = '1234',
  userName = 'أحمد الراعي (مشرف العنابر)',
}: PinPadProps) {
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleDigit = (digit: string) => {
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      setError(null);

      if (nextPin.length === 4) {
        if (nextPin === expectedPin) {
          onSuccess(nextPin);
        } else {
          setError('رمز الـ PIN غير صحيح! حاول مجدداً.');
          setTimeout(() => setPin(''), 600);
        }
      }
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setError(null);
  };

  const handleClear = () => {
    setPin('');
    setError(null);
  };

  return (
    <div className="w-full max-w-xs mx-auto bg-white p-6 rounded-2xl border border-slate-200 shadow-lg text-center space-y-4">
      <div className="space-y-1">
        <div className="text-xs text-slate-500 font-medium">تسجيل دخول ميداني سريع</div>
        <h3 className="text-sm font-bold text-slate-900">{userName}</h3>
        <Badge variant="outline" className="text-[10px] mt-1">
          عنبر التناسل A1 (Offline Mode)
        </Badge>
      </div>

      {/* PIN dots */}
      <div className="flex justify-center gap-3 py-3">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className={`w-4 h-4 rounded-full border-2 transition-all ${
              pin.length > idx
                ? 'bg-emerald-600 border-emerald-600 scale-110'
                : 'border-slate-300 bg-slate-50'
            }`}
          />
        ))}
      </div>

      {error && <div className="text-xs text-rose-600 font-bold">{error}</div>}

      {/* Numeric Keypad */}
      <div className="grid grid-cols-3 gap-2 pt-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => handleDigit(digit)}
            className="h-12 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-lg font-bold font-mono text-slate-800 transition-all active:scale-95 shadow-sm"
          >
            {digit}
          </button>
        ))}

        <button
          type="button"
          onClick={handleClear}
          className="h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 transition-all active:scale-95"
        >
          مسح
        </button>

        <button
          type="button"
          onClick={() => handleDigit('0')}
          className="h-12 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-lg font-bold font-mono text-slate-800 transition-all active:scale-95 shadow-sm"
        >
          0
        </button>

        <button
          type="button"
          onClick={handleDelete}
          className="h-12 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-600 transition-all active:scale-95"
        >
          ⌫
        </button>
      </div>

      <div className="text-[10px] text-slate-400">
        الرمز الافتراضي للتجربة: <strong className="font-mono text-slate-600">1234</strong>
      </div>
    </div>
  );
}
