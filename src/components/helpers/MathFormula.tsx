'use client';

import { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  tex: string;
  display?: boolean;
  inline?: boolean;
  className?: string;
}

export function MathFormula({
  tex,
  display = false,
  inline = false,
  className = '',
}: MathFormulaProps) {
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

  if (inline) {
    return (
      <span
        className={`katex-inline-wrap inline-block py-1 align-middle leading-relaxed ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <div
      className={`katex-formula-block block w-full max-w-full overflow-x-auto py-2 px-0.5 leading-loose ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
