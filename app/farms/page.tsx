import React from "react";
import Link from "next/link";
import { Building2, MapPin, Plus, CheckCircle2, ArrowLeft } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mockFarm, mockSummary } from "@/lib/mock-data";

export default function FarmsPage() {
  const farm = mockFarm;
  const summary = mockSummary;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">إدارة المزارع والمواقع (Multi-Site Master)</h1>
          <p className="text-xs text-slate-500 mt-1">
            تعريف المزارع المتعددة، السجلات التجارية، والمواقع الجغرافية للأصول الحية
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button className="gap-2 bg-farm-700 hover:bg-farm-800 text-white rounded-xl">
            <Plus className="w-4 h-4" />
            <span>إضافة مزرعة أو موقع جديد</span>
          </Button>
        </div>
      </div>

      {/* Farm Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-slate-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-farm-50 text-farm-700 flex items-center justify-center font-bold text-xl">
                  🏡
                </div>
                <div>
                  <CardTitle className="text-xl">{farm.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{farm.location_name}</span>
                  </CardDescription>
                </div>
              </div>
              <Badge variant="success" className="gap-1 py-1 px-3">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>موقع تشغيلي رئيسي نشط</span>
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block">كود الموقع:</span>
                <span className="font-extrabold text-slate-800 text-sm mt-0.5 block">{farm.code}</span>
              </div>
              <div>
                <span className="text-slate-400 block">السجل التجاري:</span>
                <span className="font-extrabold text-slate-800 text-sm mt-0.5 block">{farm.commercial_reg_no}</span>
              </div>
              <div>
                <span className="text-slate-400 block">الرقم الضريبي:</span>
                <span className="font-extrabold text-slate-800 text-sm mt-0.5 block">{farm.vat_number}</span>
              </div>
              <div>
                <span className="text-slate-400 block">المساحة الإجمالية:</span>
                <span className="font-extrabold text-slate-800 text-sm mt-0.5 block">{farm.total_area_hectares} هكتار</span>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-700">إحصائيات الإشغال والسعة الحالية:</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 bg-white">
                  <p className="text-[11px] text-slate-500">العنابر الرئيسية</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">{summary.barn_count} عنابر</p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 bg-white">
                  <p className="text-[11px] text-slate-500">إجمالي البنّات</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">{summary.pen_count} بنّة</p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 bg-white">
                  <p className="text-[11px] text-slate-500">السعة / الإشغال</p>
                  <p className="text-xl font-bold text-farm-700 mt-1">{summary.occupancy_rate}%</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <Link href="/barns">
                <Button variant="outline" className="gap-2 text-xs">
                  <span>استعراض عنابر وبنّات هذه المزرعة</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Multi-Site Network Information */}
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-base">شبكة المزارع والمواقع (Multi-Site)</CardTitle>
            <CardDescription>هيكل التوزيع الجغرافي والربط السحابي</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <p className="text-slate-600 leading-relaxed">
              يدعم النظام ربط عدة مزارع تحت كيان مؤسسي موحد، مع عزل بيانات كل موقع عبر سياسات 
              <span className="font-bold text-slate-800"> Supabase Row Level Security (RLS)</span>، 
              وإصدار سندات نقل ماشية داخلية رسمية بين الفروع.
            </p>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <p className="font-bold text-slate-800">ميزات التوسع المتاحة:</p>
              <ul className="list-disc list-inside space-y-1 text-slate-600">
                <li>مستودع أعلاف مركزي يغذي الفروع.</li>
                <li>توزيع فحول التناسل وتبادل خطوط الدم.</li>
                <li>قوائم مالية مجمعة أو مفصلة لكل موقع.</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
