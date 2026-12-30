/**
 * Legal identity for CoralStones Properties: one source of truth for the
 * Terms and Data Protection pages.
 *
 * A `null` value is unconfirmed and its row is hidden. Fill each one in with
 * the real, registered detail as soon as it is confirmed: several of these
 * disclosures are expected of a business trading in Kenya. The Contact page, footer,
 * About page and listing pages read the same values. Never put a
 * placeholder here, because anything other than `null` is shown publicly.
 */
type Legal = {
  entity: string;
  country: string;
  registrationNumber: string | null;
  kraPin: string | null;
  odpcRegistrationNumber: string | null;
  /** Full one-line registered office address. */
  address: string | null;
  /** With country code, e.g. "+254 7XX XXX XXX". */
  phone: string | null;
  /** WhatsApp number with country code. */
  whatsapp: string | null;
};

export const LEGAL: Legal = {
  entity: "CoralStones Properties Listings Limited",
  country: "Kenya",
  registrationNumber: null,
  kraPin: null,
  odpcRegistrationNumber: null,
  address: null,
  phone: null,
  whatsapp: null,
};
