/**
 * Property guides: the pages that answer what people search for before they
 * look at listings. Every figure comes from a source listed on the page.
 * When a tax, fee or law changes, edit the guide AND move its `updated` date.
 */
export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  /** Numbered when `ordered`, otherwise bullets. */
  items?: string[];
  ordered?: boolean;
  table?: { head: string[]; rows: string[][] };
}

export interface Guide {
  slug: string;
  /** The page's H1 and browser title. */
  title: string;
  description: string;
  /** Short name for links and cards. */
  short: string;
  /** The direct answer, shown first. */
  answer: string;
  published: string;
  updated: string;
  sections: GuideSection[];
  sources: { label: string; url: string }[];
  related: string[];
  next: { label: string; href: string };
}

const CHECKED = "2026-12-31";

const SRC = {
  search: { label: "State Department for Lands: search certificate", url: "https://lands.go.ke/issuance-search-certificate" },
  transfer: { label: "State Department for Lands: land transfers", url: "https://lands.go.ke/land-transfers" },
  lcb: { label: "State Department for Lands: Land Control Board consent", url: "https://lands.go.ke/issuance-land-control-board-consent" },
  charter: { label: "State Department for Lands: service charter, 2025", url: "https://lands.go.ke/sites/default/files/2025-09/SDLPP%20Service%20Charter%20-%20Updated%202025_0.pdf" },
  lcAct: { label: "Land Control Act, Kenya Law", url: "https://new.kenyalaw.org/akn/ke/act/1967/34" },
  art65: { label: "Constitution of Kenya, Article 65", url: "https://klrc.go.ke/index.php/constitution-of-kenya/116-chapter-five-land-and-environment/117-part-1-land/232-65-landholding-by-non-citizens" },
  constitution: { label: "Constitution of Kenya, 2010 (full text)", url: "https://parliament.go.ke/sites/default/files/2017-05/The_Constitution_of_Kenya_2010.pdf" },
  fees: { label: "Advocates (Remuneration) Order, Kenya Law", url: "https://kenyalaw.org/akn/ke/act/ln/1962/64/eng@2022-12-31" },
  stamp: { label: "Kenya Revenue Authority: stamp duty", url: "https://kra.go.ke/helping-tax-payers/faqs/stamp-duty" },
  cgt: { label: "Kenya Revenue Authority: capital gains tax", url: "https://www.kra.go.ke/individual/filing-paying/types-of-taxes/capital-gains-tax" },
  mri: { label: "Kenya Revenue Authority: rental income brochure, 2026", url: "https://kra.go.ke/images/publications/MRI-Brochure-2026_compressed.pdf" },
  ey: { label: "EY: Kenya enacts Finance Act, 2026", url: "https://taxnews.ey.com/news/2026-1445-kenya-enacts-finance-act-2026" },
  costs: { label: "Peter Maina & Co Advocates: what it costs to buy, 2026", url: "https://pmlaw.co.ke/insights/cost-of-buying-land-in-kenya" },
  poa: { label: "Peter Maina & Co Advocates: power of attorney signed abroad, 2026", url: "https://pmlaw.co.ke/insights/power-of-attorney-kenya-from-abroad" },
  poa2: { label: "Mwangi Kiai Advocates: power of attorney in Kenya", url: "https://mwangikiai.com/practice-areas/power-of-attorney" },
  sectional: { label: "Sectional Properties Act, 2020, Kenya Law", url: "https://new.kenyalaw.org/akn/ke/act/2020/21/eng@2022-12-31" },
  ncaSearch: { label: "National Construction Authority: approved projects search", url: "https://www.nca.go.ke/approved-projects" },
  ncaReg: { label: "National Construction Authority: project registration", url: "https://www.nca.go.ke/project-registration" },
  offPlan: { label: "Peter Maina & Co Advocates: selling off-plan, 2026", url: "https://pmlaw.co.ke/insights/selling-off-plan-kenya-developer" },
  offPlanBuyer: { label: "MTM Advocates: buying off-plan", url: "https://mtmadvocates.com/insights/buying-off-plan-property-kenya" },
  controlled: { label: "Ben Manani & Co Advocates: foreigners and leasehold", url: "https://mananiadvocates.com/can-foreigners-own-land-in-kenya-leasehold-rules" },
};

export const GUIDES: Guide[] = [
  {
    slug: "how-to-buy-property-in-kenya",
    title: "How to buy property in Kenya, step by step",
    short: "How to buy property",
    description:
      "The eight steps to buying land, a house or an apartment in Kenya: title search, sale agreement, consents, stamp duty and registration.",
    answer:
      "Search the title before you pay anything, sign a sale agreement through your own advocate, get the consents and clearances, pay stamp duty, then register the transfer. The property is not yours until the register shows your name.",
    published: CHECKED,
    updated: CHECKED,
    sections: [
      {
        heading: "The eight steps",
        ordered: true,
        items: [
          "Search the title. An official search shows who owns the property and whether a loan, caution or restriction is registered against it.",
          "Visit the property. For land, have a licensed surveyor confirm that the beacons on the ground match the map, and ask the neighbours who owns it.",
          "Appoint your own advocate. Do not share the seller's advocate: one person cannot protect both sides.",
          "Sign a written sale agreement. A 10% deposit is customary. Ask for it to be held by an advocate until completion.",
          "Get the consents. Farm land usually needs Land Control Board consent. Leasehold land may need the lessor's consent. Ask whether a spouse must also agree to the sale.",
          "Collect the clearances. The seller shows that land rent and county rates are paid.",
          "Have the property valued and pay stamp duty.",
          "Register the transfer. Then run a second search and check that your name is on the register.",
        ],
      },
      {
        heading: "Farm land needs consent within six months",
        paragraphs: [
          "The Land Control Act says a sale of agricultural land in a land control area is void without the board's consent. The application must reach the board within six months of the agreement. Only the High Court can extend that time.",
          "Agricultural land broadly means land outside a municipality, township or market. Many plots sold on the edge of towns fall under it, so ask before you sign. The application costs KSh 3,000, and the Ministry's service charter allows 30 days for it.",
        ],
      },
      {
        heading: "Papers you will need",
        items: [
          "Your ID or passport, and your KRA PIN certificate",
          "Two passport-size photos",
          "The signed transfer and the original title",
          "The valuation report and the stamp duty receipt",
          "Any consent, and the rent clearance",
        ],
      },
      {
        heading: "When to walk away",
        items: [
          "The seller wants money before you have done a search.",
          "The name on the search is not the name on the seller's ID, and nobody can show you a registered power of attorney.",
          "You are told that a search, an advocate or a consent is not needed.",
          "The price only holds if you pay today.",
        ],
      },
    ],
    sources: [SRC.search, SRC.transfer, SRC.lcAct, SRC.lcb, SRC.charter, SRC.costs],
    related: ["title-deed-search-kenya", "cost-of-buying-property-in-kenya", "power-of-attorney-kenya-property"],
    next: { label: "See property for sale", href: "/search?intent=sale" },
  },
  {
    slug: "buying-off-plan-property-in-kenya",
    title: "How to buy off-plan property in Kenya safely",
    short: "Buying off-plan",
    description:
      "Kenya has no law that protects off-plan deposits. What to check on the developer, land and approvals, and what your sale agreement should say.",
    answer:
      "Check the land, the approvals and any bank loan before you pay, and have your own advocate agree where your money is held. No law in Kenya makes a developer keep off-plan deposits in a separate account, so your protection is what the sale agreement says.",
    published: CHECKED,
    updated: CHECKED,
    sections: [
      {
        heading: "What the developer must give you first",
        paragraphs: [
          "Section 43 of the Sectional Properties Act covers apartments and other units. The developer may not sell you a unit, or agree to, before handing over copies of these:",
        ],
        items: [
          "The purchase agreement",
          "The by-laws, or the proposed ones",
          "Any management or recreational agreement",
          "The title or lease of the land",
          "The sectional plan, or the proposed one",
          "Any loan secured on the property, or a written notice of its terms",
        ],
      },
      {
        heading: "Checks to make before you pay",
        ordered: true,
        items: [
          "Search the title of the land the project stands on. The owner should be the developer, or a landowner who has agreed in writing to the sales.",
          "Look for a charge, which is a bank's claim on the land. Ask for the bank's written undertaking to release your unit once you have paid for it.",
          "Ask for the county's development permission, the approved drawings and the environmental licence from NEMA. They should match the number of floors and units on sale.",
          "Look the project up on the National Construction Authority's approved-projects search. It names the developer, contractor, architect and engineer.",
          "Visit something the developer has finished, and speak to people who bought there.",
        ],
      },
      {
        heading: "What the sale agreement should settle",
        items: [
          "Where your money is held. Ask for an advocate's client account or a bank escrow account, not the developer's own account.",
          "When each instalment falls due. Tie it to a building stage that the project's architect has certified.",
          "The completion date, how far it can move, and what you are paid for delay",
          "Your refund, with interest, if the project is not finished",
          "The exact unit, its size and its finishes. A pool in the brochure counts only if it is in the agreement.",
          "When you get the title for your unit. Try to hold back the last payment until then.",
        ],
      },
      {
        heading: "A reservation form is not a sale",
        paragraphs: [
          "A contract for land can be enforced in court only if it is in writing, signed and witnessed. If you pay on a reservation form alone, the developer may owe you the money but not the home.",
          "A bill that would make developers keep 70% of buyers' money in a separate account has been in the Senate since 2023. It had not become law when we checked.",
        ],
      },
      {
        heading: "Buying off-plan from abroad",
        paragraphs: [
          "You can buy without travelling, through your own advocate and a registered power of attorney. Do not use the developer's advocate. Ask someone you trust to visit the site before each large payment.",
          "If you are not a Kenyan citizen, you can own the unit on a lease of up to 99 years. Ask how many years are left on the land's lease.",
        ],
      },
    ],
    sources: [SRC.sectional, SRC.ncaSearch, SRC.ncaReg, SRC.offPlan, SRC.offPlanBuyer, SRC.art65],
    related: ["cost-of-buying-property-in-kenya", "can-foreigners-buy-property-in-kenya", "power-of-attorney-kenya-property"],
    next: { label: "See developer projects", href: "/projects" },
  },
  {
    slug: "title-deed-search-kenya",
    title: "How to do a title deed search in Kenya",
    short: "Title deed search",
    description:
      "How to check who owns land in Kenya before you pay: where to apply, what it costs, what the search certificate shows and what it leaves out.",
    answer:
      "Apply to the land registry for an official search, online through Ardhisasa where that registry's records are on it, or at the registry that holds the title. The State Department for Lands lists the fee as KSh 1,000. The certificate names the registered owner and any claim against the property.",
    published: CHECKED,
    updated: CHECKED,
    sections: [
      {
        heading: "How to apply",
        ordered: true,
        items: [
          "Ask the seller for a copy of the title and note the title or parcel number exactly.",
          "Check whether the registry that holds the title is on Ardhisasa, the Ministry's online system. Coverage is still growing, so the registry can tell you.",
          "Fill in the application, with your ID and KRA PIN certificate.",
          "Pay the KSh 1,000 fee through an official channel, never to a person.",
          "Read the certificate against the seller's ID and the copy of the title. The service charter allows one day for it.",
        ],
      },
      {
        heading: "What the certificate shows",
        items: [
          "The registered owner",
          "The size and description of the property",
          "Whether it is freehold or leasehold",
          "Charges, such as a bank loan secured on it",
          "Cautions and restrictions, which can stop a transfer",
        ],
      },
      {
        heading: "What it does not show",
        paragraphs: ["A clean search is the start of your checks, not the end. It will not tell you:"],
        items: [
          "where the boundaries are on the ground, which needs a surveyor",
          "who is living on or farming the land, which needs a visit",
          "whether county rates are owed, which needs a clearance from the county",
          "whether the family or a court is in dispute over it, unless a caution is registered",
        ],
      },
      {
        heading: "Search twice",
        paragraphs: [
          "Search before you sign or pay a deposit, and again just before you pay the balance. A charge or caution can be registered in between. Get your own search done, even when the seller hands you one.",
        ],
      },
    ],
    sources: [SRC.search, SRC.charter],
    related: ["how-to-buy-property-in-kenya", "cost-of-buying-property-in-kenya", "can-foreigners-buy-property-in-kenya"],
    next: { label: "See how we verify listings", href: "/verification" },
  },
  {
    slug: "cost-of-buying-property-in-kenya",
    title: "What it costs to buy property in Kenya in 2026",
    short: "Costs and stamp duty",
    description:
      "Stamp duty, legal fees and registration charges when you buy property in Kenya, with worked examples for a home in Nairobi and a rural plot.",
    answer:
      "Budget roughly 4.5% to 7% on top of the price. Stamp duty is the largest part: 4% of the value in towns and municipalities, 2% elsewhere. Legal fees follow a scale set by law, starting at 2% of the first KSh 5 million.",
    published: CHECKED,
    updated: CHECKED,
    sections: [
      {
        heading: "What the buyer pays",
        table: {
          head: ["Cost", "Amount"],
          rows: [
            ["Official search", "KSh 1,000"],
            ["Stamp duty", "4% of the value in towns and municipalities, 2% elsewhere"],
            ["Your advocate", "2% of the first KSh 5 million (at least KSh 35,000), then 1.5% up to KSh 100 million"],
            ["VAT on the advocate's fee", "16%, if the advocate is registered for VAT"],
            ["Registration and title", "KSh 1,000 plus KSh 2,500"],
            ["Land Control Board consent", "KSh 3,000, for agricultural land"],
          ],
        },
        paragraphs: [
          "Stamp duty is charged on the property's value, so a government valuation above your price can raise it. KRA expects it within 30 days of the assessment and adds a penalty when it is late.",
        ],
      },
      {
        heading: "Example: a KSh 10 million apartment in Nairobi",
        table: {
          head: ["Cost", "KSh"],
          rows: [
            ["Stamp duty at 4%", "400,000"],
            ["Advocate: 2% of 5 million plus 1.5% of 5 million", "175,000"],
            ["VAT on the advocate's fee", "28,000"],
            ["Search, registration and title", "4,500"],
            ["Total, about 6.1% of the price", "607,500"],
          ],
        },
      },
      {
        heading: "Example: a KSh 3 million rural plot",
        table: {
          head: ["Cost", "KSh"],
          rows: [
            ["Stamp duty at 2%", "60,000"],
            ["Advocate at 2%", "60,000"],
            ["VAT on the advocate's fee", "9,600"],
            ["Land Control Board consent", "3,000"],
            ["Search, registration and title", "4,500"],
            ["Total, about 4.6% of the price", "137,100"],
          ],
        },
      },
      {
        heading: "Costs people forget",
        items: [
          "A mortgage adds the bank's valuation, its advocate's fee and stamp duty on the loan.",
          "Land needs a surveyor to confirm the beacons.",
          "Apartments and gated estates have a monthly service charge.",
          "The seller, not the buyer, pays capital gains tax and the seller's own advocate.",
        ],
      },
    ],
    sources: [SRC.transfer, SRC.stamp, SRC.fees, SRC.search, SRC.lcb, SRC.costs],
    related: ["how-to-buy-property-in-kenya", "how-to-sell-property-in-kenya", "title-deed-search-kenya"],
    next: { label: "Work out your mortgage", href: "/mortgage" },
  },
  {
    slug: "can-foreigners-buy-property-in-kenya",
    title: "Can foreigners buy property in Kenya?",
    short: "Buying as a foreigner",
    description:
      "Yes, on a lease of up to 99 years. What non-citizens, dual citizens and East African neighbours can own in Kenya, and the rules on farm land.",
    answer:
      "Yes. A person who is not a Kenyan citizen can own property in Kenya in their own name, on a lease of up to 99 years. They cannot hold freehold, and agricultural land is largely closed to them. Kenyans with dual citizenship are citizens, so these limits do not apply to them.",
    published: CHECKED,
    updated: CHECKED,
    sections: [
      {
        heading: "Who can own what",
        table: {
          head: ["Buyer", "Freehold", "Leasehold", "Agricultural land"],
          rows: [
            ["Kenyan citizen, including dual citizens", "Yes", "Yes", "Yes, with board consent"],
            ["Citizen of another country", "No", "Yes, up to 99 years", "Not without a presidential exemption"],
            ["Company wholly owned by Kenyan citizens", "Yes", "Yes", "Yes, with board consent"],
            ["Company with any foreign shareholder", "No", "Yes, up to 99 years", "Restricted: take legal advice"],
          ],
        },
      },
      {
        heading: "What the Constitution says",
        paragraphs: [
          "Article 65 lets a non-citizen hold land on leasehold only, for no more than 99 years. A document that promises more is read as a 99-year lease. A company counts as a citizen only if citizens own all of it, and a trust only if every beneficiary is a citizen.",
          "Using a Kenyan friend or a company as a front does not get round this, and it leaves your money in someone else's name.",
        ],
      },
      {
        heading: "Buyers from Uganda, Tanzania, Rwanda and the rest of East Africa",
        paragraphs: [
          "Article 65 makes no exception for citizens of other East African Community countries. You can buy in Kenya on the same terms as any other non-citizen: leasehold, up to 99 years.",
        ],
      },
      {
        heading: "Agricultural land",
        paragraphs: [
          "The Land Control Act tells land control boards to refuse consent when farm land is sold, leased or transferred to someone who is not a citizen. The President can grant an exemption by notice in the Kenya Gazette. Do not pay a deposit on farm land in the hope of getting one.",
        ],
      },
      {
        heading: "Before you buy",
        items: [
          "Check how many years are left on the lease. A lease with 30 years left is worth far less than one with 90.",
          "Ask whether the land is agricultural or 'controlled land'. Extra approvals can apply near the coast and the borders.",
          "Get a KRA PIN. You need one to register the transfer.",
          "Ask an advocate how the lease can be renewed.",
          "If you plan to let the property from abroad, read about the 30% tax on rent earned by non-residents.",
        ],
      },
    ],
    sources: [SRC.art65, SRC.constitution, SRC.lcAct, SRC.controlled, SRC.transfer],
    related: ["power-of-attorney-kenya-property", "cost-of-buying-property-in-kenya", "rental-income-tax-kenya"],
    next: { label: "Read about buying from abroad", href: "/diaspora" },
  },
  {
    slug: "power-of-attorney-kenya-property",
    title: "Power of attorney for buying property in Kenya from abroad",
    short: "Power of attorney from abroad",
    description:
      "How Kenyans in the UK, US, Gulf and elsewhere can sign a power of attorney to buy or sell property at home, and why an apostille is not enough.",
    answer:
      "Have a Kenyan advocate draft a specific power of attorney, sign it before a notary public or at a Kenyan embassy or high commission, then have it stamped and registered in Kenya. Until it is registered, the land registry will not act on what your representative signs.",
    published: CHECKED,
    updated: CHECKED,
    sections: [
      {
        heading: "How to do it",
        ordered: true,
        items: [
          "Choose someone you trust. Your advocate or a close relative is common. It should not be the seller or the seller's agent.",
          "Ask a Kenyan advocate to draft it for one property, naming the title number and each thing your representative may do.",
          "Sign it abroad before a notary public, a Kenyan High Commissioner, an Ambassador or a Head of Consulate, who completes the certificate Kenyan law requires.",
          "Send the original to your advocate in Kenya.",
          "Your advocate pays the stamp duty and registers it. The listed charges are KSh 200 for each person giving the power, plus KSh 1,000 for registration.",
        ],
      },
      {
        heading: "An apostille is not enough",
        paragraphs: [
          "Many guides say to have the document apostilled. Kenyan law firms writing in 2026 say that Kenya is not part of the apostille convention, so an apostille does not replace the certificate of the notary or the Kenyan mission. Confirm the exact wording with your advocate before you sign.",
        ],
      },
      {
        heading: "Keep control",
        items: [
          "Give a specific power, not a general one.",
          "Say whether your representative may receive or pay out money. Often the answer should be no.",
          "Set an end date.",
          "Pay through an advocate's client account or a bank, never through your representative's personal account.",
          "Ask for the search certificate, the signed agreement and every receipt as they are issued.",
        ],
      },
    ],
    sources: [SRC.charter, SRC.poa, SRC.poa2],
    related: ["how-to-buy-property-in-kenya", "can-foreigners-buy-property-in-kenya", "rental-income-tax-kenya"],
    next: { label: "Read about buying from abroad", href: "/diaspora" },
  },
  {
    slug: "how-to-sell-property-in-kenya",
    title: "How to sell property in Kenya",
    short: "How to sell property",
    description:
      "What to prepare before you sell land or a home in Kenya, how capital gains tax is worked out, who is exempt, and how to avoid delays.",
    answer:
      "Get your title, clearances and photos ready before you advertise, agree the terms in writing through an advocate, and set aside money for capital gains tax. It is 15% of your net gain, and the seller pays it.",
    published: CHECKED,
    updated: CHECKED,
    sections: [
      {
        heading: "Before you advertise",
        items: [
          "Run a search on your own title and fix anything out of date, such as a loan you have repaid but never discharged.",
          "Find the original title. Replacing a lost one takes a notice in the Kenya Gazette and a 60-day wait.",
          "Clear land rent and county rates.",
          "If the land is agricultural, plan for Land Control Board consent within six months of the agreement.",
          "Take clear, recent photos in daylight. Show the access road and the boundary for land.",
          "Set a price from recent sales nearby, not from other people's asking prices.",
        ],
      },
      {
        heading: "How capital gains tax is worked out",
        paragraphs: [
          "KRA charges 15% of the net gain. Take the sale price, less the costs of selling. Then take away what you paid, the costs of buying and what you spent on improvements. Keep receipts, because you must be able to prove each cost.",
        ],
        table: {
          head: ["Example", "KSh"],
          rows: [
            ["Sale price", "10,000,000"],
            ["Less costs of selling", "300,000"],
            ["Less price you paid", "6,000,000"],
            ["Less costs of buying", "400,000"],
            ["Less improvements", "600,000"],
            ["Net gain", "2,700,000"],
            ["Tax at 15%", "405,000"],
          ],
        },
      },
      {
        heading: "When it is due, and who is exempt",
        paragraphs: [
          "The tax is due when you receive the full price or when the transfer is registered, whichever comes first. Exemptions listed by KRA include:",
        ],
        items: [
          "your own home, if you lived in it for the three years just before the transfer",
          "transfers between spouses, or to former spouses as part of a divorce settlement",
          "transfers to immediate family",
          "property passed to a beneficiary from a deceased person's estate",
        ],
      },
      {
        heading: "Papers the buyer's advocate will ask for",
        items: [
          "The original title and a recent search",
          "Your ID and KRA PIN certificate",
          "Land rent and rates clearances",
          "Any consent, and the discharge of any loan",
          "For an apartment, the service charge statement",
        ],
      },
    ],
    sources: [SRC.cgt, SRC.transfer, SRC.charter, SRC.lcAct],
    related: ["cost-of-buying-property-in-kenya", "title-deed-search-kenya", "rental-income-tax-kenya"],
    next: { label: "List your property for free", href: "/list" },
  },
  {
    slug: "selling-off-plan-in-kenya-developers",
    title: "Selling off-plan in Kenya: a checklist for developers",
    short: "Selling off-plan (developers)",
    description:
      "What Kenyan law asks of a developer before the first off-plan sale, and what buyers' advocates, at home and abroad, will want to see.",
    answer:
      "Before you sell a unit, you must give the buyer the agreement, by-laws, title, sectional plan and details of any loan on the land. Failing to is an offence, with a fine of up to KSh 20 million or a year in prison. Buyers will also expect approvals and a safe place for their deposit.",
    published: CHECKED,
    updated: CHECKED,
    sections: [
      {
        heading: "What the law requires",
        table: {
          head: ["Duty", "Where it comes from"],
          rows: [
            ["Give each buyer the disclosure documents before you sell", "Sectional Properties Act, section 43"],
            ["Insure the units and common areas if you sell before the sectional plan is registered", "Sectional Properties Act, section 38"],
            ["Register the project within 30 days of awarding the building contract", "National Construction Authority Regulations, 2014"],
            ["Call the owners' first meeting within 90 days of selling half the units, or 180 days of the first sale, whichever is sooner", "Sectional Properties Act, section 27"],
          ],
        },
        paragraphs: [
          "The owners' meeting applies once the sectional plan is registered. A buyer cannot sign these rights away: section 58 makes any waiver void.",
        ],
      },
      {
        heading: "Have these ready before you launch",
        ordered: true,
        items: [
          "A clean title in the project company's name, or a written agreement with the landowner that lets you sell",
          "Development permission and approved drawings from the county",
          "The NEMA licence and the NCA project registration. NCA registration is currently free.",
          "Your lender's written terms for releasing each unit from the loan",
          "A proposed sectional plan and by-laws",
          "A sale agreement with a completion date, terms for delay and refunds, and a schedule of building stages",
        ],
      },
      {
        heading: "Where to hold deposits",
        paragraphs: [
          "No law requires escrow. Buyers' advocates now ask for it anyway, so offering an advocate's client account or a bank escrow account removes a common reason to walk away.",
          "The Real Estate Regulation Bill, 2023 would put 70% of buyers' money in a separate account and cap deposits at 10%. It had not become law when we checked.",
        ],
      },
      {
        heading: "Selling to buyers abroad",
        items: [
          "Put the approvals, title and draft agreement in one shared folder that a buyer's advocate can check from anywhere.",
          "Say how many years are left on the land's lease. Buyers who are not Kenyan citizens can own on a lease only, for up to 99 years.",
          "Post dated photos of progress at each stage.",
          "Check every image and promise against the approved drawings. Misleading claims can break competition and consumer law.",
        ],
      },
    ],
    sources: [SRC.sectional, SRC.ncaReg, SRC.offPlan, SRC.art65],
    related: ["buying-off-plan-property-in-kenya", "how-to-sell-property-in-kenya", "can-foreigners-buy-property-in-kenya"],
    next: { label: "Market your development", href: "/pricing#developers" },
  },
  {
    slug: "rental-income-tax-kenya",
    title: "Rental income tax in Kenya for landlords at home and abroad",
    short: "Tax for landlords",
    description:
      "Resident landlords pay 7.5% of the rent. Since July 2026 landlords living abroad pay 30%. Who pays, when it is due and what to check.",
    answer:
      "Resident landlords with residential rent between KSh 288,000 and KSh 15 million a year pay 7.5% of the gross rent each month. Since 1 July 2026, landlords who are not tax resident in Kenya pay 30% of the gross rent instead.",
    published: CHECKED,
    updated: CHECKED,
    sections: [
      {
        heading: "Which rate applies",
        table: {
          head: ["Landlord", "Tax", "Due"],
          rows: [
            ["Resident, residential rent of KSh 288,000 to KSh 15 million a year", "7.5% of gross rent", "By the 20th of the next month"],
            ["Resident, below or above that range", "Taxed through the annual income tax return", "With the annual return"],
            ["Not resident in Kenya, any rent", "30% of gross rent", "By the 20th of the next month, unless it is withheld first"],
          ],
        },
        paragraphs: [
          "Both monthly taxes are charged on the full rent, with no deduction for repairs, agents or loan interest. KRA also applies the affordable housing levy, 1.5% of gross rent, to resident landlords.",
        ],
      },
      {
        heading: "If you live abroad",
        paragraphs: [
          "Tax residence is not the same as citizenship. It depends mainly on whether you have a permanent home in Kenya and how many days you spend there. A Kenyan in London or Dubai can be either, and the gap between 7.5% and 30% is large, so ask KRA or a tax adviser before you file.",
          "If someone in Kenya collects the rent for you or the tenant already deducts the tax, it is paid through them. Keep their certificates, because the country you live in may tax the same rent and let you claim credit.",
        ],
      },
      {
        heading: "Keep it simple",
        items: [
          "Add the rental income obligation to your KRA PIN on iTax.",
          "File every month, including a nil return when the property is empty.",
          "Keep the lease and a record of each payment.",
          "Work out your return after tax before you buy to let.",
        ],
      },
    ],
    sources: [SRC.mri, SRC.ey],
    related: ["power-of-attorney-kenya-property", "can-foreigners-buy-property-in-kenya", "how-to-sell-property-in-kenya"],
    next: { label: "Advertise a property to let", href: "/list" },
  },
];

export const getGuide = (slug: string) => GUIDES.find((g) => g.slug === slug);
