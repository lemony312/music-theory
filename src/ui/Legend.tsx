'use client';

import { SCALE_DEGREE_COLORS } from '@/ui/colors';
import type { ScaleDegree } from '@/music/types';
import { getDegreeLabel } from '@/music/notation';

export default function Legend() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-4 items-center text-sm flex-wrap">
        <span className="font-semibold text-gray-700">Degree colors:</span>
        {[1, 2, 3, 4, 5, 6, 7].map((degree) => {
          const colors = SCALE_DEGREE_COLORS[degree as ScaleDegree];
          return (
            <div key={degree} className="flex items-center gap-1.5">
              <div className="flex gap-px">
                {colors.gradients.map((g, i) => (
                  <div key={i} className={`w-3 h-5 ${g} ${i === 0 ? 'rounded-l' : ''} ${i === colors.gradients.length - 1 ? 'rounded-r' : ''} border ${colors.border}`} />
                ))}
              </div>
              <span className="text-xs">{getDegreeLabel(degree, { forScale: true })}</span>
            </div>
          );
        })}
      </div>
      <div className="flex gap-4 items-center text-xs text-gray-500">
        <span>Shade: dark = root, lighter = 3rd, 5th, 7th</span>
        <span>·</span>
        <span>Yellow bg = scale note (no chord selected)</span>
      </div>
    </div>
  );
}

