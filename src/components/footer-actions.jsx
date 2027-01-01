import { Download, ShieldCheck, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";

export function FooterActions({ onExport, onImportClick, onReset }) {
  return (
    <footer className="mt-12 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <ShieldCheck className="size-4 shrink-0 text-emerald-500" />
        Last 12 weeks · saved locally in this browser
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={onExport}>
          <Download className="size-4" />
          Export JSON
        </Button>
        <Button variant="outline" size="sm" onClick={onImportClick}>
          <Upload className="size-4" />
          Import JSON
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          onClick={onReset}
        >
          <Trash2 className="size-4" />
          Reset all
        </Button>
      </div>
    </footer>
  );
}
