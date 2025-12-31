'use client';

import { SCALE_DEGREE_COLORS } from '@/music/overlays';
import type { ScaleDegree } from '@/music/types';

const getDegreeLabel = (degree: number): string => {
  return degree === 1 ? 'I' : degree === 2 ? 'ii' : degree === 3 ? 'iii' : degree === 4 ? 'IV' : degree === 5 ? 'V' : degree === 6 ? 'vi' : 'vii°';
};

export default function Legend() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-6 items-center text-sm flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-yellow-200 rounded border border-gray-300"></div>
          <span>Scale Note</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-white rounded border border-gray-300"></div>
          <span>Other Note</span>
        </div>
      </div>
      <div className="flex gap-4 items-center text-sm flex-wrap">
        <span className="font-semibold text-gray-700">Scale Degree Colors:</span>
        {[1, 2, 3, 4, 5, 6, 7].map((degree) => {
          const colors = SCALE_DEGREE_COLORS[degree as ScaleDegree];
          const gradientColor = colors.gradients[0];
          return (
            <div key={degree} className="flex items-center gap-2">
              <div className={`w-6 h-6 ${gradientColor} rounded border ${colors.border}`}></div>
              <span>{getDegreeLabel(degree)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

