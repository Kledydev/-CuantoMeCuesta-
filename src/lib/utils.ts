export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function errorKey(message: string | undefined) {
  if (!message) return "errors.generic";
  if (/already registered|already exists|user already/i.test(message))
    return "errors.emailInUse";
  if (/invalid login credentials/i.test(message))
    return "errors.invalidCredentials";
  if (/password/i.test(message) && /weak|short/i.test(message))
    return "errors.weakPassword";
  if (/duplicate key|unique constraint/i.test(message)) return "errors.duplicateQuote";
  if (/row-level security|permission denied|not allowed|42501/i.test(message))
    return "errors.notAllowed";
  if (/fetch|network/i.test(message)) return "errors.network";
  return "errors.generic";
}
