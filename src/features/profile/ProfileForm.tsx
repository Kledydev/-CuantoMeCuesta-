"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Mail, MapPin, ShieldCheck } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { formatDate } from "@/i18n";
import { createClient } from "@/lib/supabase/client";
import { buildProfileSchema, firstIssue } from "@/lib/validation";
import { PageHeader } from "@/components/ui/StatCard";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { errorKey } from "@/lib/utils";
import type { Profile } from "@/types";

export function ProfileForm({
  profile,
  email,
}: {
  profile: Profile;
  email: string | null;
}) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [values, setValues] = useState({
    full_name: profile.full_name,
    bio: profile.bio ?? "",
    location: profile.location ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    setSaved(false);

    const parsed = buildProfileSchema(t).safeParse(values);
    if (!parsed.success) {
      setErrors({ [parsed.error.issues[0].path[0] as string]: firstIssue(parsed.error) });
      return;
    }
    setErrors({});
    setLoading(true);

    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: parsed.data.full_name,
        bio: parsed.data.bio || null,
        location: parsed.data.location || null,
      })
      .eq("id", profile.id);

    setLoading(false);
    if (error) {
      setFormError(t(errorKey(error.message)));
      return;
    }

    setSaved(true);
    router.refresh();
  }

  return (
    <div>
      <PageHeader title={t("profile.title")} subtitle={t("profile.subtitle")} />

      <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="card h-fit p-6">
          <div className="flex items-center gap-3">
            <Avatar
              name={profile.full_name}
              src={profile.avatar_url}
              size={56}
            />
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-slate-900">
                {profile.full_name}
              </p>
              <Badge tone={profile.role === "professional" ? "blue" : "slate"}>
                {t(`common.${profile.role}`)}
              </Badge>
            </div>
          </div>

          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex items-center gap-2 text-slate-600">
              <Mail className="size-4 text-slate-400" />
              <dt className="sr-only">{t("profile.emailLabel")}</dt>
              <dd className="truncate">{email ?? "—"}</dd>
            </div>
            {profile.location && (
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin className="size-4 text-slate-400" />
                <dd className="truncate">{profile.location}</dd>
              </div>
            )}
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="size-4 text-slate-400" />
              {t("profile.memberSince")} {formatDate(profile.created_at, locale)}
            </div>
          </dl>

          <p className="mt-5 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500">
            {t("auth.roleLocked")}
          </p>
        </div>

        <form onSubmit={onSubmit} className="card space-y-5 p-6" noValidate>
          <Field label={t("profile.name")} htmlFor="full_name" error={errors.full_name}>
            <Input
              id="full_name"
              value={values.full_name}
              invalid={Boolean(errors.full_name)}
              onChange={(e) => setValues((v) => ({ ...v, full_name: e.target.value }))}
            />
          </Field>

          <Field label={t("profile.bio")} htmlFor="bio" error={errors.bio}>
            <Textarea
              id="bio"
              placeholder={t("profile.bioPlaceholder")}
              value={values.bio}
              maxLength={600}
              invalid={Boolean(errors.bio)}
              className="min-h-32"
              onChange={(e) => setValues((v) => ({ ...v, bio: e.target.value }))}
            />
          </Field>

          <Field label={t("profile.location")} htmlFor="location" error={errors.location}>
            <Input
              id="location"
              placeholder={t("profile.locationPlaceholder")}
              value={values.location}
              maxLength={120}
              invalid={Boolean(errors.location)}
              onChange={(e) => setValues((v) => ({ ...v, location: e.target.value }))}
            />
          </Field>

          {formError && (
            <p className="rounded-xl border border-red-100 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-600">
              {formError}
            </p>
          )}

          {saved && (
            <p className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-100 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-700">
              <Check className="size-4" />
              {t("profile.saved")}
            </p>
          )}

          <Button type="submit" disabled={loading} size="lg">
            {loading ? t("common.saving") : t("common.save")}
          </Button>
        </form>
      </div>
    </div>
  );
}
