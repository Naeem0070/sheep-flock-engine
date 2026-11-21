'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface RFIDScannerProps {
  onScan: (rfidCode: string) => void;
}

export function RFIDScanner({ onScan }: RFIDScannerProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [deviceName, setDeviceName] = useState<string | null>(null);
  const [simulatedTag, setSimulatedTag] = useState('');
  const [isScanning, setIsScanning] = useState(false);

  const handleConnectBluetooth = async () => {
    if (typeof navigator !== 'undefined' && (navigator as any).bluetooth) {
      try {
        setIsScanning(true);
        const device = await (navigator as any).bluetooth.requestDevice({
          acceptAllDevices: true,
          optionalServices: ['battery_service'],
        });

        setDeviceName(device.name || 'قارئ RFID خارجي');
        setIsConnected(true);
        setIsScanning(false);
      } catch (err) {
        console.log('Bluetooth connection cancelled or failed', err);
        setIsScanning(false);
      }
    } else {
      // Fallback: simulate connection
      setDeviceName('قارئ البلوتوث اليدوي (Tru-Test / Allflex RS420)');
      setIsConnected(true);
    }
  };

  const handleSimulateScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (simulatedTag.trim()) {
      onScan(simulatedTag.trim());
      setSimulatedTag('');
    }
  };

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-right space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="text-xl">📡</span>
          <div>
            <h3 className="text-xs font-bold text-slate-800">
              قارئ الشرائح الإلكترونية RFID (Bluetooth Stick Reader)
            </h3>
            <span className="text-[10px] text-slate-500">
              معيار ISO 11784 / 11785 FDX-B / HDX
            </span>
          </div>
        </div>

        <Badge variant={isConnected ? 'success' : 'outline'} className="text-[10px]">
          {isConnected ? `متصل: ${deviceName}` : 'غير متصل'}
        </Badge>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <Button
          type="button"
          onClick={handleConnectBluetooth}
          disabled={isScanning || isConnected}
          size="sm"
          className="text-xs bg-slate-800 hover:bg-slate-900"
        >
          {isConnected ? '✓ متصل بالقارئ' : isScanning ? 'جاري البحث عن أجهزة...' : 'اقتران بلوتوث بالقارئ'}
        </Button>

        <form onSubmit={handleSimulateScan} className="flex-1 flex gap-2">
          <input
            type="text"
            placeholder="أدخل كود شريحة RFID (مثال: 982000412345671)..."
            value={simulatedTag}
            onChange={(e) => setSimulatedTag(e.target.value)}
            className="flex-1 text-xs p-2 border rounded-lg font-mono focus:ring-2 focus:ring-emerald-500"
          />
          <Button type="submit" size="sm" variant="outline" className="text-xs">
            محاكاة مسح
          </Button>
        </form>
      </div>
    </div>
  );
}
