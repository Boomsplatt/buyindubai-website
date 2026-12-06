// ONE source of truth for contact details, licences and market figures.
// Change a number here and it changes everywhere on the site.
// Figures last checked: 6 Dec 2026 (Dubai time, UTC+4).

export const site = {
  name: 'Buy In Dubai',
  person: 'Craig',
  fullName: "Craig 'Rosie' Rosevear",
  tagline: 'Your Australian guide to Dubai',
  email: 'craig@buyindubai.com.au',
  phoneAU: '0425 342 182',
  phoneAUIntl: '+61425342182',
  phoneUAE: '+971 58 649 4488',
  whatsapp: '971586494488',
  licences: [
    { flag: 'ae', country: 'UAE', market: 'Dubai', label: 'RERA BRN', number: '101813' },
    { flag: 'au', country: 'Australia', market: 'New South Wales', label: 'Licence', number: '20155507' },
    { flag: 'us', country: 'USA', market: 'California', label: 'DRE', number: '02247251' },
  ],
  purpose: 'Inform. Educate. Inspire. Connect.',
  promise: 'Straight Answers. International Experience. Local Dubai Knowledge.',
  invitation: 'No obligation. Just an honest conversation.',
};

// Tracking and search IDs. These are public (they show in every page's source), so they live here, not in secrets.
// Leave blank until Craig sends them; a blank ID means that tag is simply left out.
export const tracking = {
  gaId: '',              // Google Analytics 4 Measurement ID, e.g. 'G-ABC123XYZ'
  clarityId: '',         // Microsoft Clarity project ID
  gscVerification: '',   // Google Search Console HTML-tag code (only if not verified through Google Analytics)
};

export const yields = {
  asAt: 'Dubai: Property Monitor, Nov 2026. Australia: Cotality, 30 Nov 2026.',
  dubaiApartments: '6.96%',
  dubaiAllHomes: '6.66%',
  ausUnits: '4.8%',
  ausAllHomes: '3.8%',
  melbourneUnits: '5.2%',
  jvc: '7.5%',
};

export const comparison = [
  { item: 'Apartment yield', dubai: '6.96%', aus: '4.8%' },
  { item: 'All homes yield', dubai: '6.66%', aus: '3.8%' },
  { item: 'Transfer fee / stamp duty', dubai: '4%', aus: 'Roughly 4–6%' },
  { item: 'Annual land tax', dubai: 'None', aus: 'Yes, on investment property' },
  { item: 'Local tax on rent and gains', dubai: 'None', aus: 'Marginal rate + CGT' },
  { item: 'Foreign buyers', dubai: '100% ownership in freehold areas', aus: 'FIRB approval, mostly new builds only' },
];

export const stats = [
  { big: '4.85M', label: 'residents, up about 267,000 this year', take: 'More people means more tenants. That’s what keeps yields up.' },
  { big: 'AED 917B', label: 'in property deals in 2025, a record', take: 'This is a deep, busy market, not a niche one.' },
  { big: '10-year', label: 'Golden Visa when you buy AED 2M or more', take: 'For a lot of my clients, this is the real prize.' },
  { big: '0%', label: 'annual property tax', take: 'Your holding costs are mostly the building’s service charge. Ask me what that is before you buy.' },
  { big: '4%', label: 'one-off transfer fee', take: 'About the same as stamp duty back home, but you pay it once and that’s it.' },
  { big: 'Tied to the US$', label: 'one US dollar has bought 3.67 dirham since 1997', take: 'Your rent is effectively paid in US dollars, a handy safety net if the Aussie dollar drops.' },
];
export const statsSource = 'Population: Dubai Statistics Center via Gulf News, Nov 2026. Transactions: Dubai Land Department via WAM, 2025.';

export const faqs = [
  { q: 'Can Australians buy property in Dubai?', a: 'Yes. Foreigners can own 100% freehold in designated areas, which covers most places Aussies buy.' },
  { q: 'What does it cost to buy?', a: 'Allow about 6–8% on top of the price: the 4% transfer fee, agent fees and registration. I’ll itemise it for your property.' },
  { q: 'Do I pay tax on the rent?', a: 'Not in the UAE. But if you’re an Australian tax resident, the ATO taxes your Dubai rent and gains. Talk to an accountant who knows both systems.' },
  { q: 'Can I get a mortgage as a non-resident?', a: 'Often yes, usually 50–60% of the value. Cash buyers have it simpler.' },
  { q: 'Do I need to fly over?', a: 'No. I do video walk-throughs, and most of the paperwork can be done remotely.' },
  { q: 'Off-plan or ready?', a: 'Off-plan gives you payment plans and newer stock. Ready gives you rent from day one. It depends on your goals.' },
  { q: 'How does the Golden Visa work?', a: 'Buy property worth AED 2 million or more and you can apply for a 10-year residence visa for you and your family.' },
];
