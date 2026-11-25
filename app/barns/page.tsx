"use client";

import React, { useState, useEffect } from "react";
import {
  Grid3X3,
  Plus,
  AlertTriangle,
  Fan,
  Droplets,
  Layers,
  ArrowRightLeft,
  CheckCircle2,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mockBarns } from "@/lib/mock-data";
import { BarnWithPens } from "@/types/farm";
import { createClient } from "@/lib/supabase/client";

export default function BarnsPage() {
  const [barns, setBarns] = useState<BarnWithPens[]>(mockBarns);
  const [selectedBarnId, setSelectedBarnId] = useState<string>("");

  useEffect(() => {
    async function fetchBarns() {
      try {
        const supabase = createClient();
        const { data } = await supabase.from("barns").select("*, pens(*)");
        if (data && data.length > 0) {
          const formatted = data.map((b: any) => {
            const pens = b.pens || [];
            const occ = pens.reduce((acc: number, p: any) => acc + (p.current_occupancy || 0), 0);
            return {
              ...b,
              pens,
              total_occupancy: occ,
              occupancy_rate: b.max_capacity_heads ? Number(((occ / b.max_capacity_heads) * 100).toFixed(1)) : 0,
            };
          });
          setBarns(formatted);
          setSelectedBarnId((prev) => prev || formatted[0]?.id || "");
        }
      } catch (err) {
        console.error("Failed to load barns from DB:", err);
      }
    }
    fetchBarns();
  }, []);

  const selectedBarn = barns.find((b) => b.id === selectedBarnId) || barns[0];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">إدارة العنابر والحظائر والبنّات (Barns & Pens Topology)</h1>
          <p className="text-xs text-slate-500 mt-1">
            متابعة الطاقة الاستيعابية، تصنيفات البنّات الفسيولوجية، وإشغال المتر المربع لكل رأس
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2 text-xs">
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>نقل بين الحظائر</span>
          </Button>
          <Button className="gap-2 bg-farm-700 hover:bg-farm-800 text-white rounded-xl text-xs">
            <Plus className="w-4 h-4" />
            <span>إضافة عنبر / بنّة جديدة</span>
          </Button>
        </div>
      </div>

      {barns.length === 0 ? (
        <Card className="border-slate-200 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
            <Grid3X3 className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-slate-800">لا توجد عنابر أو حظائر مضافة بعد</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            تم مسح كافة البيانات التجريبية بنجاح. ابدأ الآن بتهيئة مرافق مزرعتك وإضافة العنابر والبنّات المخصصة لها بالمتر المربع.
          </p>
          <Button className="gap-2 bg-farm-700 hover:bg-farm-800 text-white rounded-xl text-xs font-bold mx-auto">
            <Plus className="w-4 h-4" />
            <span>+ إضافة أول عنبر للمزرعة</span>
          </Button>
        </Card>
      ) : (
        <>
          {/* Barn Selector Navigation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {barns.map((barn) => {
              const isSelected = barn.id === selectedBarnId;
              const isFull = barn.occupancy_rate >= 90;
              return (
                <div
                  key={barn.id}
                  onClick={() => setSelectedBarnId(barn.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? "bg-white border-farm-600 shadow-md ring-2 ring-farm-600/20"
                      : "bg-slate-50 border-slate-200 hover:bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-slate-400">{barn.barn_code}</span>
                    <Badge variant={isFull ? "warning" : "secondary"}>{barn.barn_type}</Badge>
                  </div>
                  <h3 className="font-bold text-sm text-slate-800 mt-2 truncate">{barn.name}</h3>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="text-slate-500">الإشغال:</span>
                    <span className="font-bold text-slate-900">
                      {barn.total_occupancy} / {barn.max_capacity_heads} رأس
                    </span>
                  </div>
                  {/* Mini progress bar */}
                  <div className="mt-2 w-full bg-slate-200/70 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-1.5 rounded-full ${isFull ? "bg-amber-500" : "bg-farm-600"}`}
                      style={{ width: `${Math.min(barn.occupancy_rate, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Barn Detailed View & Pens Grid */}
          {selectedBarn && (
            <Card className="border-slate-200">
              <CardHeader className="bg-slate-50/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-farm-300 bg-farm-50 text-farm-800 font-bold">
                        {selectedBarn.barn_code}
                      </Badge>
                      <CardTitle className="text-xl">{selectedBarn.name}</CardTitle>
                    </div>
                    <CardDescription className="mt-1">{selectedBarn.notes}</CardDescription>
                  </div>

                  {/* Environmental & Facility Features */}
                  <div className="flex items-center gap-3 text-xs">
                    <div className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border ${selectedBarn.has_cooling_fans ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-slate-100 text-slate-500 border-slate-200"}`}>
                      <Fan className="w-3.5 h-3.5" />
                      <span>مراوح تهوية</span>
                    </div>
                    <div className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border ${selectedBarn.has_foggers ? "bg-blue-50 text-blue-800 border-blue-200" : "bg-slate-100 text-slate-500 border-slate-200"}`}>
                      <Droplets className="w-3.5 h-3.5" />
                      <span>شبكة رذاذ</span>
                    </div>
                    <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
                      <Layers className="w-3.5 h-3.5" />
                      <span>{selectedBarn.area_sqm} م²</span>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-800">
                    قائمة البنّات الداخلية ({selectedBarn.pens?.length || 0} بنّة مسجلة)
                  </h3>
                  <span className="text-xs text-slate-500">
                    السعة الإجمالية للعنبر: {selectedBarn.max_capacity_heads} رأس
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedBarn.pens?.map((pen) => {
                    const occupancyPct = Number(((pen.current_occupancy / pen.capacity_heads) * 100).toFixed(1));
                    const isOvercrowded = occupancyPct >= 90;

                    return (
                      <div
                        key={pen.id}
                        className="p-4 rounded-xl border border-slate-200 bg-white hover:border-farm-400 transition-all space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-xs text-farm-800 bg-farm-50 px-2 py-0.5 rounded-lg border border-farm-200">
                            {pen.pen_code}
                          </span>
                          <Badge variant={pen.is_quarantine ? "destructive" : isOvercrowded ? "warning" : "outline"}>
                            {pen.target_category}
                          </Badge>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500">الإشغال الحالي:</span>
                            <span className="font-bold text-slate-900">
                              {pen.current_occupancy} / {pen.capacity_heads} رأس
                            </span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-1.5 rounded-full ${isOvercrowded ? "bg-amber-500" : "bg-farm-600"}`}
                              style={{ width: `${Math.min(occupancyPct, 100)}%` }}
                            />
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                          <span>المساحة: {pen.area_sqm} م²</span>
                          <span>الكثافة: {(pen.area_sqm / Math.max(1, pen.current_occupancy)).toFixed(1)} م²/رأس</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
