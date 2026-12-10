"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/i18n/provider";
import { buildQuoteSchema, firstIssue } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { errorKey } from "@/lib/utils";
import type { Quote } from "@/types";

export function QuoteForm({
  requestId,
  existing,
}: {
  requestId: string;
  existing?: Quote | null;
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [values, setValues] = useState({
    price: existing ? String(existing.price) : "",
    delivery_time: existing ? String(existing.delivery_time) : "",
    description: existing?.description ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    const parsed = buildQuoteSchema(t).safeParse(values);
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

    const payload = {
      price: Number(parsed.data.price),
      delivery_time: Number(parsed.data.delivery_time),
      description: parsed.data.description,
    };

    const { error } = existing
      ? await supabase.from("quotes").update(payload).eq("id", existing.id)
      : await supabase.from("quotes").insert({
          ...payload,
          request_id: requestId,
          professional_id: user.id,
        });

    if (error) {
      setFormError(t(errorKey(error.message)));
      setLoading(false);
      return;
    }

    router.refresh();
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("quotes.priceField")} htmlFor="price" error={errors.price}>
          <Input
            id="price"
            type="number"
            min="1"
            step="0.01"
            inputMode="decimal"
            placeholder="450"
            value={values.price}
            invalid={Boolean(errors.price)}
            onChange={(e) => setValues((v) => ({ ...v, price: e.target.value }))}
          />
        </Field>
        <Field
          label={t("quotes.deliveryField")}
          htmlFor="delivery_time"
          error={errors.delivery_time}
        >
          <Input
            id="delivery_time"
            type="number"
            min="1"
            max="365"
            inputMode="numeric"
            placeholder="3"
            value={values.delivery_time}
            invalid={Boolean(errors.delivery_time)}
            onChange={(e) => setValues((v) => ({ ...v, delivery_time: e.target.value }))}
          />
        </Field>
      </div>

      <Field
        label={t("quotes.proposalField")}
        htmlFor="description"
        error={errors.description}
      >
        <Textarea
          id="description"
          placeholder={t("quotes.proposalPlaceholder")}
          value={values.description}
          invalid={Boolean(errors.description)}
          onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
        />
      </Field>

      {formError && (
        <p className="rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-600">
          {formError}
        </p>
      )}

      <Button type="submit" size="lg" disabled={loading} className="w-full sm:w-auto">
        {loading
          ? t("common.loading")
          : existing
            ? t("quotes.updateQuote")
            : t("quotes.submitQuote")}
        {!loading && <Send className="size-4" />}
      </Button>
    </form>
  );
}
