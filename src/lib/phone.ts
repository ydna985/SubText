export function normalizePhone(phone: string) {
  return phone.replace(/[^\d+]/g, '').trim();
}

export function phoneToEmail(phone: string) {
  const normalized = normalizePhone(phone).replace(/\+/g, '');
  return `subtext-${normalized || 'guest'}@subtext.local`;
}

export function phoneToInitials(phone: string) {
  const digits = normalizePhone(phone).replace(/\D/g, '').slice(-2).padStart(2, '0');
  return digits;
}