# Changelog

Corrections masterplan. Each entry names its stage.

## Stage 1: Truth and trust

- **Sample listings (1.1):** a listing now appears only if it is active and has a completed basic review on record. That hides every sample on the home page, search, projects, similar homes, compare, chat, sitemap and structured data. An honest launch message with *List a property* and *Notify me* shows instead. The sample database file now loads drafts with no badges or figures. Bookings are refused for listings that aren't live.
- **Dates (1.2):** ages use the real date, by Nairobi calendar day. "New" expires after 14 days. Tests added.
- **Badges (1.3):** badges come only from completed verification records, with "Checked on [date]" in the tooltip. *Listing verified* also needs at least one approved photo, and *Title verified* needs a recorded title search. The admin console can no longer switch badges on. The new table is proposed in `supabase/migrations/20261230_verification_records.sql` and has not been applied. Tests added.
- **Figures (1.4):** removed views, saves, deals closed, response times, neighbourhood scores and the "Most viewed" sort. None came from real events.
- **Wording (1.5):** every listing gets a free basic review, shown as "Reviewed". Paid checks add verified badges. Copy now says this throughout, and the "moat" lines are gone.
- **List a property:** the free review is the default, and a paid check is optional. The photo box that did nothing is replaced by a note that the team will ask for photos.
- **Legal pages:** company number, KRA PIN, ODPC number, address and phone stay hidden until confirmed.
