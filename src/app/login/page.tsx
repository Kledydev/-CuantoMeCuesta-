import Link from "next/link";
import { AuthShell } from "@/features/auth/AuthShell";
import { LoginForm } from "@/features/auth/LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <AuthShell
      title="Bienvenido de vuelta"
      subtitle="Inicia sesión para gestionar tus solicitudes y cotizaciones."
      footer={
        <>
          <span className="text-slate-500">¿No tienes cuenta? </span>
          <Link href="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Regístrate
          </Link>
        </>
      }
    >
      <LoginForm next={next} />
    </AuthShell>
  );
}
