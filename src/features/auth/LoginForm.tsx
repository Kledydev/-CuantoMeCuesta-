"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/i18n/provider";
import { buildLoginSchema, firstIssue } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { errorKey } from "@/lib/utils";

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const { t } = useI18n();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    const parsed = buildLoginSchema(t).safeParse(values);
    if (!parsed.success) {
      setErrors({ [parsed.error.issues[0].path[0] as string]: firstIssue(parsed.error) });
      return;
    }
    setErrors({});
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      setFormError(t(errorKey(error.message)));
      setLoading(false);
      return;
    }

    router.replace(next && next.startsWith("/") ? next : "/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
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
          autoComplete="current-password"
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
        {loading ? t("common.loading") : t("auth.submitLogin")}
        {!loading && <LogIn className="size-4" />}
      </Button>
    </form>
  );
}
