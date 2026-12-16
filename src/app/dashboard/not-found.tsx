import Link from "next/link";
import { FileSearch } from "lucide-react";

export default function DashboardNotFound() {
  return (
    <div className="card mx-auto mt-10 max-w-md text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
        <FileSearch className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="text-xl font-bold text-slate-900 dark:text-white">Análise não encontrada</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Essa análise não existe ou não pertence à sua conta.
      </p>
      <Link href="/dashboard" className="btn-primary mt-5">
        Voltar ao painel
      </Link>
    </div>
  );
}
