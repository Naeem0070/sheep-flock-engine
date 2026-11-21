'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  X, 
  PlusCircle, 
  Scale, 
  Stethoscope, 
  ArrowRightLeft, 
  Baby, 
  Wheat, 
  ShieldAlert, 
  CheckCircle2, 
  Scan, 
  Search,
  ExternalLink
} from 'lucide-react';

interface QuickActionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ActionType = 'menu' | 'weighing' | 'treatment' | 'transfer' | 'lambing';

export function QuickActionModal({ isOpen, onClose }: QuickActionModalProps) {
  const [activeAction, setActiveAction] = useState<ActionType>('menu');
  const [tagNumber, setTagNumber] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Form states
  const [weight, setWeight] = useState('');
  const [medication, setMedication] = useState('أوكسي تتراسيكلين 20% LA');
  const [withdrawalDays, setWithdrawalDays] = useState(28);
  const [targetPen, setTargetPen] = useState('PEN-B1-02');
  const [lambCount, setLambCount] = useState(1);

  if (!isOpen) return null;

  const handleSubmit = (actionName: string) => {
    setSuccessMessage(`تم تنفيذ ${actionName} بنجاح وتوثيقه في السجل الميداني.`);
    setTimeout(() => {
      setSuccessMessage(null);
      setActiveAction('menu');
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200" dir="rtl">
      <div 
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-l from-farm-800 to-slate-900 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-farm-500/20 border border-farm-400/30 flex items-center justify-center text-farm-300">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">إجراء ميداني سريع (Quick Action)</h2>
              <p className="text-xs text-slate-300">تنفيذ وتوثيق العمليات اليومية في الحظائر بضغطة زر</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {successMessage ? (
            <div className="p-8 text-center space-y-3">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">{successMessage}</h3>
              <p className="text-xs text-gray-500">تم التشفير والتسجيل في سجل التدقيق الميداني SHA-256</p>
            </div>
          ) : activeAction === 'menu' ? (
            <div className="space-y-4">
              <p className="text-xs font-semibold text-gray-500">اختر نوع العملية الميدانية المراد توثيقها:</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* 1. Weighing */}
                <button
                  onClick={() => setActiveAction('weighing')}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-farm-500 hover:bg-farm-50/50 flex items-start gap-3.5 text-right transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Scale className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 group-hover:text-farm-800">تسجيل توزين فوري</h4>
                    <p className="text-xs text-gray-500 mt-0.5">تحديث الوزن وحساب معدل النمو ADG آلياً</p>
                  </div>
                </button>

                {/* 2. Treatment */}
                <button
                  onClick={() => setActiveAction('treatment')}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-amber-500 hover:bg-amber-50/50 flex items-start gap-3.5 text-right transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 group-hover:text-amber-800">جرعة علاج / تطعيم</h4>
                    <p className="text-xs text-gray-500 mt-0.5">تفعيل حارس التحريم الدوائي وقفل البيع</p>
                  </div>
                </button>

                {/* 3. Transfer */}
                <button
                  onClick={() => setActiveAction('transfer')}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 flex items-start gap-3.5 text-right transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <ArrowRightLeft className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 group-hover:text-blue-800">نقل رأس بين الحظائر</h4>
                    <p className="text-xs text-gray-500 mt-0.5">تحديث نسب الإشغال والكثافة م²/رأس</p>
                  </div>
                </button>

                {/* 4. Lambing */}
                <button
                  onClick={() => setActiveAction('lambing')}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 flex items-start gap-3.5 text-right transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Baby className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 group-hover:text-emerald-800">تسجيل ولادة جديدة</h4>
                    <p className="text-xs text-gray-500 mt-0.5">توثيق المواليد وجودة اللبأ وبنك اللبأ</p>
                  </div>
                </button>
              </div>

              {/* Direct Page Shortcuts */}
              <div className="pt-4 border-t border-slate-100">
                <div className="text-xs font-semibold text-gray-400 mb-2">أو الانتقال إلى شاشات العمليات المتخصصة:</div>
                <div className="flex flex-wrap gap-2">
                  <Link 
                    href="/flock" 
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <span>سجل القطيع</span>
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                  </Link>
                  <Link 
                    href="/veterinary/withdrawal-guard" 
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 text-xs bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <span>حارس التحريم الدوائي</span>
                    <ExternalLink className="w-3 h-3 text-red-400" />
                  </Link>
                  <Link 
                    href="/breeding/ram-bse" 
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 text-xs bg-purple-50 hover:bg-purple-100 text-purple-700 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <span>فحص الفحول Ram BSE</span>
                    <ExternalLink className="w-3 h-3 text-purple-400" />
                  </Link>
                  <Link 
                    href="/sales" 
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <span>المبيعات وحجز الأضاحي</span>
                    <ExternalLink className="w-3 h-3 text-emerald-400" />
                  </Link>
                </div>
              </div>
            </div>
          ) : activeAction === 'weighing' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-purple-600" />
                  تسجيل جلسة توزين ميدانية سريعة
                </h3>
                <button onClick={() => setActiveAction('menu')} className="text-xs text-farm-700 hover:underline">
                  رجوع للقائمة
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  رقم الشريحة RFID أو رقم القرط البصري:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={tagNumber}
                    onChange={(e) => setTagNumber(e.target.value)}
                    placeholder="مثال: SA-2025-01009"
                    className="w-full px-3 py-2 border rounded-xl text-xs font-mono focus:ring-2 focus:ring-purple-500"
                  />
                  <Scan className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  الوزن الحي الحالي (كجم):
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="مثال: 46.5"
                  className="w-full px-3 py-2 border rounded-xl text-sm font-bold text-purple-900 focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <button
                onClick={() => handleSubmit('عملية التوزين وحساب النمو')}
                disabled={!weight}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Scale className="w-4 h-4" />
                حفظ التوزين وتحديث جواز الرأس
              </button>
            </div>
          ) : activeAction === 'treatment' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-amber-600" />
                  تسجيل علاج وتفعيل قفل التحريم الدوائي
                </h3>
                <button onClick={() => setActiveAction('menu')} className="text-xs text-farm-700 hover:underline">
                  رجوع للقائمة
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  رقم الشريحة أو القرط:
                </label>
                <input
                  type="text"
                  value={tagNumber}
                  onChange={(e) => setTagNumber(e.target.value)}
                  placeholder="مثال: SA-2025-00450"
                  className="w-full px-3 py-2 border rounded-xl text-xs font-mono focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  العقار الطبي المعطى:
                </label>
                <select
                  value={medication}
                  onChange={(e) => {
                    setMedication(e.target.value);
                    if (e.target.value.includes('أوكسي')) setWithdrawalDays(28);
                    else if (e.target.value.includes('إيفرمكتين')) setWithdrawalDays(35);
                    else setWithdrawalDays(14);
                  }}
                  className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-amber-500"
                >
                  <option value="أوكسي تتراسيكلين 20% LA">أوكسي تتراسيكلين 20% LA (تحريم لحم: 28 يوماً)</option>
                  <option value="إيفرمكتين 1% حقن">إيفرمكتين 1% حقن (تحريم لحم: 35 يوماً)</option>
                  <option value="بنسلين / ستريبتومايسين">بنسلين / ستريبتومايسين (تحريم لحم: 14 يوماً)</option>
                </select>
              </div>

              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-900">
                <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
                <span>
                  تنبيه: سيتم قفل بيع وذبح هذا الرأس آلياً لغاية <strong>{withdrawalDays} يوماً</strong> من تاريخ اليوم.
                </span>
              </div>

              <button
                onClick={() => handleSubmit('إعطاء العلاج وتفعيل قفل التحريم')}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
              >
                <ShieldAlert className="w-4 h-4" />
                تثبيت الجرعة وإقفال البيع
              </button>
            </div>
          ) : activeAction === 'transfer' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4 text-blue-600" />
                  تسجيل حركة نقل داخلي بين البنّات
                </h3>
                <button onClick={() => setActiveAction('menu')} className="text-xs text-farm-700 hover:underline">
                  رجوع للقائمة
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  رقم الشريحة أو المجموعة المنقولة:
                </label>
                <input
                  type="text"
                  value={tagNumber}
                  onChange={(e) => setTagNumber(e.target.value)}
                  placeholder="مثال: SA-2025-01009 أو دفعة #4"
                  className="w-full px-3 py-2 border rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  البنّة المستهدفة (الوجهة):
                </label>
                <select
                  value={targetPen}
                  onChange={(e) => setTargetPen(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
                >
                  <option value="PEN-B1-01">عنبر التسمين A1 - بنّة 1 (إشغال 78%)</option>
                  <option value="PEN-B1-02">عنبر التسمين A1 - بنّة 2 (إشغال 65%)</option>
                  <option value="PEN-B2-01">عنبر الولادات B2 - بنّة التدفئة (إشغال 40%)</option>
                  <option value="PEN-B3-01">عنبر العزل والبيطرة C1 - بنّة الحجر (إشغال 20%)</option>
                </select>
              </div>

              <button
                onClick={() => handleSubmit('حركة النقل وتحديث إشغال الحظائر')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
              >
                <ArrowRightLeft className="w-4 h-4" />
                تنفيذ النقل وتحديث الخريطة
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
                  <Baby className="w-4 h-4 text-emerald-600" />
                  تسجيل ولادة جديدة وترقيم المواليد
                </h3>
                <button onClick={() => setActiveAction('menu')} className="text-xs text-farm-700 hover:underline">
                  رجوع للقائمة
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  رقم قرط / شريحة الأم (النعجة):
                </label>
                <input
                  type="text"
                  value={tagNumber}
                  onChange={(e) => setTagNumber(e.target.value)}
                  placeholder="مثال: EW-2024-00128"
                  className="w-full px-3 py-2 border rounded-xl text-xs font-mono focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    عدد المواليد:
                  </label>
                  <select
                    value={lambCount}
                    onChange={(e) => setLambCount(Number(e.target.value))}
                    className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value={1}>مفرد (1 رأس)</option>
                    <option value={2}>توأم ثنائي (2 رأس)</option>
                    <option value={3}>توأم ثلاثي (3 رؤوس)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    جودة اللبأ بريكس (%):
                  </label>
                  <input
                    type="number"
                    defaultValue={24}
                    className="w-full px-3 py-2 border rounded-xl text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <button
                onClick={() => handleSubmit('تسجيل الولادة وتوليد بطاقة المواليد')}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Baby className="w-4 h-4" />
                حفظ بيانات الولادة وترقيم الحملان
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
