export const membershipPhonePattern = "(97|98)[0-9]{8}";

export function isMembershipPhone(value: unknown): value is string {
  return typeof value === "string" && /^(97|98)[0-9]{8}$/.test(value);
}
