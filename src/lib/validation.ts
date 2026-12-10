import { z } from "zod";
import { CATEGORIES } from "@/types";

type T = (key: string) => string;

export function buildLoginSchema(t: T) {
  return z.object({
    email: z.string().trim().min(1, t("errors.required")).email(t("errors.invalidEmail")),
    password: z.string().min(6, t("errors.passwordShort")),
  });
}

export function buildRegisterSchema(t: T) {
  return z.object({
    full_name: z
      .string()
      .trim()
      .min(2, t("errors.nameShort"))
      .max(120, t("errors.nameLong")),
    email: z.string().trim().min(1, t("errors.required")).email(t("errors.invalidEmail")),
    password: z.string().min(6, t("errors.passwordShort")),
    role: z.enum(["client", "professional"]),
  });
}

export function buildRequestSchema(t: T) {
  return z
    .object({
      title: z
        .string()
        .trim()
        .min(6, t("errors.titleShort"))
        .max(140, t("errors.titleLong")),
      description: z
        .string()
        .trim()
        .min(20, t("errors.descriptionShort"))
        .max(4000, t("errors.descriptionLong")),
      category: z.enum(CATEGORIES),
      budget_min: z.string().optional(),
      budget_max: z.string().optional(),
    })
    .refine(
      (data) => {
        if (!data.budget_min || !data.budget_max) return true;
        return Number(data.budget_max) >= Number(data.budget_min);
      },
      { message: t("errors.budgetRange"), path: ["budget_max"] },
    )
    .refine(
      (data) =>
        (!data.budget_min || Number(data.budget_min) >= 0) &&
        (!data.budget_max || Number(data.budget_max) >= 0),
      { message: t("errors.budgetNegative"), path: ["budget_min"] },
    );
}

export function buildQuoteSchema(t: T) {
  return z.object({
    price: z
      .string()
      .trim()
      .min(1, t("errors.required"))
      .refine((v) => !Number.isNaN(Number(v)) && Number(v) > 0, t("errors.priceInvalid")),
    delivery_time: z
      .string()
      .trim()
      .min(1, t("errors.required"))
      .refine((v) => {
        const n = Number(v);
        return Number.isInteger(n) && n >= 1 && n <= 365;
      }, t("errors.deliveryInvalid")),
    description: z
      .string()
      .trim()
      .min(20, t("errors.proposalShort"))
      .max(2000, t("errors.proposalLong")),
  });
}

export function buildProfileSchema(t: T) {
  return z.object({
    full_name: z
      .string()
      .trim()
      .min(2, t("errors.nameShort"))
      .max(120, t("errors.nameLong")),
    bio: z.string().trim().max(600, t("errors.bioLong")).optional(),
    location: z.string().trim().max(120, t("errors.locationLong")).optional(),
  });
}

export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "errors.generic";
}
