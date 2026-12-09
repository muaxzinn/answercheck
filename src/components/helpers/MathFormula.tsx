'use client';

import { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  tex: string;
  display?: boolean;
  className?: string;
}

export function MathFormula({ tex, display = false, className = '' }: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return tex;
    }
  }, [tex, display]);

  return (
    <span
      className={`katex-inline-wrap inline-block max-w-full overflow-x-auto no-scrollbar align-middle ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
