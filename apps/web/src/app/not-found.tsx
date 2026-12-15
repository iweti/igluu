import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Página não encontrada' };

export default function NotFound() {
  return (
    <main className="site-container py-16">
      <h1 className="text-3xl font-bold">Página não encontrada</h1>
      <Link className="mt-4 inline-block underline" href="/agendamento">
        Acessar o agendamento
      </Link>
    </main>
  );
}
