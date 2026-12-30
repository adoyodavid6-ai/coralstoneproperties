# Backlog

Ideas and problems found along the way that are outside the current stage.

## Proposals waiting for a decision

- **Land under Commercial (from 2.3).** A plot appears under Commercial only if the owner says it has commercial use and the review confirms it, through a new "commercial use" field. Never guess it from the title.

## Problems

- The SACCO page says groups can "pool deposits on CoralStones" and that the team negotiates block rates. Confirm that both services exist. Holding other people's deposits may need a licence.
- The cost panel on listings estimates legal fees at 1.5% of the price. The legal minimum is 2% of the first KSh 5 million, then 1.5%, plus VAT (`src/lib/market.ts`).
- Property guides quote fees and tax rates that change, usually each July. Recheck `src/lib/guides.ts` after every Finance Act, and move the `updated` date.
- Admin console: the Listings, Agents and Settings screens still save only in the browser. Use Submissions to publish.
- The admin bookings screen still mentions Flutterwave, but payments use Paystack.
- Paid badges (listing, title, agent) have no recording screen yet. Add their records in Supabase.
- Agent plans on the pricing page advertise a CRM and boosts. Confirm that each feature exists.
- The verification page promises site visits, 90-day probation and similar steps. Confirm that each one is really done.
- "Popular" on a paid check in the listing form has no figures behind it.
- `public/media/fondly-gap-completion-prompt.md` is a working note that anyone can open on the live site.
- Uploaded photos from forms that were never submitted stay in the private bucket. Clear them out now and then.
