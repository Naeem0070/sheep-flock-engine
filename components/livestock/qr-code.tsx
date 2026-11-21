'use client';

import React from 'react';
import { Button } from '@/components/ui/button';

interface QRCodeProps {
  value: string;
  tagId: string;
  size?: number;
}

export function QRCodeBadge({ value, tagId, size = 120 }: QRCodeProps) {
  // Generate a deterministic SVG QR code pattern based on tag value
  const hash = Array.from(value).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const grid = 15;
  const cells: boolean[][] = [];

  for (let r = 0; r < grid; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < grid; c++) {
      // Corner detection patterns (fixed square markers)
      const isTopLeft = r < 4 && c < 4;
      const isTopRight = r < 4 && c >= grid - 4;
      const isBottomLeft = r >= grid - 4 && c < 4;

      if (isTopLeft || isTopRight || isBottomLeft) {
        // Outline and inner dot for finder patterns
        const isFinderBorder =
          r === 0 || r === 3 || c === 0 || c === 3 ||
          (isTopRight && (r === 0 || r === 3 || c === grid - 1 || c === grid - 4)) ||
          (isBottomLeft && (r === grid - 1 || r === grid - 4 || c === 0 || c === 3));
        const isFinderCenter =
          (r === 1 && c === 1) || (r === 2 && c === 2) || (r === 1 && c === 2) || (r === 2 && c === 1) ||
          (isTopRight && r >= 1 && r <= 2 && c >= grid - 3 && c <= grid - 2) ||
          (isBottomLeft && r >= grid - 3 && r <= grid - 2 && c >= 1 && c <= 2);

        row.push(isFinderBorder || isFinderCenter);
      } else {
        // Pseudo-random pseudo QR based on hash
        const cellVal = ((hash * (r + 1) * (c + 7) + (r ^ c)) % 7) > 2;
        row.push(cellVal);
      }
    }
    cells.push(row);
  }

  const cellSize = size / grid;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm text-center">
      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100 mb-2">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="mx-auto"
        >
          <rect width={size} height={size} fill="#ffffff" />
          {cells.map((row, r) =>
            row.map((active, c) =>
              active ? (
                <rect
                  key={`${r}-${c}`}
                  x={c * cellSize}
                  y={r * cellSize}
                  width={cellSize}
                  height={cellSize}
                  fill="#0f172a"
                />
              ) : null
            )
          )}
        </svg>
      </div>

      <span className="text-xs font-mono font-bold text-slate-800 tracking-wider">
        {tagId}
      </span>
      <span className="text-[10px] text-slate-500 mb-2">رمز الاستجابة السريع للقرط</span>

      <Button
        variant="outline"
        size="sm"
        onClick={handlePrint}
        className="w-full text-xs h-7 print:hidden"
      >
        طباعة لاصق القرط
      </Button>
    </div>
  );
}
