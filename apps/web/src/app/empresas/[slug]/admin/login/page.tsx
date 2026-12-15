import { notFound } from 'next/navigation';
import { LoginForm } from '@/components/login-form';
import { companyBySlug } from '@/lib/companies';

type Props = PageProps<'/empresas/[slug]/admin/login'>;

export async function generateMetadata({ params }: Props) {
  const company = companyBySlug((await params).slug);
  if (!company) return { title: 'Página não encontrada' };
  return { title: `Entrar · ${company.name}` };
}

export default async function LoginPage({ params, searchParams }: Props) {
  const company = companyBySlug((await params).slug);
  if (!company) notFound();

  const { aviso } = await searchParams;
  let notice = '';
  if (aviso === 'acesso') notice = 'Entre com uma conta autorizada a administrar esta empresa.';
  if (aviso === 'conexao') notice = 'Não foi possível consultar sua sessão. Tente novamente.';

  return <LoginForm slug={company.slug} name={company.name} notice={notice} />;
}
