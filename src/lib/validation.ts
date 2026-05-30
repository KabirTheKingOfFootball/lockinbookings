export function normalizeIndianMobile(value: string) {
  const compact = value.replace(/[\s-]/g, "");
  const withoutPlus = compact.startsWith("+") ? compact.slice(1) : compact;

  if (withoutPlus.length === 12 && withoutPlus.startsWith("91")) {
    return withoutPlus.slice(2);
  }

  return withoutPlus;
}

export function isValidIndianMobile(value: string) {
  const phone = normalizeIndianMobile(value);

  if (!/^[6-9]\d{9}$/.test(phone)) return false;
  if (/^(\d)\1{9}$/.test(phone)) return false;

  return true;
}

export const indianMobileError = "Enter a valid Indian mobile number.";
