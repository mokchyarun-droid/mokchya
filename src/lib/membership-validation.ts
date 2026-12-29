export const membershipPhonePattern = "(97|98)[0-9]{8}";

export function isMembershipPhone(value: unknown): value is string {
  return typeof value === "string" && /^(97|98)[0-9]{8}$/.test(value);
}

export function isMemberAge(value: unknown): boolean {
  const age = Number(value);
  return value != null && value !== "" && Number.isInteger(age) && age > 15 && age <= 60;
}

export function nepalToday(): string {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(new Date()).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}
