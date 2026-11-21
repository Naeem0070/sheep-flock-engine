'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { mockBarns, mockAnimals } from '@/lib/mock-data';
import { BarnWithPens, Pen } from '@/types/farm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TransferModal } from '@/components/barns/transfer-modal';
import { AnimalMovement, MovementReason } from '@/types/movements';
import { Grid3X3, ArrowRightLeft, Layers } from 'lucide-react';

export default function BarnsMapPage() {
  const [barns, setBarns] = useState<BarnWithPens[]>(mockBarns);
  const [animals, setAnimals] = useState(mockAnimals);
  const [selectedFilter, setSelectedFilter] = useState<string>('ALL');
  const [selectedPen, setSelectedPen] = useState<Pen | null>(null);
  const [isTransferOpen, setIsTransferOpen] = useState(false);

  // Clean state - 0 fake demo movements
  const [recentMovements, setRecentMovements] = useState<AnimalMovement[]>([]);

  const handleTransferSuccess = (transferData: {
    animalId: string;
    fromPenId?: string;
    toPenId: string;
    reason: MovementReason;
    notes?: string;
  }) => {
    // 1. Update occupancy in state
    setBarns((prevBarns) =>
      prevBarns.map((barn) => {
        const updatedPens = barn.pens.map((pen) => {
          if (pen.id === transferData.fromPenId) {
            return { ...pen, current_occupancy: Math.max(0, pen.current_occupancy - 1) };
          }
          if (pen.id === transferData.toPenId) {
            return { ...pen, current_occupancy: pen.current_occupancy + 1 };
          }
          return pen;
        });

        const newTotalOccupancy = updatedPens.reduce((acc, p) => acc + p.current_occupancy, 0);
        return {
          ...barn,
          pens: updatedPens,
          total_occupancy: newTotalOccupancy,
          occupancy_rate: Number(((newTotalOccupancy / barn.max_capacity_heads) * 100).toFixed(1)),
        };
      })
    );

    // 2. Update animal's current pen
    const targetPen = barns.flatMap((b) => b.pens).find((p) => p.id === transferData.toPenId);
    setAnimals((prev) =>
      prev.map((a) =>
        a.id === transferData.animalId
          ? { ...a, current_pen_id: transferData.toPenId, pen_name: targetPen?.pen_code }
          : a
      )
    );

    // 3. Add to movement log
    const movedAnimal = animals.find((a) => a.id === transferData.animalId);
    const fromPen = barns.flatMap((b) => b.pens).find((p) => p.id === transferData.fromPenId);

    const newMov: AnimalMovement = {
      id: `mov-${Date.now()}`,
      farm_id: '11111111-1111-1111-1111-111111111111',
      animal_id: transferData.animalId,
      animal_tag: movedAnimal?.tag_id || 'UNKNOWN',
      from_pen_code: fromPen?.pen_code || 'غير مسكن',
      to_pen_id: transferData.toPenId,
      to_pen_code: targetPen?.pen_code || 'PEN',
      reason: transferData.reason,
      moved_by_name: 'مشرف العمليات',
      movement_date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      notes: transferData.notes,
    };

    setRecentMovements((prev) => [newMov, ...prev]);
  };

  // Helper function to determine pen color based on occupancy percentage
  const getPenStatus = (occupancy: number, capacity: number) => {
    const rate = capacity > 0 ? (occupancy / capacity) * 100 : 0;
    if (rate >= 100) {
      return {
        rate,
        badge: 'ممتلئ بالكامل (100%+)',
        badgeVariant: 'destructive' as const,
        borderClass: 'border-rose-400 bg-rose-50/70',
        barColor: 'bg-rose-500',
      };
    }
    if (rate >= 85) {
      return {
        rate,
        badge: 'كثافة مرتفعة',
        badgeVariant: 'warning' as const,
        borderClass: 'border-amber-400 bg-amber-50/70',
        barColor: 'bg-amber-500',
      };
    }
    if (rate >= 60) {
      return {
        rate,
        badge: 'إشغال متوازن',
        badgeVariant: 'secondary' as const,
        borderClass: 'border-sky-300 bg-sky-50/60',
        barColor: 'bg-sky-500',
      };
    }
    return {
      rate,
      badge: 'إشغال منخفض (مساحة متاحة)',
      badgeVariant: 'success' as const,
      borderClass: 'border-emerald-300 bg-emerald-50/60',
      barColor: 'bg-emerald-500',
    };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            خريطة الحظائر التفاعلية وإدارة النقل الداخلي (Pen Map)
          </h1>
          <p className="text-sm text-slate-500">
            مراقبة نسب الإشغال والكثافة لكل متر مربع، وتسكين ونقل الرؤوس بين العنابر بلحظات
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/barns">
            <Button variant="outline" size="sm" className="text-xs">
              قائمة العنابر
            </Button>
          </Link>
          <Button
            onClick={() => setIsTransferOpen(true)}
            size="sm"
            className="text-xs bg-emerald-600 hover:bg-emerald-700 font-bold"
          >
            + تسجيل حركة نقل رأس ⇄
          </Button>
        </div>
      </div>

      {barns.length === 0 ? (
        <Card className="border-slate-200 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <Grid3X3 className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-slate-800">خريطة الحظائر فارغة حالياً</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            تم مسح البيانات التجريبية. لا توجد عنابر مسجلة لعرض خريطتها ونسب إشغالها. أضف عنابر مزرعتك لبدء تسكين المواشي ونقلها.
          </p>
          <Link href="/barns" className="inline-block">
            <Button className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold">
              <span>الانتقال لإضافة العنابر</span>
            </Button>
          </Link>
        </Card>
      ) : (
        <>
          {/* Filter Tabs & Color Legend */}
          <Card>
            <CardContent className="p-4 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="text-slate-500">تصفية حسب الاستخدام:</span>
                {['ALL', 'BREEDING', 'MATERNITY', 'FATTENING', 'QUARANTINE'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedFilter(type)}
                    className={`px-3 py-1.5 rounded-lg border transition-all ${
                      selectedFilter === type
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {type === 'ALL'
                      ? 'جميع الحظائر'
                      : type === 'BREEDING'
                      ? 'عنابر التناسل'
                      : type === 'MATERNITY'
                      ? 'الولادات والأمهات'
                      : type === 'FATTENING'
                      ? 'التسمين والنمو'
                      : 'الحجر والعزل'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-emerald-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  متاح (&lt; 60%)
                </span>
                <span className="flex items-center gap-1 text-sky-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500"></span>
                  متوازن (60-85%)
                </span>
                <span className="flex items-center gap-1 text-amber-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  مرتفع (85-100%)
                </span>
                <span className="flex items-center gap-1 text-rose-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                  تجاوز السعة (100%+)
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Visual Barns Topology Map */}
          <div className="space-y-6">
            {barns
              .filter(
                (barn) =>
                  selectedFilter === 'ALL' ||
                  barn.barn_type === selectedFilter ||
                  (selectedFilter === 'MATERNITY' && barn.barn_code.includes('M'))
              )
              .map((barn) => (
                <div
                  key={barn.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
                >
                  {/* Barn Header bar */}
                  <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap justify-between items-center gap-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs bg-slate-200 px-2.5 py-1 rounded-md font-bold text-slate-800">
                        {barn.barn_code}
                      </span>
                      <div>
                        <h2 className="text-base font-extrabold text-slate-900">{barn.name}</h2>
                        <span className="text-xs text-slate-500">
                          المساحة: {barn.area_sqm} م² | التهوئة: مراوح{' '}
                          {barn.has_cooling_fans ? 'مفعلة ✓' : '—'} | الضباب{' '}
                          {barn.has_foggers ? 'مفعل ✓' : '—'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-left font-mono">
                        <span className="text-sm font-extrabold text-slate-900">
                          {barn.total_occupancy} / {barn.max_capacity_heads}
                        </span>
                        <span className="text-xs text-slate-400 block">رأس ({barn.occupancy_rate}%)</span>
                      </div>
                      <Button
                        onClick={() => setIsTransferOpen(true)}
                        variant="outline"
                        size="sm"
                        className="text-xs h-8"
                      >
                        نقل إلى هذا العنبر
                      </Button>
                    </div>
                  </div>

                  {/* Barn Pens Grid */}
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {barn.pens.map((pen) => {
                      const status = getPenStatus(pen.current_occupancy, pen.capacity_heads);
                      const density = (pen.area_sqm / Math.max(1, pen.current_occupancy)).toFixed(1);

                      return (
                        <div
                          key={pen.id}
                          onClick={() => setSelectedPen(pen)}
                          className={`cursor-pointer rounded-xl border-2 p-4 transition-all hover:shadow-md ${status.borderClass}`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <span className="font-mono font-bold text-sm text-slate-900 block">
                                {pen.pen_code}
                              </span>
                              <span className="text-[11px] text-slate-500">{pen.target_category}</span>
                            </div>
                            <Badge variant={status.badgeVariant} className="text-[10px]">
                              {status.badge}
                            </Badge>
                          </div>

                          {/* Progress bar */}
                          <div className="space-y-1 mb-3">
                            <div className="flex justify-between text-xs font-mono">
                              <span className="text-slate-600">الإشغال:</span>
                              <span className="font-bold text-slate-900">
                                {pen.current_occupancy} / {pen.capacity_heads} رأس (
                                {status.rate.toFixed(0)}%)
                              </span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                              <div
                                className={`h-2 rounded-full transition-all ${status.barColor}`}
                                style={{ width: `${Math.min(100, status.rate)}%` }}
                              ></div>
                            </div>
                          </div>

                          <div className="flex justify-between items-center text-[11px] text-slate-600 pt-2 border-t border-black/5">
                            <span>المساحة: {pen.area_sqm} م²</span>
                            <span className="font-medium text-slate-800">
                              الكثافة: {density} م²/رأس
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        </>
      )}

      {/* Movement Audit Log Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base font-bold text-slate-800">
            سجل حركات النقل الداخلي الأخيرة (Movement Audit Trail)
          </CardTitle>
          <span className="text-xs text-slate-500">
            تحديث آلي لنسب الإشغال عبر Triggers
          </span>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                <tr>
                  <th className="p-3">رقم القرط</th>
                  <th className="p-3">من الحظيرة</th>
                  <th className="p-3">إلى الحظيرة</th>
                  <th className="p-3">سبب النقل</th>
                  <th className="p-3">المشرف المنفذ</th>
                  <th className="p-3">التاريخ والوقت</th>
                  <th className="p-3">ملاحظات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentMovements.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-400">
                      لا توجد حركات نقل مسجلة حالياً
                    </td>
                  </tr>
                ) : (
                  recentMovements.map((mov) => (
                    <tr key={mov.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-900">
                        <Link
                          href={`/flock/${mov.animal_id}`}
                          className="text-emerald-700 hover:underline"
                        >
                          🏷️ {mov.animal_tag}
                        </Link>
                      </td>
                      <td className="p-3 font-mono text-slate-600">
                        {mov.from_pen_code || '—'}
                      </td>
                      <td className="p-3 font-mono font-bold text-emerald-800">
                        ➔ {mov.to_pen_code}
                      </td>
                      <td className="p-3">
                        <Badge variant="outline" className="text-[10px]">
                          {mov.reason}
                        </Badge>
                      </td>
                      <td className="p-3 text-slate-700">{mov.moved_by_name}</td>
                      <td className="p-3 font-mono text-slate-500">{mov.movement_date}</td>
                      <td className="p-3 text-slate-500">{mov.notes || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Transfer Modal */}
      <TransferModal
        isOpen={isTransferOpen}
        onClose={() => setIsTransferOpen(false)}
        allBarns={barns}
        allAnimals={animals}
        onSuccess={handleTransferSuccess}
      />
    </div>
  );
}
