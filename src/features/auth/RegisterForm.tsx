"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, UserPlus, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/i18n/provider";
import { buildRegisterSchema, firstIssue } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { errorKey, cn } from "@/lib/utils";
import type { Role } from "@/types";

export function RegisterForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [values, setValues] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "client" as Role,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const roles = [
    {
      value: "client" as Role,
      icon: Users,
      title: "auth.roleClient",
      desc: "auth.roleClientDesc",
    },
    {
      value: "professional" as Role,
      icon: Briefcase,
      title: "auth.roleProfessional",
      desc: "auth.roleProfessionalDesc",
    },
  ];

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    const parsed = buildRegisterSchema(t).safeParse(values);
    if (!parsed.success) {
      const path = parsed.error.issues[0].path[0] as string;
      setErrors({ [path]: firstIssue(parsed.error) });
      return;
    }
    setErrors({});
    setLoading(true);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { full_name: parsed.data.full_name, role: parsed.data.role },
      },
    });

    if (error) {
      setFormError(t(errorKey(error.message)));
      setLoading(false);
      return;
    }

    if (data.session) {
      router.replace("/dashboard");
      router.refresh();
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5 text-sm text-emerald-800">
        <p className="font-semibold">{t("auth.registerSuccess")}</p>
        <Button
          variant="secondary"
          size="sm"
          className="mt-4"
          onClick={() => router.push("/login")}
        >
          {t("auth.toLogin")}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div>
        <p className="text-sm font-medium text-slate-700">{t("auth.roleQuestion")}</p>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {roles.map((role) => {
            const active = values.role === role.value;
            return (
              <button
                key={role.value}
                type="button"
                onClick={() => setValues((v) => ({ ...v, role: role.value }))}
                aria-pressed={active}
                className={cn(
                  "rounded-xl border p-3.5 text-left transition focus-ring",
                  active
                    ? "border-brand-500 bg-brand-50/60 ring-1 ring-brand-500/30"
                    : "border-slate-200 bg-white hover:border-slate-300",
                )}
              >
                <role.icon
                  className={cn("size-5", active ? "text-brand-600" : "text-slate-400")}
                />
                <p className="mt-2 text-sm font-semibold text-slate-900">{t(role.title)}</p>
                <p className="mt-0.5 text-xs leading-snug text-slate-500">{t(role.desc)}</p>
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-xs text-slate-400">{t("auth.roleLocked")}</p>
      </div>

      <Field label={t("common.fullName")} htmlFor="full_name" error={errors.full_name}>
        <Input
          id="full_name"
          autoComplete="name"
          placeholder="María Zambrano"
          value={values.full_name}
          invalid={Boolean(errors.full_name)}
          onChange={(e) => setValues((v) => ({ ...v, full_name: e.target.value }))}
        />
      </Field>

      <Field label={t("common.email")} htmlFor="email" error={errors.email}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="tu@correo.com"
          value={values.email}
          invalid={Boolean(errors.email)}
          onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
        />
      </Field>

      <Field
        label={t("common.password")}
        htmlFor="password"
        error={errors.password}
        hint={t("auth.passwordHint")}
      >
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={values.password}
          invalid={Boolean(errors.password)}
          onChange={(e) => setValues((v) => ({ ...v, password: e.target.value }))}
        />
      </Field>

      {formError && (
        <p className="rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-600">
          {formError}
        </p>
      )}

      <Button type="submit" className="w-full" size="lg" disabled={loading}>
        {loading ? t("common.loading") : t("auth.submitRegister")}
        {!loading && <UserPlus className="size-4" />}
      </Button>
    </form>
  );
}
