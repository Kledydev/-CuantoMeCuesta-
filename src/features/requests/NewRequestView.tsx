"use client";

import { PageHeader } from "@/components/ui/StatCard";
import { RequestForm } from "@/features/requests/RequestForm";
import { useI18n } from "@/i18n/provider";

export function NewRequestView() {
  const { t } = useI18n();
  return (
    <div>
      <PageHeader title={t("requests.newTitle")} subtitle={t("requests.newSubtitle")} />
      <RequestForm />
    </div>
  );
}
