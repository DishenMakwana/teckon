"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

interface CopyRefButtonProps {
  value: string;
  label: string;
}

export default function CopyRefButton({
  value,
  label,
}: CopyRefButtonProps): React.JSX.Element {
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout((): void => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label} ${value}`}
      title={`Copy ${label}`}
      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-slate-200 hover:border-[#0B0F19] text-slate-600 hover:text-[#0B0F19] text-[10px] font-sans font-bold transition-colors cursor-pointer shrink-0"
    >
      {copied ? (
        <>
          <Check className="w-3 h-3 text-emerald-700" />
          <span className="text-emerald-700">Copied</span>
        </>
      ) : (
        <>
          <Copy className="w-3 h-3" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}
