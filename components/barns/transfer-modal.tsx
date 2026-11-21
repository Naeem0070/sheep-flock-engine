'use client';

import React, { useState } from 'react';
import { Animal } from '@/types/livestock';
import { BarnWithPens, Pen } from '@/types/farm';
import { MovementReason } from '@/types/movements';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  allBarns: BarnWithPens[];
  allAnimals: Animal[];
  selectedAnimal?: Animal;
  onSuccess: (transferData: {
    animalId: string;
    fromPenId?: string;
    toPenId: string;
    reason: MovementReason;
    notes?: string;
  }) => void;
}

export function TransferModal({
  isOpen,
  onClose,
  allBarns,
  allAnimals,
  selectedAnimal,
  onSuccess,
}: TransferModalProps) {
  const [animalId, setAnimalId] = useState<string>(selectedAnimal?.id || allAnimals[0]?.id || '');
  const [toPenId, setToPenId] = useState<string>('');
  const [reason, setReason] = useState<MovementReason>('ROUTINE_TRANSFER');
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const currentAnimal = allAnimals.find((a) => a.id === animalId) || selectedAnimal;

  // Flatten all pens across all barns
  const allPens: Array<{ pen: Pen; barnName: string }> = [];
  allBarns.forEach((b) => {
    b.pens.forEach((p) => {
      allPens.push({ pen: p, barnName: b.name });
    });
  });

  const targetPenEntry = allPens.find((p) => p.pen.id === toPenId);
  const targetPen = targetPenEntry?.pen;

  // Check if destination is near capacity or over capacity
  const isNearCapacity = targetPen ? targetPen.current_occupancy >= targetPen.capacity_heads : false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toPenId) return;

    setIsSubmitting(true);
    setTimeout(() => {
      onSuccess({
        animalId,
        fromPenId: currentAnimal?.current_pen_id,
        toPenId,
        reason,
        notes,
      });
      setIsSubmitting(false);
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200 text-right animate-in fade-in-50 zoom-in-95">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h3 className="text-lg font-bold text-slate-900">
            حركة نقل داخلي وتسكين حظيرة
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 font-mono text-xl"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Select animal */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              الرأس المراد نقله:
            </label>
            <select
              value={animalId}
              onChange={(e) => setAnimalId(e.target.value)}
              className="w-full p-2.5 border rounded-lg bg-slate-50 text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500"
            >
              {allAnimals.map((a) => (
                <option key={a.id} value={a.id}>
                  🏷️ {a.tag_id} - {a.name || 'بدون اسم'} ({a.pen_name || 'بدون حظيرة'})
                </option>
              ))}
            </select>
          </div>

          {currentAnimal && (
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex justify-between items-center text-slate-700">
              <div>
                <span>الموقع الحالي: </span>
                <strong className="text-slate-900 font-bold">
                  {currentAnimal.pen_name || 'غير مسكن في حظيرة محددة'}
                </strong>
              </div>
              <Badge variant="outline" className="text-[10px]">
                {currentAnimal.sex === 'MALE' ? 'فحل' : 'نعجة'}
              </Badge>
            </div>
          )}

          {/* Destination Pen */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              الحظيرة / البنّ المستهدف (Destination Pen):
            </label>
            <select
              value={toPenId}
              onChange={(e) => setToPenId(e.target.value)}
              required
              className="w-full p-2.5 border rounded-lg bg-white text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">-- اختر الحظيرة المستهدفة --</option>
              {allPens.map(({ pen, barnName }) => (
                <option key={pen.id} value={pen.id}>
                  {pen.pen_code} - {barnName} (الإشغال: {pen.current_occupancy}/{pen.capacity_heads})
                </option>
              ))}
            </select>
          </div>

          {/* Capacity warning */}
          {targetPen && (
            <div
              className={`p-3 rounded-lg border text-xs ${
                isNearCapacity
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold">سعة الحظيرة المستهدفة:</span>
                <span className="font-mono font-bold">
                  {targetPen.current_occupancy + 1} / {targetPen.capacity_heads} رأس
                </span>
              </div>
              {isNearCapacity ? (
                <p className="text-[11px] text-amber-800">
                  ⚠️ تنبيه: الحظيرة وصلت أو ستتجاوز طاقتها الاستيعابية القصوى! يرجى مراعاة الكثافة
                  المثالية للمتر المربع لتفادي الإجهاد والتزاحم.
                </p>
              ) : (
                <p className="text-[11px] text-emerald-700">
                  ✓ تتوفر مساحة استيعابية ملائمة وفق معايير المساحة الميدانية.
                </p>
              )}
            </div>
          )}

          {/* Reason */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              سبب حركة النقل:
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as MovementReason)}
              className="w-full p-2.5 border rounded-lg bg-white text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ROUTINE_TRANSFER">نقل وتدوير دوري روتيني</option>
              <option value="WEANING">فطام ونقل لحظائر النامي</option>
              <option value="BREEDING_GROUP">فرز وتشكيل مجموعة تلقيح</option>
              <option value="FATTENING_SORT">فرز وتدريج وزن التسمين</option>
              <option value="QUARANTINE_ISOLATION">عزل واحتراز وقائي (حجر صحي)</option>
              <option value="SICK_TREATMENT">عزل للعلاج الطبي البيطري</option>
              <option value="MATERNITY_ENTRY">دخول عنبر الولادات المتوقعة</option>
              <option value="RETURN_TO_FLOCK">إعادة للقطيع العام بعد انقضاء العزل</option>
            </select>
          </div>

          {/* Notes */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              ملاحظات إضافية أو تعليمات للعامل:
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: نقل مع توفير عليقة غنية بالألياف وفحص القرط..."
              className="w-full p-2 border rounded-lg text-xs focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={onClose} size="sm">
              إلغاء
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || !toPenId}
              size="sm"
              className="bg-emerald-600 hover:bg-emerald-700 font-bold"
            >
              {isSubmitting ? 'جاري تسجيل الحركة...' : 'تأكيد ونقل الرأس آلياً'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
