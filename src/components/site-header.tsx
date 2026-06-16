import Link from "next/link";
import { getSession } from "@/lib/auth";

export async function SiteHeader() {
  const session = await getSession();

  return (
    <header className="shell py-6">
      <div className="flex items-center justify-between rounded-full border border-white/80 bg-white/80 px-5 py-3 shadow-card backdrop-blur">
        <Link href="/" className="font-[family-name:var(--font-heading)] text-xl font-bold">
          EtherTickets
        </Link>
        <nav className="flex items-center gap-3 text-sm font-medium">
          <Link href="/eventos" className="text-ink/70 hover:text-ink">
            Eventos
          </Link>
          <Link href="/validator" className="text-ink/70 hover:text-ink">
            Validador
          </Link>
          {session ? (
            <Link href="/admin" className="btn-secondary py-2">
              Panel
            </Link>
          ) : (
            <Link href="/login" className="btn-primary py-2">
              Ingresar
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
