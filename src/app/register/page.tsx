import Link from "next/link";
import { AuthShell } from "@/features/auth/AuthShell";
import { RegisterForm } from "@/features/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthShell
      title="Crea tu cuenta"
      subtitle="Elige cómo quieres usar ¿CuántoMeCuesta?"
      footer={
        <>
          <span className="text-slate-500">¿Ya tienes cuenta? </span>
          <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
            Inicia sesión
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
