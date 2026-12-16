"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Sessão encerrada.");
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="btn-ghost btn-sm text-slate-600 hover:text-danger-600 dark:text-slate-300 dark:hover:text-danger-500"
    >
      Sair
    </button>
  );
}
