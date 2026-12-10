"use client";

import { useI18n } from "@/i18n/provider";
import { Badge, type Tone } from "@/components/ui/Badge";
import type { QuoteStatus, RequestStatus } from "@/types";

const requestTones: Record<RequestStatus, Tone> = {
  open: "green",
  in_progress: "blue",
  completed: "slate",
  cancelled: "red",
};

const quoteTones: Record<QuoteStatus, Tone> = {
  pending: "amber",
  accepted: "green",
  rejected: "slate",
};

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  const { t } = useI18n();
  return <Badge tone={requestTones[status]}>{t(`common.${status}`)}</Badge>;
}

export function QuoteStatusBadge({ status }: { status: QuoteStatus }) {
  const { t } = useI18n();
  return <Badge tone={quoteTones[status]}>{t(`quotes.${status}`)}</Badge>;
}
