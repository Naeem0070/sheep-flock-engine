'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { mockAnimals } from '@/lib/mock-data';
import { SaleOrder, AdahiReservation, ZATCAInvoice } from '@/types/commercial';
import { generateZatcaQrBase64 } from '@/lib/algorithms/zatca-encoder';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function SalesPage() {
  const [activeTab, setActiveTab] = useState<'POS' | 'ORDERS' | 'ADAHI'>('POS');
  const [selectedAnimalId, setSelectedAnimalId] = useState<string>(mockAnimals[0]?.id || '');
  const [customerName, setCustomerName] = useState<string>('فهد العتيبي (عميل أفراد)');
  const [customerPhone, setCustomerPhone] = useState<string>('0501234567');
  const [pricePerKg, setPricePerKg] = useState<number>(28.5);

  const [activeInvoice, setActiveInvoice] = useState<ZATCAInvoice | null>(null);

  const selectedAnimal = mockAnimals.find((a) => a.id === selectedAnimalId) || mockAnimals[0];
  const weightKg = selectedAnimal?.current_weight_kg || 45.0;
  const subtotal = Math.round(weightKg * pricePerKg);
  const vat = Math.round(subtotal * 0.15);
  const total = subtotal + vat;

  const [saleOrders, setSaleOrders] = useState<SaleOrder[]>([]);

  const [adahiReservations] = useState<AdahiReservation[]>([]);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedAnimal) {
      alert('الرجاء اختيار رأس للبيع أولاً بعد إضافة مواشي للقطيع.');
      return;
    }

    // Check if animal is under drug withdrawal
    if (selectedAnimal.health_status === 'WITHDRAWAL_RESTRICTED') {
      alert(`حظر بيع إلزامي: الرأس ${selectedAnimal.tag_id} خاضع لفترة تحريم دوائي حتى تاريخ ${selectedAnimal.passport_data?.withdrawal_end_date || '2026-12-05'}. يُمنع البيع والذبح قانونياً.`);
      return;
    }

    const orderNum = `SO-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const invoiceNum = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const qrBase64 = generateZatcaQrBase64({
      sellerName: 'مزرعة الريان النموذجية للأغنام',
      vatNumber: '300098765400003',
      timestamp: new Date().toISOString(),
      totalWithVat: total.toFixed(2),
      vatAmount: vat.toFixed(2),
      invoiceHash: '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
    });

    const newOrder: SaleOrder = {
      id: `so-${Date.now()}`,
      farm_id: selectedAnimal.farm_id,
      order_number: orderNum,
      customer_name: customerName,
      order_date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      order_type: 'LIVE_HEAD_SALE',
      status: 'COMPLETED',
      subtotal_sar: subtotal,
      vat_rate_pct: 15.0,
      vat_amount_sar: vat,
      total_amount_sar: total,
      payment_method: 'MADA',
      notes: `بيع الرأس ${selectedAnimal.tag_id} بوزن ${weightKg} كغ`,
    };

    const newInvoice: ZATCAInvoice = {
      id: `inv-${Date.now()}`,
      farm_id: selectedAnimal.farm_id,
      order_id: newOrder.id,
      invoice_number: invoiceNum,
      invoice_uuid: 'a1b2c3d4-e5f6-7a8b-9c0d-e1f2a3b4c5d6',
      issue_date: new Date().toISOString().substring(0, 10),
      issue_timestamp: new Date().toISOString(),
      invoice_type: 'SIMPLIFIED_B2C',
      subtotal_sar: subtotal,
      vat_sar: vat,
      total_with_vat_sar: total,
      zatca_qr_code_base64: qrBase64,
      zatca_invoice_hash: '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
      zatca_submission_status: 'CLEARED',
    };

    setSaleOrders([newOrder, ...saleOrders]);
    setActiveInvoice(newInvoice);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            نقطة بيع المواشي، حجز الأضاحي، والفوترة الإلكترونية ZATCA
          </h1>
          <p className="text-sm text-slate-500">
            ربط ميزان البيع الحي بقارئ RFID، فحص قفل التحريم الدوائي، وتوليد الفاتورة الضريبية المشفرة
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selectedAnimal && (
            <Link href={`/trace/${selectedAnimal.tag_id}`}>
              <Button variant="outline" size="sm" className="text-xs">
                🔍 استعراض جواز التتبع (Farm-to-Fork)
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-2 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('POS')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'POS'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          نقطة بيع الرؤوس الفردية (POS)
        </button>

        <button
          onClick={() => setActiveTab('ORDERS')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'ORDERS'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          أوامر البيع والفواتير السابقة
        </button>

        <button
          onClick={() => setActiveTab('ADAHI')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'ADAHI'
              ? 'border-emerald-600 text-emerald-700 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          حجوزات الأضاحي الموسمية
        </button>
      </div>

      {/* Tab 1: POS Screen */}
      {activeTab === 'POS' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* POS Checkout Form */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-bold text-slate-800">
                  إصدار فاتورة بيع رأس حي
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCheckout} className="space-y-4 text-xs text-right">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      الرأس المراد بيعه (مسح RFID أو اختيار القرط):
                    </label>
                    <select
                      value={selectedAnimalId}
                      onChange={(e) => setSelectedAnimalId(e.target.value)}
                      className="w-full p-2.5 border rounded-lg bg-white text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500"
                    >
                      {mockAnimals.length === 0 ? (
                        <option value="">لا توجد رؤوس جاهزة للبيع حالياً</option>
                      ) : (
                        mockAnimals.map((a) => (
                          <option key={a.id} value={a.id}>
                            🏷️ {a.tag_id} - {a.name || 'خروف'} ({a.breed?.name_ar || 'نعيمي'}) - الوزن: {a.current_weight_kg} كغ
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  {/* Animal Status / Withdrawal Alert */}
                  {selectedAnimal ? (
                    selectedAnimal.health_status === 'WITHDRAWAL_RESTRICTED' ? (
                      <div className="p-3 bg-rose-50 border-2 border-rose-500 rounded-lg text-rose-900 flex items-center justify-between">
                        <div>
                          <span className="font-extrabold text-sm block">🚫 تحذير أمان حيوي: الرأس مقفل للتحريم الدوائي</span>
                          <span className="text-[11px] text-rose-700">
                            ينتهي التحريم بتاريخ {selectedAnimal.passport_data?.withdrawal_end_date || '2026-12-05'}.
                          </span>
                        </div>
                        <Badge variant="destructive">ممنوع البيع</Badge>
                      </div>
                    ) : (
                      <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 flex justify-between items-center">
                        <span>✓ الرأس سليم ومفحوص بيطرياً ومجاز للبيع والذبح الآدمي</span>
                        <Badge variant="success" className="text-[10px]">جاهز للبيع</Badge>
                      </div>
                    )
                  ) : (
                    <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 text-xs text-center">
                      قم بإضافة رؤوس إلى القطيع أولاً لتفعيل أمر البيع
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">اسم العميل / المشتري:</label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full p-2 border rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">رقم الجوال لإرسال الفاتورة:</label>
                      <input
                        type="text"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full p-2 border rounded-lg font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">الوزن الحي الموزون:</label>
                      <input
                        type="text"
                        disabled
                        value={`${weightKg} كغ`}
                        className="w-full p-2 border rounded-lg font-mono font-bold bg-slate-50 text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">سعر الكيلو القائم (ر.س):</label>
                      <input
                        type="number"
                        step="0.5"
                        value={pricePerKg}
                        onChange={(e) => setPricePerKg(parseFloat(e.target.value) || 28.5)}
                        className="w-full p-2 border rounded-lg font-mono font-bold text-emerald-800"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={!selectedAnimal || selectedAnimal.health_status === 'WITHDRAWAL_RESTRICTED'}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-sm font-bold h-11"
                  >
                    💳 إتمام البيع وإصدار فاتورة ZATCA الضريبية ({total.toLocaleString()} ر.س)
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Invoice Summary & ZATCA QR Box */}
          <div className="lg:col-span-1 space-y-4">
            <Card className="border-2 border-slate-900 bg-white">
              <CardHeader className="bg-slate-900 text-white p-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-mono">فاتورة ضريبية مبسطة</span>
                  <Badge variant="outline" className="text-white border-white text-[10px]">ZATCA Phase 2</Badge>
                </div>
                <CardTitle className="text-sm font-extrabold text-white mt-1">
                  مزرعة الريان النموذجية للأغنام
                </CardTitle>
                <span className="text-[10px] text-slate-400 font-mono">الرقم الضريبي: 300098765400003</span>
              </CardHeader>

              <CardContent className="p-4 space-y-3 text-xs">
                <div className="space-y-1.5 py-2 border-b text-slate-700">
                  <div className="flex justify-between">
                    <span>قيمة الرأس (قبل الضريبة):</span>
                    <span className="font-mono font-bold">{subtotal.toLocaleString()} ر.س</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ضريبة القيمة المضافة (15%):</span>
                    <span className="font-mono font-bold">{vat.toLocaleString()} ر.س</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-1 border-t">
                    <span>الإجمالي المستحق:</span>
                    <span className="font-mono text-emerald-700">{total.toLocaleString()} ر.س</span>
                  </div>
                </div>

                {activeInvoice ? (
                  <div className="p-3 bg-slate-50 rounded-xl border text-center space-y-2">
                    <span className="text-[10px] text-slate-500 font-bold block">
                      رمز الـ QR المشفر بهيئة الزكاة والضريبة (TLV Base64):
                    </span>
                    <div className="p-2 bg-white rounded border inline-block">
                      <div className="w-28 h-28 bg-slate-900 flex items-center justify-center text-white text-[10px] p-2 text-center break-all font-mono">
                        [ZATCA QR SIGNED]
                      </div>
                    </div>
                    <span className="text-[10px] text-emerald-700 font-bold block">
                      ✓ الفاتورة معتمدة ومرتبطة بمنصة فاتورة
                    </span>
                  </div>
                ) : (
                  <div className="p-6 text-center text-slate-400 border border-dashed rounded-lg text-xs">
                    سيظهر رمز الاستجابة السريع للفوترة الإلكترونية فور اعتماد أمر البيع
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 2: Sales Orders List */}
      {activeTab === 'ORDERS' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-800">سجل فواتير وأوامر البيع السابقة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                  <tr>
                    <th className="p-3">رقم الأمر</th>
                    <th className="p-3">اسم المشتري</th>
                    <th className="p-3">نوع العملية</th>
                    <th className="p-3">المبلغ قبل الضريبة</th>
                    <th className="p-3">الضريبة 15%</th>
                    <th className="p-3">الإجمالي الشامل</th>
                    <th className="p-3">طريقة السداد</th>
                    <th className="p-3">التاريخ</th>
                    <th className="p-3">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {saleOrders.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="p-8 text-center text-slate-400">
                        لا توجد فواتير أو أوامر بيع مسجلة حالياً
                      </td>
                    </tr>
                  ) : (
                    saleOrders.map((so) => (
                    <tr key={so.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-900">{so.order_number}</td>
                      <td className="p-3 font-bold text-slate-800">{so.customer_name}</td>
                      <td className="p-3">
                        <Badge variant="outline" className="text-[10px]">بيع قطيع حي</Badge>
                      </td>
                      <td className="p-3 font-mono text-slate-700">{so.subtotal_sar.toLocaleString()} ر.س</td>
                      <td className="p-3 font-mono text-slate-700">{so.vat_amount_sar.toLocaleString()} ر.س</td>
                      <td className="p-3 font-mono font-extrabold text-emerald-800 text-sm">
                        {so.total_amount_sar.toLocaleString()} ر.س
                      </td>
                      <td className="p-3 font-semibold text-slate-800">{so.payment_method}</td>
                      <td className="p-3 font-mono text-slate-500">{so.order_date}</td>
                      <td className="p-3">
                        <Badge variant="success" className="text-[10px]">مكتمل ومعتمد ✓</Badge>
                      </td>
                    </tr>
                  )))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Adahi Reservations */}
      {activeTab === 'ADAHI' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold text-slate-800">حجوزات أضاحي العيد المعتمدة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                  <tr>
                    <th className="p-3">كود الحجز</th>
                    <th className="p-3">المضحي</th>
                    <th className="p-3">رقم الجوال</th>
                    <th className="p-3">الرأس المحجوز</th>
                    <th className="p-3">يوم الاستلام</th>
                    <th className="p-3">طريقة التقطيع</th>
                    <th className="p-3">العربون المدفوع</th>
                    <th className="p-3">إجمالي السعر</th>
                    <th className="p-3">حالة الحجز</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {adahiReservations.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="p-8 text-center text-slate-400">
                        لا توجد صكوك أو حجوزات أضاحي مسجلة حالياً
                      </td>
                    </tr>
                  ) : (
                    adahiReservations.map((adh) => (
                    <tr key={adh.id} className="hover:bg-slate-50">
                      <td className="p-3 font-mono font-bold text-slate-900">{adh.reservation_code}</td>
                      <td className="p-3 font-bold text-slate-800">{adh.customer_name}</td>
                      <td className="p-3 font-mono text-slate-600">{adh.customer_phone}</td>
                      <td className="p-3 font-mono font-bold text-emerald-700">🏷️ {adh.animal_tag}</td>
                      <td className="p-3 font-medium text-slate-800">{adh.target_delivery_day}</td>
                      <td className="p-3 text-slate-600">{adh.packaging_preferences}</td>
                      <td className="p-3 font-mono text-slate-700">{adh.deposit_amount_sar} ر.س</td>
                      <td className="p-3 font-mono font-extrabold text-slate-900">{adh.total_agreed_price_sar} ر.س</td>
                      <td className="p-3">
                        <Badge variant="success" className="text-[10px]">مؤكد ومحجوز ✓</Badge>
                      </td>
                    </tr>
                  )))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
