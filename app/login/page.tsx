import { redirect } from 'next/navigation';
import { signInPath } from '@/lib/auth/navigation';
export default async function Login({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<never> {
  const params = await searchParams;
  redirect(signInPath(params.returnTo));
}
