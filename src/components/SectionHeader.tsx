import React from 'react';
import { DataProvenance } from '../types/perturbation';
import { ProvenanceBadge } from './ProvenanceBadge';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  provenance?: DataProvenance;
  provenanceLabel?: string;
  actions?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  eyebrow,
  title,
  description,
  provenance,
  provenanceLabel,
  actions,
}) => {
  return (
    <div className="flex flex-col justify-between gap-4 border-b border-slate-800/80 pb-5 md:flex-row md:items-end">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-[11px] font-medium tracking-widest text-cyan-400 uppercase">
            {eyebrow}
          </span>
          {provenance && <ProvenanceBadge type={provenance} label={provenanceLabel} compact />}
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50 md:text-[26px]">
          {title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-400">{description}</p>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
};
