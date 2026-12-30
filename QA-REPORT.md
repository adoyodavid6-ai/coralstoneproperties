# QA report: Stages 2 to 6

30 December 2026. Tested on a production build running locally in Chromium, against a stand-in for Supabase holding test data only. No live database, real email or real payment was used.

## Results

| Area | Result | Evidence |
| --- | --- | --- |
| Type-check, lint, unit tests, build | Pass | 0 lint errors (11 before Stage 1), 91 of 91 tests |
| Listing cards visible at 375, 768, 1040 and 1440 px | Pass | Direct load, link from home, back, refresh mid-page, scrolling: no hidden card |
| Cards with JavaScript off | Pass | All 9 search cards and 10 home cards visible |
| Suggested searches | Pass | All 5 suggestions returned listings |
| Rental page wording | Pass | No buying terms on the test rental |
| Area guide links | Pass | Each link carries its own area |
| Chat button | Pass | 371 scroll positions on 7 pages at 4 widths: no button or field covered. Once it touched 8% of a whole-card link |
| Sideways scrolling | Pass | None at 375 or 1280 px |
| Titles, descriptions, canonicals, one H1 | Pass | 31 indexable pages, all unique. Filtered searches are noindex |
| Share picture | Pass | JPEG, 1200×630, about 100 KB. Falls back to the branded card |
| Contact, report, valuation, newsletter forms | Pass | Valid entries saved. Bad email refused. With no delivery set up, the visitor is told to email |
| Enquire, viewing, reserve, offer | Pass | Each saved as its own request |
| Sign-up, sign-in, password reset | Pass | Wrong password, mismatched passwords and missing link all handled |
| Listing form and photos | Pass | 6 photos uploaded and reordered, a non-image refused, 2.6 MB reduced to 0.37 MB, hidden data removed |
| Publish and take down | Pass | 4 photos refused, 5 published, page and search showed it, take-down gave "not found" |
| Admin screens without the password | Pass | Refused |
| Accessibility (axe, WCAG 2.1 AA) | Pass after fixes | 33 pages at 375 and 1280 px. One last label on About was fixed after the scan |
| Keyboard | Pass after fixes | Skip link first, pop-ups hold and return focus, header search now shows a ring |
| Proposed photo rule (SQL) | Pass | On a local database: refuses 0 and 4 photos, accepts 5, runs twice safely |

## Speed (Lighthouse mobile, local)

| Page | Performance | Accessibility | LCP | CLS |
| --- | --- | --- | --- | --- |
| Home (as it is now, no listings) | 98 | 100 | 2.3 s | 0 |
| Search | 97 | 100 | 2.5 s with listings, 0.6 s without | 0 |
| Property | 99 | 100 | 1.9 s | 0 |
| Pricing | 100 | 100 | 0.9 s | 0 |

Home with listings measured 3.3 s before the hero photo was made smaller, and has not been measured since. Search with listings sits right at the 2.5 s target. Measure both again on the live site.

## Not tested

| What | Why | Severity if it fails |
| --- | --- | --- |
| Firefox and Safari | Not available here | High |
| Real email delivery and the reset link in a real inbox | Needs the live mail account | High |
| Paystack, M-Pesa and bank payments in test mode | Needs test keys | High |
| Live Supabase storage and access rules | No access to the live database | High |
| The preview inside WhatsApp itself | Only the picture and tags were checked | Low |
| Contact and WhatsApp links on a phone | No confirmed numbers yet. The link builder has tests | Medium |

Open problems are in `BACKLOG.md`.
