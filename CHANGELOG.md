# Changelog

Corrections masterplan. Each entry names its stage.

## Organic search growth (after the masterplan)

- **Links search engines can follow:** the footer only put one of its four link lists in the page, so guides, mortgage, diaspora, verification and other pages had almost no links to them. All four are now in the page. It looks the same.
- **Property guides:** nine guides at `/guides`, on buying, title searches, costs, foreign buyers, power of attorney, selling and tax on rent. Each lists its sources and the date they were checked.
- **Off-plan and developers:** two more guides, one for off-plan buyers and one for developers. The projects and diaspora pages now speak to buyers of Kenyan property anywhere in the world, and no longer suggest listings across East Africa.
- **Area pages:** pages such as "Apartments to rent in Kilimani" appear at `/kenya/...` by themselves once three real listings match, and disappear when fewer do.
- **Corrections:** the diaspora page said foreigners can own apartments outright and that an apostille makes a power of attorney valid. The conveyancer page understated legal fees.
- **Clearer titles** on pricing, listing, valuation, scams and diaspora pages.
- **Search engine tools:** ownership tags for Google and Bing (`GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`), social profiles in the site data, and an instant notice to Bing and others when a listing goes live.

## Stage 1: Truth and trust

- **Sample listings (1.1):** a listing now appears only if it is active and has a completed basic review on record. That hides every sample on the home page, search, projects, similar homes, compare, chat, sitemap and structured data. An honest launch message with *List a property* and *Notify me* shows instead. The sample database file now loads drafts with no badges or figures. Bookings are refused for listings that aren't live.
- **Dates (1.2):** ages use the real date, by Nairobi calendar day. "New" expires after 14 days. Tests added.
- **Badges (1.3):** badges come only from completed verification records, with "Checked on [date]" in the tooltip. *Listing verified* also needs at least one approved photo, and *Title verified* needs a recorded title search. The admin console can no longer switch badges on. The new table is proposed in `supabase/migrations/20261230_verification_records.sql` and has not been applied. Tests added.
- **Figures (1.4):** removed views, saves, deals closed, response times, neighbourhood scores and the "Most viewed" sort. None came from real events.
- **Wording (1.5):** every listing gets a free basic review, shown as "Reviewed". Paid checks add verified badges. Copy now says this throughout, and the "moat" lines are gone.
- **List a property:** the free review is the default, and a paid check is optional. The photo box that did nothing is replaced by a note that the team will ask for photos.
- **Legal pages:** company number, KRA PIN, ODPC number, address and phone stay hidden until confirmed.

## Stage 2: Reliability and search

- **Blank cards (2.1):** content is visible from the start, with or without JavaScript. Scroll animation only plays on top, and respects reduced motion.
- **Nearby search (2.2):** "near [place]" works, and Nairobi searches include Kiambu, Machakos and Kajiado. Only searches with results are suggested. An empty search offers the closest matches, ways to relax it, and *Save this search*. Tests added.
- **Empty categories (2.3):** each shows a short message with *Notify me* and related categories.
- **Right wording (2.4):** sales, rentals, short stays and venues each have their own headings and document lists. Each area guide opens its own area.

## Stage 3: Contact and credibility

- Phone, WhatsApp, office and registration details have places in the footer, Contact, About and listing pages. Each appears once it is filled in in `src/lib/legal.ts`. Calls and WhatsApp open in one tap, with a short message ready.
- Social icons without a link are hidden instead of saying "coming soon".
- The chat button moves off any control it would cover.
- Small coral text uses a deeper coral, and text over photos is stronger, to meet WCAG AA. The brand coral stays on buttons and accents.

## Stage 4: Search engines and sharing

- Every public page has its own title, description, canonical address and share title. The brand name is "CoralStones Properties" throughout, added once.
- Search: the plain page and category pages can be indexed. Filtered and typed searches, and empty categories, can't.
- Listings use `RealEstateListing` data with the area and county the right way round, plus breadcrumbs. The site has `Organization` data.
- Sharing a listing shows its lead photo at 1200×630, or the branded card. The card's old "verified platform" wording is corrected.
- The sitemap uses real dates.

## Stage 5: Testing and fixes

- Added password reset, which didn't exist.
- Form fields have linked labels. Pop-ups keep keyboard focus, close with Escape and return focus.
- "Report this listing" opens the report form with the listing filled in.
- A form no longer says "sent" when no delivery is set up.
- Buyer documents over 1 MB were refused by the server. The limit is now 4 MB, and the page says so.
- The home page loads hero photos one at a time instead of all twelve.
- Every admin action checks the admin password itself.
- Results are in `QA-REPORT.md`.

## Stage 6: Real listings

- The listing form takes photos: shrunk before upload, reordered, described, and cleaned of hidden location data. The lister confirms they may list the property.
- New admin **Submissions** screen to review a property, record the basic review and publish it, or take it down.
- A listing needs five real photos to go live. The screen, the importer, the site and a proposed database check all enforce it (`supabase/migrations/20261231_listing_photos.sql`, not applied).
- `LISTING-ONBOARDING.md` explains the process on one page.
