import { LEGAL } from "@/lib/legal";
import { telHref, whatsappHref } from "@/lib/contactLinks";

/** Phone, WhatsApp and office address. Shows only what is confirmed in legal.ts. */
export function OfficeContacts({
  about,
  className,
  linkClassName,
  withAddress = true,
}: {
  /** Listing title to mention in the pre-filled WhatsApp message. */
  about?: string;
  className?: string;
  linkClassName?: string;
  withAddress?: boolean;
}) {
  const tel = telHref(LEGAL.phone);
  const whatsapp = whatsappHref(LEGAL.whatsapp, about);
  const address = withAddress ? LEGAL.address : null;
  if (!tel && !whatsapp && !address) return null;

  return (
    <ul className={className}>
      {tel && (
        <li>
          Call <a href={tel} className={linkClassName}>{LEGAL.phone}</a>
        </li>
      )}
      {whatsapp && (
        <li>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={linkClassName}>
            Chat on WhatsApp
          </a>
        </li>
      )}
      {address && <li>{address}</li>}
    </ul>
  );
}
