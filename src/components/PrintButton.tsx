"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn-secondary btn-sm no-print">
      <Printer className="h-4 w-4" aria-hidden="true" />
      Imprimir / Salvar PDF
    </button>
  );
}
