'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AuditEntry, verifyAuditChain } from '@/lib/algorithms/audit-hasher';
import { PinPad } from '@/components/auth/pin-pad';

export default function AuditTrailPage() {
  const [logs, setLogs] = useState<AuditEntry[]>([
    {
      id: 'audit-001',
      farm_id: '11111111-1111-1111-1111-111111111111',
      timestamp_utc: '2026-11-21T08:00:00Z',
      user_name: 'مدير النظام (System Admin)',
      entity_name: 'farms',
      record_id: '11111111-1111-1111-1111-111111111111',
      action_type: 'INSERT',
      previous_record_hash: 'GENESIS_BLOCK_0000000000000000000000000000000000000000000000000000000',
      current_record_hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      changes_json: { action: 'INITIALIZE_FARM', name: 'مزرعة الريان النموذجية' },
    },
    {
      id: 'audit-002',
      farm_id: '11111111-1111-1111-1111-111111111111',
      timestamp_utc: '2026-11-21T09:30:00Z',
      user_name: 'د. خالد البيطار (طبيب بيطري)',
      entity_name: 'animals',
      record_id: 'anim-quar-004',
      action_type: 'UPDATE',
      previous_record_hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      current_record_hash: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
      changes_json: { field: 'health_status', old: 'HEALTHY', new: 'WITHDRAWAL_RESTRICTED', drug: 'Oxytetracycline' },
    },
    {
      id: 'audit-003',
      farm_id: '11111111-1111-1111-1111-111111111111',
      timestamp_utc: '2026-11-21T10:15:00Z',
      user_name: 'أحمد الراعي (مشرف عنابر)',
      entity_name: 'animal_movements',
      record_id: 'mov-1',
      action_type: 'TRANSFER',
      previous_record_hash: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
      current_record_hash: 'c5d2b77a79930f3a464522f67643e2e4ff9d04ee6c891e444458f700465a363d',
      changes_json: { animal: 'SA-RYN-00340', from_pen: 'PEN-A1-01', to_pen: 'PEN-F1-01' },
    },
    {
      id: 'audit-004',
      farm_id: '11111111-1111-1111-1111-111111111111',
      timestamp_utc: '2026-11-21T11:00:00Z',
      user_name: 'أخصائي التغذية',
      entity_name: 'bcs_records',
      record_id: 'bcs-rec-01',
      action_type: 'INSERT',
      previous_record_hash: 'c5d2b77a79930f3a464522f67643e2e4ff9d04ee6c891e444458f700465a363d',
      current_record_hash: 'a9f1165e31daec6696ef07cf27aa4806a64ee1dfc1db754c5e533bcfe89f7d23',
      changes_json: { animal: 'SA-RYN-00205', bcs: 3.25, stage: 'FLUSHING' },
    },
  ]);

  const [verificationResult, setVerificationResult] = useState<{
    isValid: boolean;
    details: string;
  } | null>(null);

  const [showPinModal, setShowPinModal] = useState(false);
  const [authenticatedUser, setAuthenticatedUser] = useState<string | null>(null);

  const handleVerifyChain = async () => {
    const result = await verifyAuditChain(logs);
    setVerificationResult(result);
  };

  const handleSimulateTamper = () => {
    // Intentionally corrupt a hash to demonstrate cryptographic tamper-detection
    setLogs((prev) =>
      prev.map((l, idx) =>
        idx === 1 ? { ...l, current_record_hash: 'CORRUPTED_TAMPERED_HASH_9999999999999999999' } : l
      )
    );
    setVerificationResult(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            سجل التدقيق المشفر الرقابي (Cryptographic Hash Chaining)
          </h1>
          <p className="text-sm text-slate-500">
            سلسلة كتلية غير قابلة للتعديل الرجعي توثق كل حركة نقل، تغيير وزني، أو قفل بيطري
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setShowPinModal(true)}
            variant="outline"
            size="sm"
            className="text-xs"
          >
            🔑 تجربة رمز PIN الميداني السريع
          </Button>
          <Button
            onClick={handleVerifyChain}
            size="sm"
            className="text-xs bg-emerald-600 hover:bg-emerald-700 font-bold"
          >
            🛡️ فحص نزاهة السلسلة التشفيرية
          </Button>
        </div>
      </div>

      {/* Verification Alert Banner */}
      {verificationResult && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
            verificationResult.isValid
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">{verificationResult.isValid ? '✓' : '⚠️'}</span>
            <div>
              <div className="font-extrabold text-sm">
                {verificationResult.isValid
                  ? 'السلسلة التشفيرية سليمة ومطابقة 100% (Cryptographically Verified)'
                  : 'تنبيه أمني رقابي: تم رصد انقطاع أو تلاعب في سلسلة التجزئة!'}
              </div>
              <p className="text-xs mt-0.5 opacity-90">{verificationResult.details}</p>
            </div>
          </div>
          <Badge
            variant={verificationResult.isValid ? 'success' : 'destructive'}
            className="text-xs"
          >
            {verificationResult.isValid ? 'نزيه ومعتمد' : 'مرفوض ومكتشف'}
          </Badge>
        </div>
      )}

      {/* Quick Gate 1 Completion Checklist */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold text-slate-800">
            بوابة الاعتماد الأولى للمشروع (Gate 1 Audit: Foundation & Livestock Core)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-emerald-700 block mb-1">✓ النواة والمرافق</span>
              <span className="text-slate-600">المزارع، العنابر، البنّات وسعتها الاستيعابية مكتملة.</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-emerald-700 block mb-1">✓ سجل القطيع والأنساب</span>
              <span className="text-slate-600">معرفات RFID، الأقراط، وشجرة الأنساب مع رايت (F).</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-emerald-700 block mb-1">✓ النقل الداخلي و BCS</span>
              <span className="text-slate-600">Triggers الإشغال، الخريطة التفاعلية، ومحرك التغذية.</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-emerald-700 block mb-1">✓ السلسلة المشفرة و PWA</span>
              <span className="text-slate-600">تجزئة SHA-256 المتسلسلة، الخدمة دون إنترنت، والدخول برمز PIN.</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tamper Simulation Bar */}
      <div className="flex justify-between items-center text-xs bg-slate-100 p-3 rounded-lg border border-slate-200">
        <span className="text-slate-600 font-medium">
          أداة اختبار صمود النظام: محاكاة تلاعب أو تعديل مباشر في سجل قاعدة البيانات للتحقق من كشف النظام له:
        </span>
        <Button
          onClick={handleSimulateTamper}
          variant="outline"
          size="sm"
          className="text-xs text-rose-700 border-rose-300 hover:bg-rose-50"
        >
          محاكاة تلاعب خبيث في الهاش
        </Button>
      </div>

      {/* Audit Logs Chain View */}
      <div className="space-y-4">
        {logs.map((log, index) => (
          <div
            key={log.id}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-right space-y-3 relative hover:border-emerald-300 transition-all"
          >
            {/* Entry Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded font-bold text-slate-700">
                  #{index + 1} ({log.id})
                </span>
                <Badge variant="outline" className="text-[10px]">
                  {log.action_type}
                </Badge>
                <span className="font-bold text-sm text-slate-800">{log.entity_name}</span>
                <span className="text-xs text-slate-400 font-mono">ID: {log.record_id}</span>
              </div>

              <div className="text-xs text-slate-500 font-mono flex items-center gap-3">
                <span>بواسطة: <strong className="text-slate-800 font-semibold">{log.user_name}</strong></span>
                <span>• {log.timestamp_utc.replace('T', ' ').replace('Z', ' UTC')}</span>
              </div>
            </div>

            {/* Payload Changes */}
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-mono text-[11px] text-slate-700">
              <span className="text-slate-400 block mb-1">البيانات والتغييرات المنفذة (Payload JSON):</span>
              {JSON.stringify(log.changes_json, null, 2)}
            </div>

            {/* Cryptographic Hash Chain Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-[11px] font-mono">
              <div className="p-2 bg-slate-100/70 rounded border border-slate-200 text-slate-600 truncate">
                <span className="text-slate-400 block text-[10px]">الهاش السابق (Previous Block Hash):</span>
                {log.previous_record_hash}
              </div>

              <div className="p-2 bg-emerald-50 rounded border border-emerald-200 text-emerald-900 font-bold truncate">
                <span className="text-emerald-700 block text-[10px]">الهاش الحالي المحسوب (Current Block Hash):</span>
                {log.current_record_hash}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Field PIN Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="relative">
            <button
              onClick={() => setShowPinModal(false)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-sm flex items-center justify-center hover:bg-slate-700 shadow-md z-10"
            >
              ✕
            </button>
            <PinPad
              onSuccess={(pin) => {
                setAuthenticatedUser('أحمد الراعي (مشرف الحظائر - تم التحقق برمز PIN)');
                setShowPinModal(false);
              }}
            />
          </div>
        </div>
      )}

      {authenticatedUser && (
        <div className="p-3 bg-emerald-100 border border-emerald-300 rounded-lg text-xs font-bold text-emerald-900 text-center">
          ✓ تم تسجيل الدخول الميداني السريع بنجاح: {authenticatedUser}
        </div>
      )}
    </div>
  );
}
