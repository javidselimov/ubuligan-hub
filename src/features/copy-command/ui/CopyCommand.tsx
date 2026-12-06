import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { logger } from "@/shared/lib/logger";

export type CopyCommandProps = { command: string };

const RESET_MS = 1600;

/** A `$ command` line with a copy-to-clipboard button. */
export function CopyCommand({ command }: CopyCommandProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), RESET_MS);
    } catch (error) {
      logger.error(error, { where: "CopyCommand" });
      toast.error("Could not copy. Select the command and copy it manually.");
    }
  }

  return (
    <div className="flex items-center justify-between gap-3 border border-dashed border-border-strong bg-black/40 px-4 py-3">
      <code className="min-w-0 truncate text-sm text-secondary-foreground">
        <span aria-hidden="true" className="me-2 text-primary">
          $
        </span>
        {command}
      </code>
      <button
        type="button"
        onClick={() => void copy()}
        aria-label={copied ? "Copied" : "Copy command"}
        className="flex shrink-0 items-center gap-1.5 border border-border-strong px-2.5 py-1 text-[11px] tracking-wider text-muted-foreground uppercase transition-colors hover:border-primary hover:text-primary focus-visible:border-primary focus-visible:outline-none"
      >
        {copied ? (
          <Check aria-hidden="true" className="size-3.5" />
        ) : (
          <Copy aria-hidden="true" className="size-3.5" />
        )}
        <span aria-live="polite">{copied ? "copied" : "copy"}</span>
      </button>
    </div>
  );
}
