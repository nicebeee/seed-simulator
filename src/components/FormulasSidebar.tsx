import React, { useState, useEffect, useRef } from 'react';
import katex from 'katex';
import { FORMULAS } from '../constants/formulasList';
import { ChevronDown, ChevronRight } from 'lucide-react';

interface Props {
  activeFormulaId?: string;
}

function KaTeXSpan({ latex, display = false }: { latex: string; display?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (ref.current) {
      try {
        katex.render(latex, ref.current, {
          displayMode: display,
          throwOnError: false,
        });
      } catch {
        if (ref.current) ref.current.textContent = latex;
      }
    }
  }, [latex, display]);
  return <span ref={ref} />;
}

export default function FormulasSidebar({ activeFormulaId }: Props) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['motion', 'regression']));

  const toggle = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-1 text-xs overflow-y-auto h-full pr-1">
      <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1 px-1">Формулы диссертации</div>
      {FORMULAS.map(f => {
        const isExpanded = expanded.has(f.id);
        const isActive = f.id === activeFormulaId;
        return (
          <div
            key={f.id}
            className={`rounded-lg border transition-all ${
              isActive
                ? 'border-yellow-400 bg-yellow-400/10'
                : 'border-slate-700 bg-slate-800/40'
            }`}
          >
            <button
              onClick={() => toggle(f.id)}
              className="w-full flex items-center gap-1 px-2 py-1.5 text-left"
            >
              {isExpanded
                ? <ChevronDown size={10} className="text-gray-400 shrink-0" />
                : <ChevronRight size={10} className="text-gray-400 shrink-0" />}
              <span className="text-[10px] font-medium text-slate-300 truncate">{f.title}</span>
              <span className="ml-auto text-[9px] text-gray-500 shrink-0">({f.refFormula})</span>
            </button>

            {isExpanded && (
              <div className="px-2 pb-2 border-t border-slate-700/50">
                <div className="overflow-x-auto py-1.5">
                  <KaTeXSpan latex={f.latex} display />
                </div>
                <div className="text-[10px] text-gray-400 mt-1">{f.description}</div>
                <div className="mt-1.5 space-y-0.5">
                  {f.variables.map(v => (
                    <div key={v.sym} className="flex gap-1 text-[10px]">
                      <span className="font-mono text-sky-400 shrink-0">{v.sym}</span>
                      <span className="text-gray-500">—</span>
                      <span className="text-gray-400">{v.desc}</span>
                      {v.value && (
                        <span className="text-emerald-400 shrink-0">= {v.value}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export { KaTeXSpan };
