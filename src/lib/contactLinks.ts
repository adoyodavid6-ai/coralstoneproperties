import { LEGAL } from "@/lib/legal";

/** Digits only, for links. Returns null unless it looks like an international number. */
function digits(number: string | null): string | null {
  const d = (number ?? "").replace(/\D/g, "");
  return d.length >= 10 && d.length <= 15 ? d : null;
}

export function telHref(number: string | null): string | null {
  const d = digits(number);
  return d && `tel:+${d}`;
}

/** A WhatsApp chat link that opens with a short message already typed. */
export function whatsappHref(number: string | null, about?: string): string | null {
  const d = digits(number);
  if (!d) return null;
  const text = about
    ? `Hello CoralStones, I'd like to know more about "${about}".`
    : "Hello CoralStones, I have a question about a property.";
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
}

export function hasOfficeContacts(): boolean {
  return Boolean(telHref(LEGAL.phone) || whatsappHref(LEGAL.whatsapp) || LEGAL.address);
}
