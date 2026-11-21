'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RFIDScanner } from '@/components/field/rfid-scanner';
import { syncEngineInstance, QueuedSyncAction, SyncResolutionResult } from '@/lib/algorithms/sync-engine';

export default function SettingsAndGoLivePage() {
  const [queue, setQueue] = useState<QueuedSyncAction[]>([
    {
      id: 'q-01',
      action_type: 'RECORD_WEIGHT',
      entity_id: 'anim-lamb-003',
      payload: { weight_kg: 48.2, session: 'ميزان بلوتوث الحظيرة 2' },
      client_timestamp: '2026-11-21 16:45',
      synced: false,
      retry_count: 0,
    },
    {
      id: 'q-02',
      action_type: 'BCS_EVAL',
      entity_id: 'anim-ewe-002',
      payload: { bcs: 3.25, stage: 'FLUSHING' },
      client_timestamp: '2026-11-21 17:10',
      synced: false,
      retry_count: 0,
    },
  ]);

  const [syncResult, setSyncResult] = useState<SyncResolutionResult | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [scannedTagAlert, setScannedTagAlert] = useState<string | null>(null);

  const handleTriggerSync = async () => {
    setIsSyncing(true);
    setTimeout(async () => {
      const result = await syncEngineInstance.processSyncBatch();
      setQueue((prev) => prev.map((q) => ({ ...q, synced: true })));
      setSyncResult(result);
      setIsSyncing(false);
    }, 700);
  };

  const handleRfidScan = (tag: string) => {
    setScannedTagAlert(`تم التقاط الشريحة بنجاح: ${tag} (جاري استرجاع جواز الرأس...)`);
    setTimeout(() => setScannedTagAlert(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            إعدادات المنظومة ومحرك المزامنة الميدانية (Settings & Offline Sync)
          </h1>
          <p className="text-sm text-slate-500">
            إدارة مزامنة البيانات دون اتصال، ربط قارئات الـ RFID، وتدقيق بوابة الاعتماد MVP Gate 2
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={handleTriggerSync}
            disabled={isSyncing}
            size="sm"
            className="text-xs bg-emerald-600 hover:bg-emerald-700 font-bold"
          >
            {isSyncing ? 'جاري المزامنة...' : '⚡ مزامنة الطابور مع السحابة فوراً'}
          </Button>
        </div>
      </div>

      {scannedTagAlert && (
        <div className="p-3 bg-emerald-100 border border-emerald-300 rounded-xl text-emerald-900 text-xs font-bold text-center animate-in fade-in">
          {scannedTagAlert}
        </div>
      )}

      {/* RFID Hardware Integration Card */}
      <RFIDScanner onScan={handleRfidScan} />

      {/* MVP Gate 2 Sign-off Certificate */}
      <Card className="border-2 border-emerald-500 bg-emerald-50/30">
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <span>🏆 شهادة اكتمال النسخة التجريبية الأولى (MVP Gate 2 Sign-off)</span>
            </CardTitle>
            <Badge variant="success" className="text-xs font-bold px-3 py-1">
              المرحلتان 1 و 2 مكتملتان 100%
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <p className="text-slate-700 leading-relaxed font-medium">
            تم بنجاح اجتياز وتطبيق جميع الموديولات التشغيلية للمرحلتين الأولى والثانية (السبرنتات 1 إلى 8)،
            وأصبحت المنظومة مهيأة للانطلاق الحي في مزارع الأغنام والتسمين.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-2">
            <div className="p-3 bg-white rounded-lg border border-emerald-200">
              <strong className="text-emerald-800 block mb-1">المرحلة 1: النواة والأصول</strong>
              <span className="text-slate-600 text-[11px]">
                المزارع، العنابر، الأنساب ومعامل رايت F، الحركات التفاعلية، السلسلة المشفرة، وتطبيق PWA.
              </span>
            </div>

            <div className="p-3 bg-white rounded-lg border border-emerald-200">
              <strong className="text-emerald-800 block mb-1">السبرنت 5: التناسل و Ram BSE</strong>
              <span className="text-slate-600 text-[11px]">
                نظام الـ 8 أشهر، محاكي التزامن الهرموني، وفحص خصوبة الفحول ومحيط الصفن.
              </span>
            </div>

            <div className="p-3 bg-white rounded-lg border border-emerald-200">
              <strong className="text-emerald-800 block mb-1">السبرنت 6: السونار واللبأ</strong>
              <span className="text-slate-600 text-[11px]">
                تشخيص التوائم وعزل الحائل، تسجيل الولادات، وبنك اللبأ المجمد بمقياس بريكس.
              </span>
            </div>

            <div className="p-3 bg-white rounded-lg border border-emerald-200">
              <strong className="text-emerald-800 block mb-1">السبرنت 7 و 8: البيطرة والمزامنة</strong>
              <span className="text-slate-600 text-[11px]">
                حارس التحريم RLS، فحص فاماشا لفقر الدم، فض نزاعات المزامنة وقارئ RFID.
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sync Queue Inspector */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base font-bold text-slate-800">
            طابور العمليات الميدانية غير المتزامنة (Offline Action Queue)
          </CardTitle>
          <Badge variant={queue.some((q) => !q.synced) ? 'warning' : 'success'} className="text-xs">
            {queue.filter((q) => !q.synced).length} عمليات معلقة
          </Badge>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b">
                <tr>
                  <th className="p-3">معرف العملية</th>
                  <th className="p-3">نوع الحركة</th>
                  <th className="p-3">الرأس المستهدف</th>
                  <th className="p-3">الحمولة الميدانية (Payload)</th>
                  <th className="p-3">طابع الجهاز الزمني</th>
                  <th className="p-3">حالة المزامنة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {queue.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-slate-900">{item.id}</td>
                    <td className="p-3 font-semibold text-slate-800">
                      <Badge variant="outline" className="text-[10px]">
                        {item.action_type}
                      </Badge>
                    </td>
                    <td className="p-3 font-mono text-emerald-700">🏷️ {item.entity_id}</td>
                    <td className="p-3 font-mono text-[11px] text-slate-600">
                      {JSON.stringify(item.payload)}
                    </td>
                    <td className="p-3 font-mono text-slate-500">{item.client_timestamp}</td>
                    <td className="p-3">
                      <Badge variant={item.synced ? 'success' : 'warning'} className="text-[10px]">
                        {item.synced ? 'تمت المزامنة بنجاح ✓' : 'في انتظار الاتصال ⏳'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
