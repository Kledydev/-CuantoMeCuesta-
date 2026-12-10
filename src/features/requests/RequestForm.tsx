"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/i18n/provider";
import { buildRequestSchema, firstIssue } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { CATEGORIES, type Category } from "@/types";
import { errorKey } from "@/lib/utils";

export function RequestForm() {
  const { t } = useI18n();
  const router = useRouter();
  const [values, setValues] = useState({
    title: "",
    description: "",
    category: "web" as Category,
    budget_min: "",
    budget_max: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    const parsed = buildRequestSchema(t).safeParse(values);
    if (!parsed.success) {
      setErrors({ [parsed.error.issues[0].path[0] as string]: firstIssue(parsed.error) });
      return;
    }
    setErrors({});
    setLoading(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setFormError(t("errors.session"));
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("service_requests")
      .insert({
        client_id: user.id,
        title: parsed.data.title,
        description: parsed.data.description,
        category: parsed.data.category,
        budget_min: parsed.data.budget_min ? Number(parsed.data.budget_min) : null,
        budget_max: parsed.data.budget_max ? Number(parsed.data.budget_max) : null,
      })
      .select("id")
      .single();

    if (error || !data) {
      setFormError(t(errorKey(error?.message)));
      setLoading(false);
      return;
    }

    router.push(`/requests/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-5 p-6" noValidate>
      <Field label={t("requests.fTitle")} htmlFor="title" error={errors.title}>
        <Input
          id="title"
          placeholder={t("requests.fTitlePlaceholder")}
          value={values.title}
          maxLength={140}
          invalid={Boolean(errors.title)}
          onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
        />
      </Field>

      <Field
        label={t("requests.fDescription")}
        htmlFor="description"
        error={errors.description}
      >
        <Textarea
          id="description"
          placeholder={t("requests.fDescriptionPlaceholder")}
          value={values.description}
          maxLength={4000}
          invalid={Boolean(errors.description)}
          onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
        />
      </Field>

      <Field label={t("requests.fCategory")} htmlFor="category" error={errors.category}>
        <Select
          id="category"
          value={values.category}
          onChange={(e) =>
            setValues((v) => ({ ...v, category: e.target.value as Category }))
          }
        >
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {t(`categories.${category}`)}
            </option>
          ))}
        </Select>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label={`${t("requests.fBudgetMin")} (${t("common.optional")})`}
          htmlFor="budget_min"
          error={errors.budget_min}
        >
          <Input
            id="budget_min"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            placeholder="100"
            value={values.budget_min}
            invalid={Boolean(errors.budget_min)}
            onChange={(e) => setValues((v) => ({ ...v, budget_min: e.target.value }))}
          />
        </Field>
        <Field
          label={`${t("requests.fBudgetMax")} (${t("common.optional")})`}
          htmlFor="budget_max"
          error={errors.budget_max}
        >
          <Input
            id="budget_max"
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            placeholder="1000"
            value={values.budget_max}
            invalid={Boolean(errors.budget_max)}
            onChange={(e) => setValues((v) => ({ ...v, budget_max: e.target.value }))}
          />
        </Field>
      </div>
      <p className="-mt-2 text-xs text-slate-500">{t("requests.fBudgetHint")}</p>

      {formError && (
        <p className="rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-600">
          {formError}
        </p>
      )}

      <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">
        {loading ? t("requests.submitting") : t("requests.submit")}
        {!loading && <Send className="size-4" />}
      </Button>
    </form>
  );
}
