import { useState } from 'react';

export const Field = ({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string | number;
  mono?: boolean;
}) => {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-white/10">
      <div className="text-slate-400 text-sm">{label}</div>
      <div className={`flex items-center gap-2 ${mono ? 'font-mono' : ''}`}>
        <span className="text-slate-100">{value}</span>
        <button
          className="text-xs px-2 py-1 rounded bg-white/10 hover:bg-white/20 transition"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(String(value));
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            } catch {
              // ignored
            }
          }}
          aria-label={`Copy ${label}`}
        >
          {copied ? 'Đã copy' : 'Copy'}
        </button>
      </div>
    </div>
  );
};
