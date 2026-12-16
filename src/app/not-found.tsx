import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="card mx-auto mt-12 max-w-md text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
        <FileQuestion className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="text-xl font-bold text-slate-900 dark:text-white">Página não encontrada</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        O endereço acessado não existe ou foi movido.
      </p>
      <Link href="/" className="btn-primary mt-5">
        Voltar ao início
      </Link>
    </div>
  );
}
