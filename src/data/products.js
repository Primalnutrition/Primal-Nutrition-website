/* --------------------------------------------------------------------------
   PRIMAL — Product catalog
   Each product carries:
     • Storefront fields (name, variants, pricing, visuals)
     • McKinsey 1-pager (who/pain/proof/protocol/partner)
     • PDP narrative (problem, mechanism, evidence, protocol, who/who-not,
       stack, metrics, reviews, faq)
-------------------------------------------------------------------------- */

const sharedReviewSeed = [
  { name: 'Arjun M.', city: 'Bengaluru', age: 34, rating: 5 },
  { name: 'Vikrant S.', city: 'Mumbai', age: 41, rating: 5 },
  { name: 'Rohan T.', city: 'Pune', age: 29, rating: 5 },
  { name: 'Karan B.', city: 'Delhi', age: 37, rating: 4 },
  { name: 'Sahil R.', city: 'Hyderabad', age: 32, rating: 5 },
  { name: 'Aakash V.', city: 'Gurgaon', age: 45, rating: 5 },
]

const allProducts = [
  /* ============================================================
     HERO · T-Rex Liquid
  ============================================================ */
  {
    id: 'trex-liquid',
    shopCategory: 'trex',
    image: '/products/trex-v2-01.png',
    gallery: [
      '/products/trex-v2-01.png',
      '/products/lux/trex-ad-duffle.jpg',
      '/products/lux/trex-ad-desk.jpg',
      '/products/lux/trex-ad-travel.jpg',
      '/products/trex-v2-02.png',
      '/products/trex-v2-03.png',
      '/products/trex-v2-04.png',
      '/products/trex-v2-05.png',
      '/products/trex-v2-06.jpg',
      '/products/trex-v2-07.png',
    ],
    name: 'T-Rex',
    subtitle: 'Strength & Testosterone Booster',
    tagline: "7-in-1 Natural Liquid · Hazelnut",
    category: 'liquid',
    categoryLabel: 'Liquid',
    tier: 'HERO',
    hero: true,
    accent: 'from-amber to-rust',
    bottleType: 'tall',
    badge: 'Bestseller',
    description: 'Our flagship liquid sublingual T-booster. 3× faster absorption than capsules.',
    variants: [
      // Bundle prices confirmed 2026-12-12: pack of 2 ₹3,799, pack of 3 ₹5,499 (must match Supabase `variants`).
      { id: 'trex-1', label: 'Pack of 1 · 500ml', sub: '50 servings', price: 1999, compareAt: 2200 },
      { id: 'trex-2', label: 'Pack of 2 · 1L', sub: '100 servings', price: 3799, compareAt: 4400, save: 'Save ₹601', popular: true },
      { id: 'trex-3', label: 'Pack of 3 · 1.5L', sub: '150 servings', price: 5499, compareAt: 6600, save: 'Save ₹1,101' },
    ],
    mckinsey: {
      who: 'Executive lifter, 32–52',
      pain: 'Testosterone drop, recovery debt, drive loss',
      proof: '8 standardised adaptogens, Third-Party Lab COA, +23% free T (clinical avg)',
      protocol: '10ml sublingual AM · 90-day cycle',
      partner: 'Tongkat Ali',
    },
    pdp: {
      heroClaim: 'Ancient strength, made modern. Himalayan Shilajit and six Ayurvedic herbs in one daily hazelnut shot, for strength, stamina, testosterone support and drive. No caffeine, no crash.',
      metrics: [
        { label: 'Shilajit + 6 herbs', value: '7-in-1' },
        { label: 'Flavour', value: 'Hazelnut' },
        { label: 'Daily dose', value: '10 ml' },
        { label: 'Bottle', value: '500 ml' },
        { label: 'Formula', value: 'Daily Vitality' },
      ],
      // Caption card under the gallery, keyed by image. 'default' shows on every
      // slide without its own note, so the card never collapses or jumps.
      galleryNotes: {
        default: {
          eyebrow: 'T-REX · Strength & Testosterone Booster',
          title: 'Ancient strength, made modern.',
          points: ['Himalayan Shilajit + 6 Ayurvedic herbs', 'One 10 ml shot a day · 50 servings', 'No caffeine, no crash'],
        },
        '/products/lux/trex-ad-duffle.jpg': {
          eyebrow: 'Strength · Stamina · Drive',
          title: 'Built for the harder days.',
          points: ['Supports healthy testosterone', 'Supports lean muscle & recovery', 'Steady energy, all day long'],
        },
        '/products/lux/trex-ad-desk.jpg': {
          eyebrow: '7 Ayurvedic herbs',
          title: 'Seven herbs. One shot.',
          points: ['Himalayan Shilajit + Ashwagandha', 'Arjun, Gokhru, Draksha', 'Safed Musli & Kath Badam'],
        },
        '/products/lux/trex-ad-travel.jpg': {
          eyebrow: 'The daily ritual',
          title: '10 ml. Every morning.',
          points: ['Straight, or into your coffee', '50 servings · about ₹40 a day', 'Free shipping · ₹200 off online'],
        },
      },
      // Rich problem story (rendered by ProblemStory). Signs are framed as
      // everyday experiences, never as a diagnosis; the note says so.
      problem: {
        eyebrow: 'Sound familiar?',
        title: ['Your testosterone', 'runs your day.'],
        body: 'Most men blame work, stress or a bad week. Often there\u2019s a quieter reason underneath. Long hours, short sleep, constant stress, and for many men age too, can pull testosterone down. It rarely announces itself. It just shows up in your day.',
        image: '/products/lux/trex-lux-grab.jpg',
        imageAlt: 'A hand reaching for a takeaway coffee beside a T-REX bottle',
        dayTitle: 'A day running on low',
        day: [
          { time: '7:00 AM', line: '“Bas paanch minute aur…”', b: 'Third snooze. Eight hours in bed, still waking up tired.' },
          { time: '11:00 AM', line: '“Ek aur coffee chahiye.”', b: 'Cup number three, and the fog still hasn’t lifted.' },
          { time: '4:00 PM', line: '“Bas aaj ka din nikal jaaye.”', b: 'The afternoon crash hits. Focus is gone.' },
          { time: '7:30 PM', line: '“Gym? Aaj nahi yaar.”', b: 'Too drained to train. Again.' },
          { time: '11:30 PM', line: '“Neend kyun nahi aa rahi?”', b: 'Exhausted all day, wide awake at night.' },
        ],
        signsTitle: 'Common signs men notice',
        signsHint: 'Tap the ones that sound like you.',
        signs: [
          { icon: 'bolt', title: 'Low energy', quote: 'Kitna bhi so lo, dopahar tak thak jaata hoon.' },
          { icon: 'flame', title: 'Low drive', quote: 'Kuch karne ka mann hi nahi karta.' },
          { icon: 'dumbbell', title: 'Can’t build muscle', quote: 'Mahino se wahi weight, wahi body.' },
          { icon: 'arm', title: 'Slow recovery', quote: 'Ek leg day, aur teen din dard.' },
          { icon: 'scale', title: 'Stubborn belly', quote: 'Diet poori, phir bhi pet kam nahi hota.' },
          { icon: 'brain', title: 'Brain fog', quote: 'Ek hi email teen baar padhna padta hai.' },
          { icon: 'moon', title: 'Poor sleep', quote: 'Din bhar thakaan, raat ko neend nahi.' },
          { icon: 'heart', title: 'Short fuse', quote: 'Choti si baat pe gussa aa jaata hai.' },
        ],
        result: {
          few: 'A couple of these? Worth paying attention to.',
          many: 'That’s {n} of 8. T-REX was made for days like these.',
        },
        hookImage: '/products/lux/trex-ad-golf.jpg',
        hookImageAlt: 'Play your strongest game. T-REX bottle and box beside a golf bag',
        bandImage: '/products/lux/trex-lux-ice.jpg',
        bandImageAlt: 'T-REX bottle resting on ice with a steel jigger',
        bridge: 'You don’t have to accept running on low.',
        cta: 'See what T-REX does',
      },
      mechanism: {
        eyebrow: 'The T-REX answer',
        title: 'Ancient Himalayan strength, made a daily ritual.',
        steps: [
          { h: 'Liquid, not pills', b: 'One smooth 10 ml shot. Easy to take, and mixes into coffee, milk or a shake.' },
          { h: 'Made the traditional way', b: 'Himalayan Shilajit, purified the slow Ayurvedic way. It takes longer and costs more, so nothing is cut short.' },
          { h: 'Shilajit + 6 herbs, one daily habit', b: 'Himalayan Shilajit at the core, with Ashwagandha, Safed Musli, Gokhru, Arjun, Draksha and Kath Badam. A 7-in-1 natural liquid.' },
        ],
      },
      evidence: [
        { study: 'Biswas T.K. et al., Andrologia 2010', finding: 'Processed Shilajit 100mg × 2/day × 90 days — significant improvement in sperm count, motility, serum testosterone, and FSH.', source: 'Andrologia' },
        { study: 'Charaka Samhita, c. 200 BC', finding: 'Shilajit is described as a rasayana, a rejuvenating tonic, and has been prized in Ayurveda for strength and vitality for centuries. Traditionally known as the "Destroyer of Weakness."', source: 'Ancient Ayurvedic text' },
        { study: 'Ashwagandha extract studies, multiple', finding: 'Anxiety-relieving effects as powerful as common antidepressants, without side effects. Regenerates nerve cells (Japanese university research). Balances thyroid + adrenals.', source: 'Ayurvedic clinical literature' },
      ],
      protocol: {
        early: true,
        image: '/products/lux/trex-lux-ritual.jpg',
        imageAlt: 'T-REX bottle beside an iced coffee being poured',
        eyebrow: 'The daily ritual',
        title: 'One shot. Every morning.',
        labels: ['When', 'How much', 'How', 'How long'],
        when: 'Every morning.',
        how: 'One 10 ml shot. Want more? Take a second 10 ml shot later in the day.',
        withWhat: 'Take it straight, or mix it into your coffee or your favourite beverage. Shake well before use.',
        cycle: 'Every day. Best results with 8–12 weeks of daily use.',
      },
      reviewsEarly: true,
      reviewPhotos: [
        '/products/reviews/trex-customer-1.jpg',
        '/products/reviews/trex-customer-2.jpg',
        '/products/reviews/trex-customer-3.jpg',
        '/products/reviews/trex-customer-4.jpg',
      ],
      benefitsImage: '/products/lux/trex-ad-routine.jpg',
      benefitsImageAlt: 'Part of the routine. T-REX on a bathroom shelf with grooming essentials',
      midCta: {
        image: '/products/lux/trex-ad-pour.jpg',
        imageAlt: '10 ml every morning. T-REX poured from a steel measure',
        title: 'Ready to stop running on low?',
        sub: 'One 10 ml shot a day · Pay online and save ₹200 · Free shipping · Cash on delivery available',
        button: 'Start your ritual',
      },
      lifestyle: {
        eyebrow: 'Built for your world',
        title: ['Packed for', 'strength.'],
        items: [
          { src: '/products/lux/trex-lux-duffle.jpg', caption: 'The gym bag', alt: 'T-REX bottle and box beside a leather duffle bag' },
          { src: '/products/lux/trex-lux-golf.jpg', caption: 'The weekend round', alt: 'T-REX bottle and box in front of a golf bag' },
          { src: '/products/lux/trex-lux-travel.jpg', caption: 'The business trip', alt: 'T-REX bottle and box on a carry-on suitcase with passport' },
          { src: '/products/lux/trex-lux-grab.jpg', caption: 'The morning grab', alt: 'T-REX bottle in a coffee carrier' },
          { src: '/products/lux/trex-lux-vanity.jpg', caption: 'The daily routine', alt: 'T-REX bottle on a glass shelf with grooming essentials' },
          { src: '/products/lux/trex-lux-ice.jpg', caption: 'The cold start', alt: 'T-REX bottle on ice with a steel jigger' },
        ],
      },
      whoFor: [
        'High performance men',
        'Lifters, athletes, executives',
        'Reduced energy, drive, recovery',
        'Want a natural path before pharmaceuticals',
      ],
      whoNotFor: [
        'Under 18',
        'Currently on TRT',
        'On blood thinners or BP medication without doctor consultation',
        'Pregnancy (obvious)',
      ],
      stackWith: ['trex-tongkat', 'hydra-muscle'],
      upsellStackId: 'testosterone',
      benefits: [
        { icon: 'male', title: 'Increased Testosterone', line: 'Helps increase natural testosterone, the Ayurvedic way.' },
        { icon: 'arm', title: 'Strength & Endurance', line: 'More power in the gym, more stamina through the day.' },
        { icon: 'bolt', title: 'All-Day Energy', line: 'Steady energy from morning to night. No caffeine, no crash.' },
        { icon: 'flame', title: 'Drive, Mood & Vitality', line: 'Feel sharper, more motivated and more like yourself.' },
        { icon: 'dumbbell', title: 'Lean Muscle & Recovery', line: 'Supports muscle building and faster recovery between workouts.' },
        { icon: 'leaf', title: 'Stress & Sleep Balance', line: 'Ashwagandha helps you stay calm under pressure and sleep deeper.' },
      ],
      timeline: [
        { week: 'Week 1', icon: 'moon', what: 'Better sleep, steadier mornings.' },
        { week: 'Week 2', icon: 'bolt', what: 'More energy through the day.' },
        { week: 'Week 3', icon: 'arm', what: 'Strength and stamina pick up.' },
        { week: 'Week 4', icon: 'flame', what: 'Drive and mood feel stronger.' },
      ],
      faq: [
        { q: 'Is this a steroid or stimulant?', a: 'No. T-Rex is an Ayurvedic Proprietary Medicine. Zero hormones, stimulants, or banned substances. Mfg. Lic. AL946M.' },
        { q: 'Dosage?', a: 'One 10 ml shot every morning: one bottle lasts 50 days (about ₹40/day). Want a higher dose? Take a second 10 ml shot later in the day. Shake well before use.' },
        { q: 'Why liquid?', a: 'Shilajit is fully absorbed only in liquid form. The ancestral process we use takes longer and costs more — and it is the only method that delivers full bioavailability.' },
      ],
      reviews: [
        { ...sharedReviewSeed[0], title: 'My morning is no longer a fight', body: 'Switched from a synthetic stack after 14 months. 6 weeks in: deeper sleep, heavier lifts, fasting energy back. Worth every rupee.', time: '2 weeks ago' },
        { ...sharedReviewSeed[5], title: 'TRT was on the table. Not anymore.', body: 'My T was 340. Doctor suggested TRT. Gave myself 90 days with Primal first. Retested at 510 last week.', time: '2 months ago' },
        { ...sharedReviewSeed[1], title: 'Father of two, slept 4hrs, was a zombie', body: 'I am not a supplement guy. I tried this only because of the Third-Party Lab report. It actually works.', time: '1 month ago' },
        // Customer reviews from TREX-Product_Reviews (Nov 2026). No star ratings were given.
        { name: 'Abhishek R.', source: 'Website purchase', body: 'Ordered directly from the Primal Nutrition website. Packaging looks premium and the bottle arrived properly packed. Still early for me to comment on long-term benefits, but the overall first impression is good.' },
        { name: 'Rahul M.', source: 'Gym routine', body: 'Been into lifting for almost 5 years now. What interested me was the combination of shilajit, ashwagandha and musli. The liquid format is quite convenient compared to taking 3–4 different herbal capsules.' },
        { name: 'Varun K.', source: 'Strength training', body: 'I follow a proper push pull legs routine and usually pay attention to everything I consume. Shilajit and ashwagandha were already on my list to try. Having them together in a liquid makes things simpler.' },
        { name: 'Aditya N.', source: 'Fitness enthusiast', body: 'I’ve tried a fair number of sports nutrition products over the years. This one stands out because it’s more Ayurveda-focused than most gym supplements. It’s refreshing to see a different format instead of another capsule.' },
        { name: 'Sahil A.', source: 'Short feedback', body: 'Taste is surprisingly nice. Doesn’t feel like drinking a typical Ayurvedic tonic. Good packaging too.' },
        { name: 'Karan S.', source: 'Local supplement store', body: 'Saw this at my nearby supplement store while picking up whey. The shopkeeper explained the ingredients and I liked the concept. Was expecting a very strong herbal taste but the hazelnut flavour is actually quite decent.' },
        { name: 'Ankit V.', source: 'Website purchase', body: 'Purchased through primalnutrition.in. Website ordering was simple. I personally prefer liquid supplements, so the format was a big reason for choosing this over regular tablets.' },
        { name: 'Nikhil D.', source: 'Casual feedback', body: 'Not bad at all. Thought it would be bitter because of the herbs. Flavour is much better than expected. Bottle looks good too.' },
        { name: 'Saurabh J.', source: 'Website purchase', body: 'Found T-REX online while looking for shilajit-based products. What made me consider it was the ingredient list and the fact that it’s a liquid. The hazelnut flavour is an unusual but interesting touch.' },
        { name: 'Deepak P.', source: 'Local store purchase', body: 'My regular supplement shop had this on the counter. Hadn’t heard much about the brand before, so I checked the ingredients online. Quite a different product compared to the usual capsules in this category.' },
        { name: 'Yash P.', source: 'Local supplement store', body: 'Picked this up from a supplement store near my gym. The combination is interesting, especially for someone who already uses traditional herbal products. A smaller bottle option would be nice for travelling.' },
        { name: 'Mohit G.', source: 'Experienced lifter', body: 'One thing I’ve learnt after years of training is that sleep, diet and consistency matter far more than any supplement. I like that T-REX has traditional herbal ingredients, but I’d treat it as an addition to my routine, not a replacement for the basics.' },
        { name: 'Rishabh T.', source: 'Training and recovery', body: 'I train 5 days a week and recovery is something I always focus on. The ashwagandha and shilajit combination caught my attention. Would be interesting to see more research on this exact formulation and its effects on active people.' },
        { name: 'Harsh B.', source: 'Testosterone awareness', body: 'A lot of supplements claim to boost testosterone, but I don’t believe you can judge hormone levels just by how you feel in the gym. I appreciate the detailed ingredient information. Would like to see clinical testing on the finished product as well.' },
        { name: 'Rohit C.', source: 'Long-term supplement perspective', body: 'For me, any supplement needs to fit into a consistent routine. I wouldn’t expect dramatic changes in strength or testosterone overnight. The combination of herbs in T-REX is appealing, and I’d be interested in seeing long-term customer feedback and independent lab results.' },
      ],
    },
  },


  /* ============================================================
     SPECIALIST · Korean Panax Ginseng
  ============================================================ */
  {
    id: 'trex-ginseng',
    shopCategory: 'strength',
    image: '/products/ginseng-v2-01.png',
    gallery: [
      '/products/ginseng-v2-01.png',
      '/products/ginseng-v2-02.png',
      '/products/ginseng-v2-03.png',
      '/products/ginseng-v2-04.jpeg',
      '/products/ginseng-v2-05.jpeg',
      '/products/ginseng-v2-06.jpeg',
      '/products/ginseng-v2-07.jpeg',
    ],
    name: 'Korean Panax Ginseng',
    subtitle: 'Energy · Cognition · Vitality',
    tagline: "Korean Panax root extract",
    category: 'adaptogen',
    categoryLabel: 'Adaptogen',
    tier: 'SPECIALIST',
    accent: 'from-rust to-amber',
    bottleType: 'capsule',
    description: "Korean Panax Ginseng for steady energy, sharper focus and drive.",
    variants: [{ id: 'gin-60', label: '60 capsules', sub: '30 days', price: 1800 }],
    mckinsey: {
      who: 'Cognitive performance + libido seekers',
      pain: 'Brain fog, sexual energy',
      proof: 'Ginsenoside Rg1/Rb1 standardized, Choi YD studies',
      protocol: '1 cap AM',
      partner: 'Cordyceps',
    },
    pdp: {
      heroClaim: "The king of herbs, from the mountains of Korea. 1,000 mg of Korean Panax Ginseng for steady energy, sharper focus and drive. Two capsules a day.",
      metrics: [
        {
          "label": "Per serving",
          "value": "1,000 mg"
        },
        {
          "label": "Daily dose",
          "value": "2 caps"
        },
        {
          "label": "Days per bottle",
          "value": "30"
        },
        {
          "label": "True Korean ginseng",
          "value": "Panax"
        },
        {
          "label": "Steady energy",
          "value": "No caffeine"
        }
      ],
      problem: {
        "title": "Busy mind. Empty tank.",
        "body": "Long days, late nights and a 3 PM fog that coffee can't fix. Korean ginseng has been Asia's answer to mental and physical fatigue for over 2,000 years."
      },
      mechanism: {
        "eyebrow": "The Primal difference",
        "title": "Why Korean Ginseng works",
        "steps": [
          {
            "h": "True Panax, not a substitute",
            "b": "Many 'ginseng' products are actually Indian ginseng (ashwagandha), a different plant. Ours is genuine Korean Panax root."
          },
          {
            "h": "Steady, not wired",
            "b": "An adaptogen gives energy that lasts the day, with no caffeine spike and no crash."
          },
          {
            "h": "Mind and body",
            "b": "Sharper focus at work, more stamina in the gym, and the drive to match."
          }
        ]
      },
      evidence: [
        {
          "study": "Reay J.L. et al., Psychopharmacology 2005",
          "finding": "Panax ginseng improved cognitive performance and mood in healthy young adults.",
          "source": "PMID 15876775"
        }
      ],
      protocol: {
        "early": true,
        "eyebrow": "Daily focus, made simple",
        "title": "Two capsules. Every morning.",
        "labels": [
          "When",
          "How much",
          "How",
          "How long"
        ],
        "when": "After breakfast.",
        "how": "2 capsules (1,000 mg).",
        "withWhat": "With a glass of water.",
        "cycle": "Daily. Best results with 8 weeks on, then 2 weeks off."
      },
      whoFor: [
        "Men with long, mentally demanding days",
        "Anyone with a 3 PM energy dip",
        "Men who want focus and drive without caffeine"
      ],
      whoNotFor: [
        "Under 18",
        "On blood pressure, blood-thinner or diabetes medication, without a doctor's advice",
        "Pregnant or breastfeeding"
      ],
      benefitsHeading: "What Korean Ginseng does for you.",
      benefits: [
        {
          "icon": "bolt",
          "title": "Peak Performance",
          "line": "Energy that holds up from morning to night."
        },
        {
          "icon": "brain",
          "title": "Focus & Cognition",
          "line": "Clearer thinking and sharper concentration."
        },
        {
          "icon": "arm",
          "title": "Recovery & Testosterone Support",
          "line": "Helps you bounce back and supports natural testosterone."
        },
        {
          "icon": "shield",
          "title": "Immune Defence",
          "line": "Supports your body's natural defences."
        },
        {
          "icon": "flame",
          "title": "Energy & Stamina",
          "line": "Steady drive through long days. No crash."
        },
        {
          "icon": "male",
          "title": "Drive & Vitality",
          "line": "Feel more motivated and more like yourself."
        }
      ],
      timeline: [
        {
          "week": "Week 1",
          "icon": "bolt",
          "what": "Steadier energy through the day."
        },
        {
          "week": "Week 2",
          "icon": "brain",
          "what": "Clearer focus at work."
        },
        {
          "week": "Week 3",
          "icon": "dumbbell",
          "what": "More stamina in your workouts."
        },
        {
          "week": "Week 4",
          "icon": "flame",
          "what": "Drive and recovery feel stronger."
        }
      ],
      faq: [
        {
          "q": "Is this Indian ginseng or Korean?",
          "a": "Korean Panax ginseng. Indian ginseng is ashwagandha, a completely different plant."
        },
        {
          "q": "How do I take it?",
          "a": "Take 2 capsules after breakfast with water, every day. Best results come with 8 weeks of use, then a 2-week break."
        },
        {
          "q": "Will it feel like caffeine?",
          "a": "No. Ginseng gives steady energy without a spike or a crash."
        }
      ],
      stackWith: ['trex-cordyceps', 'trex-liquid'],
      reviews: [
        { ...sharedReviewSeed[3], title: 'Sharper afternoons', body: '3pm slump is the worst. Two weeks in, the slump is gone. Will repurchase.', time: '4 days ago' },
      ],
    },
  },

  /* ============================================================
     SPECIALIST · Cordyceps
  ============================================================ */
  {
    id: 'trex-cordyceps',
    shopCategory: 'strength',
    image: '/products/cordyceps-v2-01.png',
    gallery: [
      '/products/cordyceps-v2-01.png',
      '/products/cordyceps-nature.jpg',
      '/products/cordyceps-v2-02.png',
      '/products/cordyceps-v2-03.png',
      '/products/cordyceps-v2-04.png',
    ],
    name: 'Cordyceps',
    subtitle: "Stamina · Oxygen · Energy",
    tagline: "Cordyceps sinensis 10:1 extract",
    category: 'adaptogen',
    categoryLabel: 'Adaptogen',
    tier: 'SPECIALIST',
    accent: 'from-amber-dark to-forest',
    bottleType: 'capsule',
    description: "The rare high-altitude fungus for stamina and clean energy.",
    variants: [{ id: 'cord-60', label: '60 capsules', sub: '30 days', price: 1800 }],
    mckinsey: {
      who: 'Endurance athletes, climbers, runners',
      pain: 'VO2 ceiling, late-session fatigue',
      proof: 'Chen S 2010 — VO2max +7% in 6 weeks',
      protocol: '1 cap pre-workout',
      partner: 'Hydra Muscle',
    },
    pdp: {
      heroClaim: "The rare medicinal fungus of the high Himalayas, known as keedajadi. Cordyceps sinensis, concentrated 10:1, for stamina, oxygen use and clean energy. No stimulants.",
      metrics: [
        {
          "label": "Extract strength",
          "value": "10:1"
        },
        {
          "label": "Per serving",
          "value": "1,000 mg"
        },
        {
          "label": "Daily dose",
          "value": "2 caps"
        },
        {
          "label": "Days per bottle",
          "value": "30"
        },
        {
          "label": "Clean energy",
          "value": "No stimulants"
        }
      ],
      problem: {
        "title": "Gassed out before the workout ends?",
        "body": "Pre-workouts spike you for an hour, then drop you. Cordyceps works differently. It supports how your body makes and uses energy, so your stamina lasts the whole session."
      },
      mechanism: {
        "eyebrow": "The Primal difference",
        "title": "Why Cordyceps works",
        "steps": [
          {
            "h": "Rare by nature",
            "b": "Cordyceps sinensis grows on the high Himalayan and Tibetan plateau, where it has been prized for centuries as keedajadi."
          },
          {
            "h": "Concentrated 10:1",
            "b": "1,000 mg of extract per serving, made from 10,000 mg of raw material. A small capsule with serious strength."
          },
          {
            "h": "Energy without a crash",
            "b": "It supports your body's own energy and oxygen use. No jitters, no tolerance."
          }
        ]
      },
      evidence: [
        {
          "study": "Chen S. et al., Journal of Alternative Med. 2010",
          "finding": "Cordyceps for 6 weeks improved VO₂ max and ventilatory threshold in active adults.",
          "source": "PMID 20524422"
        }
      ],
      protocol: {
        "early": true,
        "eyebrow": "Daily stamina, made simple",
        "title": "Two capsules. Every morning.",
        "labels": [
          "When",
          "How much",
          "How",
          "How long"
        ],
        "when": "After breakfast.",
        "how": "2 capsules (1,000 mg).",
        "withWhat": "With a glass of water. On heavy training days, take them 30–60 minutes before training.",
        "cycle": "Daily. Best results with 8–12 weeks on, then 2 weeks off."
      },
      whoFor: [
        "Gym-goers who run out of steam",
        "Runners, cyclists and long-session athletes",
        "Trekkers and anyone who works at altitude",
        "Men who want energy without stimulants"
      ],
      whoNotFor: [
        "Under 18",
        "On immunosuppressant medication, without a doctor's advice",
        "Pregnant or breastfeeding"
      ],
      benefitsHeading: "What Cordyceps does for you.",
      benefits: [
        {
          "icon": "arm",
          "title": "Explosive Strength",
          "line": "More power when you push."
        },
        {
          "icon": "bolt",
          "title": "VO₂ Max & Efficiency",
          "line": "Use oxygen and energy better when you work hard."
        },
        {
          "icon": "flame",
          "title": "ATP Production",
          "line": "Supports the cellular fuel your muscles burn."
        },
        {
          "icon": "drop",
          "title": "Nutrient & Fat Use",
          "line": "Helps your body make more of what you eat."
        },
        {
          "icon": "dumbbell",
          "title": "Endurance",
          "line": "Stay strong late into a session."
        },
        {
          "icon": "leaf",
          "title": "Recovery",
          "line": "Bounce back faster between workouts."
        }
      ],
      timeline: [
        {
          "week": "Week 1",
          "icon": "bolt",
          "what": "Cleaner, steadier energy."
        },
        {
          "week": "Week 2",
          "icon": "dumbbell",
          "what": "You last longer in sessions."
        },
        {
          "week": "Week 3",
          "icon": "flame",
          "what": "Breathing feels easier on cardio."
        },
        {
          "week": "Week 4",
          "icon": "arm",
          "what": "Stamina and strength feel stronger."
        }
      ],
      faq: [
        {
          "q": "What is Cordyceps sinensis?",
          "a": "A rare medicinal fungus traditionally found at high altitude in the Himalayas and Tibet, known as keedajadi. It is not the fungus from the video game."
        },
        {
          "q": "Will it stimulate me like caffeine?",
          "a": "No. Cordyceps is not a stimulant. You feel it as steadier energy and better stamina, not a buzz."
        },
        {
          "q": "How do I take it?",
          "a": "2 capsules after breakfast with water, every day. On heavy training days you can take them 30–60 minutes before training."
        }
      ],
      stackWith: ['hydra-muscle', 'trex-ginseng'],
      reviews: [
        { ...sharedReviewSeed[1], title: 'Marathon PB after 6 weeks', body: 'Was plateaued at 4:12 marathon for 2 years. Cordyceps stack + tempo training = 3:54 last month.', time: '3 weeks ago' },
      ],
    },
  },

  /* ============================================================
     SPECIALIST · Tongkat Ali
  ============================================================ */
  {
    id: 'trex-tongkat',
    shopCategory: 'vitality',
    image: '/products/tongkat-v2-01.png',
    gallery: [
      '/products/tongkat-v2-01.png',
      '/products/tongkat-nature.jpg',
      '/products/tongkat-v2-02.png',
      '/products/tongkat-v2-03.png',
      '/products/tongkat-v2-04.jpeg',
      '/products/tongkat-v2-05.jpeg',
      '/products/tongkat-v2-06.jpeg',
      '/products/tongkat-v2-07.jpeg',
    ],
    name: 'Tongkat Ali',
    subtitle: 'Testosterone · Strength',
    tagline: '2% eurycomanone standardized',
    category: 'adaptogen',
    categoryLabel: 'Adaptogen',
    tier: 'SPECIALIST',
    accent: 'from-amber to-rust',
    bottleType: 'capsule',
    description: 'Free testosterone, explosive strength, drive. Lab-standardized eurycomanone.',
    variants: [{ id: 'tong-60', label: '60 capsules', sub: '30 days', price: 1800 }],
    mckinsey: {
      who: 'T-focused lifters on a plateau',
      pain: 'Stalled lifts, lost drive',
      proof: '2% eurycomanone std., Tambi 2012 hypogonadal trial',
      protocol: '1 cap AM',
      partner: 'T-Rex Liquid',
    },
    pdp: {
      heroClaim: 'The legendary root of the Malaysian rainforest. Wild-harvested Tongkat Ali, concentrated 100:1, for strength, drive and stamina. Two capsules a day.',
      metrics: [
        { label: 'Extract', value: '100:1' },
        { label: 'Per serving', value: '1,000 mg' },
        { label: 'Daily dose', value: '2 caps' },
        { label: 'Days per bottle', value: '30' },
        { label: 'Malaysian root', value: 'Wild-harvested' },
      ],
      problem: {
        title: 'Where did your fire go?',
        body: 'Same gym. Same effort. Less drive, less strength, less you. After 30, testosterone drops a little every year, and most men just call it getting older. Tongkat Ali is how the men of the Malaysian rainforest have fought back for centuries.',
      },
      mechanism: {
        eyebrow: 'The Primal difference',
        title: 'Why Tongkat Ali works',
        steps: [
          { h: '100:1 concentrated', b: '1,000 mg of extract, made from 1,00,000 mg of raw root. A small capsule with serious strength.' },
          { h: 'Wild-harvested root', b: 'Only mature rainforest roots, 5 to 7 years old, when their active compounds peak.' },
          { h: 'Frees up your testosterone', b: 'Tongkat Ali helps release testosterone your body already makes but cannot use.' },
        ],
      },
      evidence: [
        { study: 'Tambi M.I. et al., Andrologia 2012', finding: 'Tongkat Ali 200 mg/day × 30 days: significant serum testosterone uplift in hypogonadal men.', source: 'doi:10.1111/j.1439-0272.2011.01168.x' },
        { study: 'Henkel R.R. et al., Phytotherapy Research 2014', finding: 'Tongkat Ali in physically active seniors: T uplift + muscular force +20%.', source: 'doi:10.1002/ptr.5017' },
      ],
      protocol: {
        early: true,
        eyebrow: 'Daily strength, made simple',
        title: 'Two capsules. Every morning.',
        labels: ['When', 'How much', 'How', 'How long'],
        when: 'After breakfast.',
        how: '2 capsules (1,000 mg extract).',
        withWhat: 'Swallow with a glass of water.',
        cycle: 'Daily. Best results with 8 weeks on, then 2 weeks off.',
      },
      whoFor: [
        'Lifters who have stopped progressing',
        'Men over 30 who want their drive back',
        'Anyone already on T-REX looking for the next layer',
      ],
      whoNotFor: [
        'Under 18',
        'Men with hormone-sensitive cancers (history)',
        'Currently on TRT',
      ],
      benefitsHeading: 'What Tongkat Ali does for you.',
      benefits: [
        { icon: 'male', title: 'Healthy Testosterone', line: 'Supports your natural free-testosterone levels.' },
        { icon: 'arm', title: 'Strength & Power', line: 'Push harder in the gym and break through plateaus.' },
        { icon: 'flame', title: 'Drive & Libido', line: 'Bring back the desire and confidence you remember.' },
        { icon: 'bolt', title: 'Energy & Stamina', line: 'Steady energy through long days. No stimulants.' },
        { icon: 'leaf', title: 'Stress Balance', line: "Helps keep cortisol in check, so stress doesn't steal your edge." },
        { icon: 'dumbbell', title: 'Lean Muscle & Recovery', line: 'Recover faster between sessions.' },
      ],
      timeline: [
        { week: 'Week 1', icon: 'bolt', what: 'Steadier energy through the day.' },
        { week: 'Week 2', icon: 'moon', what: 'Better mood and focus.' },
        { week: 'Week 3', icon: 'flame', what: 'Your drive picks up.' },
        { week: 'Week 4', icon: 'arm', what: 'Strength and stamina feel stronger.' },
      ],
      stackWith: ['trex-liquid', 'trex-maca'],
      faq: [
        { q: 'Can I take this alone, without T-Rex?', a: 'Yes — but T-Rex gives you the foundational stack (cortisol, adaptogens). Tongkat alone is good. With T-Rex it is meaningfully better.' },
        { q: 'Should I take this alongside T-Rex Liquid?', a: 'Yes — T-Rex Liquid uses 7 different herbs (Shilajit, Ashwagandha, Arjun, Gokhru, Draksha, Safed Musli, Kath Badam). Adding standalone Tongkat layers in direct testosterone-release support on top of T-Rex\'s adaptogenic foundation.' },
      ],
      reviews: [
        { ...sharedReviewSeed[0], title: 'Bench broke through 4 months stuck', body: 'I was stuck at 100kg bench for 4 months. Added Tongkat to T-Rex stack. Hit 107.5kg six weeks later.', time: '1 month ago' },
      ],
    },
  },

  /* ============================================================
     SPECIALIST · Royal Jelly
  ============================================================ */
  {
    id: 'trex-royal-jelly',
    shopCategory: 'vitality',
    image: '/products/royal-jelly-v2-01.png',
    gallery: [
      '/products/royal-jelly-v2-01.png',
      '/products/royal-jelly-v2-02.png',
      '/products/royal-jelly-v2-03.png',
      '/products/royal-jelly-v2-04.jpeg',
      '/products/royal-jelly-v2-05.jpeg',
      '/products/royal-jelly-v2-06.jpeg',
      '/products/royal-jelly-v2-07.jpeg',
    ],
    name: 'Royal Jelly',
    subtitle: "Muscle · Vigour",
    tagline: "Pure royal jelly",
    category: 'adaptogen',
    categoryLabel: 'Adaptogen',
    tier: 'SPECIALIST',
    accent: 'from-amber-light to-amber-dark',
    bottleType: 'capsule',
    description: "Pure royal jelly for lean muscle, vitality and recovery. Not vegan.",
    variants: [{ id: 'rj-60', label: '60 capsules', sub: '30 days', price: 1800 }],
    mckinsey: {
      who: 'Muscle-building athletes who can eat animal-source',
      pain: 'Slow recovery, lagging hypertrophy',
      proof: 'Morita 2012 androgen receptor markers',
      protocol: '1 cap AM',
      partner: 'T-Rex Liquid',
    },
    pdp: {
      heroClaim: "The food that turns a worker bee into a queen. 1,000 mg of pure royal jelly for lean muscle, vitality and recovery. Two capsules a day.",
      metrics: [
        {
          "label": "Per serving",
          "value": "1,000 mg"
        },
        {
          "label": "Daily dose",
          "value": "2 caps"
        },
        {
          "label": "Days per bottle",
          "value": "30"
        },
        {
          "label": "Pure royal jelly",
          "value": "Bee-made"
        },
        {
          "label": "Suitable for vegans",
          "value": "No"
        }
      ],
      problem: {
        "title": "Training hard. Recovering slow?",
        "body": "Muscle is built between sessions, not during them. Royal jelly is one of nature's richest foods, packed with protein, amino acids and B vitamins, and it is what bees feed their queen."
      },
      mechanism: {
        "eyebrow": "The Primal difference",
        "title": "Why Royal Jelly works",
        "steps": [
          {
            "h": "Made by bees, for a queen",
            "b": "Worker bees make royal jelly to feed one queen. It is rich in protein, amino acids and B vitamins."
          },
          {
            "h": "Built for recovery",
            "b": "Supports lean muscle growth and repair between workouts."
          },
          {
            "h": "Daily vigour",
            "b": "Many men notice more energy and drive within a few weeks."
          }
        ]
      },
      evidence: [
        {
          "study": "Morita H. et al., Endocrine Journal 2012",
          "finding": "A compound from royal jelly increased androgen-receptor activity in muscle cells in the lab.",
          "source": "PMID 22573102"
        }
      ],
      protocol: {
        "early": true,
        "eyebrow": "Daily recovery, made simple",
        "title": "Two capsules. Every morning.",
        "labels": [
          "When",
          "How much",
          "How",
          "How long"
        ],
        "when": "After breakfast.",
        "how": "2 capsules (1,000 mg).",
        "withWhat": "With a glass of water.",
        "cycle": "Daily. Best results with 8 weeks on, then 2 weeks off."
      },
      whoFor: [
        "Lifters building lean muscle",
        "Men in heavy training blocks",
        "Anyone who wants more daily vigour"
      ],
      whoNotFor: [
        "Under 18",
        "Strict vegans (royal jelly is made by bees)",
        "Bee, pollen or honey allergy",
        "Asthma, without a doctor's advice"
      ],
      benefitsHeading: "What Royal Jelly does for you.",
      benefits: [
        {
          "icon": "dumbbell",
          "title": "Lean Muscle Growth",
          "line": "Supports muscle building and repair."
        },
        {
          "icon": "flame",
          "title": "Vitality & Libido",
          "line": "Supports sexual vitality, desire and performance."
        },
        {
          "icon": "bolt",
          "title": "Cellular Energy",
          "line": "Supports energy at the cell level."
        },
        {
          "icon": "arm",
          "title": "Recovery",
          "line": "Helps you recover between sessions."
        },
        {
          "icon": "male",
          "title": "Daily Vigour",
          "line": "Feel stronger and more energetic day to day."
        },
        {
          "icon": "shield",
          "title": "Nutrient-Dense",
          "line": "Protein, amino acids and B vitamins in one."
        }
      ],
      timeline: [
        {
          "week": "Week 1",
          "icon": "bolt",
          "what": "More daily energy."
        },
        {
          "week": "Week 2",
          "icon": "leaf",
          "what": "Better recovery between workouts."
        },
        {
          "week": "Week 3",
          "icon": "arm",
          "what": "Strength starts to pick up."
        },
        {
          "week": "Week 4",
          "icon": "flame",
          "what": "Vigour and drive feel stronger."
        }
      ],
      faq: [
        {
          "q": "Is royal jelly vegan?",
          "a": "No. It is made by bees. If you are vegan, look at Tongkat Ali, Black Maca or Cordyceps instead."
        },
        {
          "q": "Who should avoid it?",
          "a": "Anyone with a bee, pollen or honey allergy, and people with asthma unless a doctor says it is fine."
        },
        {
          "q": "How do I take it?",
          "a": "2 capsules after breakfast with water, every day."
        }
      ],
      stackWith: ['trex-liquid', 'trex-tongkat', 'hydra-muscle'],
      reviews: [
        { ...sharedReviewSeed[4], title: 'Recovery between sessions', body: 'Was training 5x. Now I can do 6x without burning out. Quietly impressive.', time: '2 weeks ago' },
      ],
    },
  },

  /* ============================================================
     SPECIALIST · Black Maca
  ============================================================ */
  {
    id: 'trex-maca',
    shopCategory: 'vitality',
    image: '/products/maca-v2-01.png',
    gallery: [
      '/products/maca-v2-01.png',
      '/products/maca-nature.jpg',
      '/products/maca-v2-02.png',
      '/products/maca-v2-03.png',
      '/products/maca-v2-04.jpeg',
      '/products/maca-v2-05.jpeg',
      '/products/maca-v2-06.jpeg',
      '/products/maca-v2-07.jpeg',
    ],
    name: 'Black Maca',
    subtitle: "Strength · Stamina · Drive",
    tagline: "Peruvian black maca root",
    category: 'adaptogen',
    categoryLabel: 'Adaptogen',
    tier: 'SPECIALIST',
    accent: 'from-ink-700 to-amber-dark',
    bottleType: 'capsule',
    description: "Black maca from the Peruvian Andes for strength, stamina and drive.",
    variants: [{ id: 'maca-60', label: '60 capsules', sub: '30 days', price: 1800 }],
    mckinsey: {
      who: 'Stamina + libido + mood',
      pain: 'Energy dips, mood volatility',
      proof: 'Gonzales GF — black maca specifically for male sexual desire',
      protocol: '1 cap AM',
      partner: 'Tongkat Ali',
    },
    pdp: {
      heroClaim: "The Andean root grown high on the Junín plateau in Peru. Black maca, concentrated 10:1, for strength, stamina and drive. Two capsules a day.",
      metrics: [
        {
          "label": "Extract strength",
          "value": "10:1"
        },
        {
          "label": "Per serving",
          "value": "1,000 mg"
        },
        {
          "label": "Daily dose",
          "value": "2 caps"
        },
        {
          "label": "Days per bottle",
          "value": "30"
        },
        {
          "label": "Grown at",
          "value": "4,100 m"
        }
      ],
      problem: {
        "title": "Low drive. Low energy. Low mood?",
        "body": "Stress and long days quietly drain your drive. Black maca, the rarest of the three maca colours, has been eaten in the Andes for strength and stamina for over 2,000 years."
      },
      mechanism: {
        "eyebrow": "The Primal difference",
        "title": "Why Black Maca works",
        "steps": [
          {
            "h": "Black, not yellow",
            "b": "Most maca sold is the common yellow kind. Black is the rarer root, the one prized for men."
          },
          {
            "h": "Grown at 4,100 metres",
            "b": "It grows on Peru's Junín plateau, where thin air and cold make the root potent."
          },
          {
            "h": "Balance, not a hormone",
            "b": "Black maca supports natural hormone balance. It is not a hormone and not a steroid."
          }
        ]
      },
      evidence: [
        {
          "study": "Gonzales G.F. et al., Andrologia 2002",
          "finding": "Maca for 12 weeks improved sexual desire in men, independent of mood or testosterone levels.",
          "source": "doi:10.1046/j.1439-0272.2002.00519.x"
        }
      ],
      protocol: {
        "early": true,
        "eyebrow": "Daily drive, made simple",
        "title": "Two capsules. Every morning.",
        "labels": [
          "When",
          "How much",
          "How",
          "How long"
        ],
        "when": "After breakfast.",
        "how": "2 capsules (1,000 mg).",
        "withWhat": "With a glass of water.",
        "cycle": "Daily. Best results with 8–12 weeks on, then 2 weeks off."
      },
      whoFor: [
        "Men whose drive and mood have dipped",
        "Lifters who want more intensity and faster repair",
        "Vegans (maca is plant-based)"
      ],
      whoNotFor: [
        "Under 18",
        "On thyroid medication, without a doctor's advice",
        "Pregnant or breastfeeding"
      ],
      benefitsHeading: "What Black Maca does for you.",
      benefits: [
        {
          "icon": "arm",
          "title": "Muscle Size & Strength",
          "line": "Supports muscle growth and strength."
        },
        {
          "icon": "bolt",
          "title": "Drive & Workout Intensity",
          "line": "Sharper mental drive and harder training."
        },
        {
          "icon": "scale",
          "title": "Natural Hormone Balance",
          "line": "Supports your body's own balance, naturally."
        },
        {
          "icon": "leaf",
          "title": "Stress & Repair",
          "line": "Helps reduce stress and speeds up post-training repair."
        },
        {
          "icon": "dumbbell",
          "title": "Stamina",
          "line": "Energy that lasts the whole day."
        },
        {
          "icon": "flame",
          "title": "Libido",
          "line": "Supports desire and sexual vitality."
        }
      ],
      timeline: [
        {
          "week": "Week 1",
          "icon": "leaf",
          "what": "Steadier mood."
        },
        {
          "week": "Week 2",
          "icon": "bolt",
          "what": "More energy through the day."
        },
        {
          "week": "Week 3",
          "icon": "flame",
          "what": "Your drive picks up."
        },
        {
          "week": "Week 4",
          "icon": "arm",
          "what": "Strength and stamina feel stronger."
        }
      ],
      faq: [
        {
          "q": "Black, red or yellow maca?",
          "a": "Black is the rarest and the one prized for men. Red is mostly for women and yellow is the common type. We only use black."
        },
        {
          "q": "Is it a hormone or a steroid?",
          "a": "No. Black maca is a plant root. It supports your natural hormone balance and does not contain hormones."
        },
        {
          "q": "How do I take it?",
          "a": "2 capsules after breakfast with water, every day."
        }
      ],
      stackWith: ['trex-tongkat', 'trex-cordyceps'],
      reviews: [
        { ...sharedReviewSeed[5], title: 'Mood + stamina, both lifted', body: 'Did not expect mood improvement. But after 3 weeks, I just felt steadier — at work and at home.', time: '5 weeks ago' },
      ],
    },
  },

  /* ============================================================
     RECOVERY LAYER · Liver Detox
  ============================================================ */
  {
    id: 'trex-liver',
    shopCategory: 'liver',
    image: '/products/liver-v2-01.png',
    gallery: [
      '/products/liver-v2-01.png',
      '/products/liver-v2-02.png',
      '/products/liver-v2-03.png',
      '/products/liver-v2-04.png',
      '/products/liver-v2-05.jpeg',
      '/products/liver-v2-06.jpeg',
      '/products/liver-v2-07.jpeg',
      '/products/liver-v2-08.jpeg',
    ],
    name: 'Liver Detox',
    subtitle: "Cleanse · Absorb · Renew",
    tagline: "The scrubber for your liver",
    category: 'adaptogen',
    categoryLabel: 'Recovery',
    tier: 'RECOVERY',
    accent: 'from-forest to-amber-dark',
    bottleType: 'capsule',
    description: "A 13-herb Ayurvedic formula to support your liver and digestion.",
    variants: [{ id: 'liver-60', label: '60 capsules', sub: '30 days', price: 1800 }],
    mckinsey: {
      who: 'Hard-living lifter',
      pain: 'Alcohol + processed food load on liver',
      proof: 'Silymarin 80% standardized; Abenavoli systematic review',
      protocol: 'Cycle 2 weeks/quarter',
      partner: 'T-Rex (mandatory if on cycle)',
    },
    pdp: {
      heroClaim: "The scrubber for your liver. 13 Ayurvedic herbs and milk thistle that help you detox, digest more and get more out of every meal. Two capsules a day.",
      metrics: [
        {
          "label": "Ayurvedic herbs",
          "value": "13"
        },
        {
          "label": "Hero herb",
          "value": "Milk thistle"
        },
        {
          "label": "Daily dose",
          "value": "2 caps"
        },
        {
          "label": "Days per bottle",
          "value": "30"
        },
        {
          "label": "Ayurvedic",
          "value": "Proprietary medicine"
        }
      ],
      problem: {
        "title": "Heavy food. Late nights. Tired liver.",
        "body": "Your liver handles everything you eat, drink and take, including your supplements. When it is overloaded, energy, digestion and recovery all suffer."
      },
      mechanism: {
        "eyebrow": "The Primal difference",
        "title": "Why Liver Detox works",
        "steps": [
          {
            "h": "Classic liver herbs",
            "b": "Kalmegh, Bhuiamla, Katki and Punarnava, used in Ayurveda for liver care for generations."
          },
          {
            "h": "Plus milk thistle",
            "b": "The best-known liver herb in the world, added to the classic blend at 100 mg."
          },
          {
            "h": "Better absorption",
            "b": "Pipul (long pepper) helps your body absorb the herbs and the protein you eat."
          }
        ]
      },
      evidence: [
        {
          "study": "Abenavoli L. et al., Phytotherapy Research 2018",
          "finding": "Milk thistle (silymarin) showed liver-protective effects across several clinical settings.",
          "source": "doi:10.1002/ptr.6171"
        }
      ],
      protocol: {
        "early": true,
        "eyebrow": "Daily liver care, made simple",
        "title": "Two capsules. Every morning.",
        "labels": [
          "When",
          "How much",
          "How",
          "How long"
        ],
        "when": "After breakfast.",
        "how": "2 capsules.",
        "withWhat": "With a glass of water.",
        "cycle": "Daily for 30 days. Repeat after any heavy period."
      },
      whoFor: [
        "Men who eat out often",
        "Anyone who drinks socially",
        "Lifters on long supplement stacks",
        "Anyone who wants lighter digestion"
      ],
      whoNotFor: [
        "Under 18",
        "Existing liver disease or on regular medication, without a doctor's advice",
        "Pregnant or breastfeeding",
        "Lactose intolerance (contains lactose)"
      ],
      benefitsHeading: "What Liver Detox does for you.",
      benefits: [
        {
          "icon": "leaf",
          "title": "A Scrubber for Your Liver",
          "line": "Supports your liver's natural cleansing, every day."
        },
        {
          "icon": "dumbbell",
          "title": "Enhanced Protein Absorption",
          "line": "Helps your body absorb and use the protein you eat."
        },
        {
          "icon": "bolt",
          "title": "Get More Out of Your Diet",
          "line": "More of every meal goes to work for you."
        },
        {
          "icon": "flame",
          "title": "Absorb More, Digest More",
          "line": "Bitter Ayurvedic herbs that support appetite and digestion."
        },
        {
          "icon": "drop",
          "title": "Detox Your Body",
          "line": "Helps clear toxins and metabolic waste."
        },
        {
          "icon": "shield",
          "title": "Freshen Up Your Cells",
          "line": "Supports cell renewal and regeneration."
        },
        {
          "icon": "arm",
          "title": "Metabolism & Energy",
          "line": "Supports metabolism and steady daily energy."
        },
        {
          "icon": "scale",
          "title": "Lighter, Balanced Gut",
          "line": "Feel lighter after heavy meals."
        },
        {
          "icon": "heart",
          "title": "Recover From the Weekend",
          "line": "Support after late nights, rich food and social drinks."
        }
      ],
      timeline: [
        {
          "week": "Week 1",
          "icon": "leaf",
          "what": "Lighter digestion."
        },
        {
          "week": "Week 2",
          "icon": "bolt",
          "what": "More daily energy."
        },
        {
          "week": "Week 3",
          "icon": "dumbbell",
          "what": "Better appetite and absorption."
        },
        {
          "week": "Week 4",
          "icon": "scale",
          "what": "You feel cleaner and lighter."
        }
      ],
      faq: [
        {
          "q": "What is inside?",
          "a": "13 Ayurvedic herbs (Giloy, Rohitak, Mutha, Katki, Daruharidra, Kule khara, Khetpapra, Bhuiamla, Pipul, Kalmegh, Chirata, Punarnava) plus milk thistle. Every dose is on the bottle."
        },
        {
          "q": "Do I need this if I don't drink?",
          "a": "It is not only for drinkers. Heavy food, long hours and long supplement use also load the liver."
        },
        {
          "q": "Can I take it with T-REX?",
          "a": "Yes. They work well together. Take 2 capsules after breakfast with water."
        }
      ],
      stackWith: ['trex-liquid'],
      reviews: [
        { ...sharedReviewSeed[2], title: 'My quarterly reset', body: 'Run a 14-day cycle every 3 months between training blocks. Feel cleaner afterward — bloodwork ALT/AST are stable.', time: '3 months ago' },
      ],
    },
  },

  /* ============================================================
     PERFORMANCE LAYER · Hydra Muscle
  ============================================================ */
  {
    id: 'hydra-muscle',
    shopCategory: 'strength',
    image: '/products/hydra-muscle/1.png',
    gallery: [
      '/products/hydra-muscle/1.png',
      '/products/hydra-muscle/2.jpg',
      '/products/hydra-muscle/3.jpg',
      '/products/hydra-muscle/4.jpg',
      '/products/hydra-muscle/5.jpg',
      '/products/hydra-muscle/6.jpg',
      '/products/hydra-muscle/7.jpg',
      '/products/hydra-muscle/8.jpg',
    ],
    name: 'Hydra Muscle',
    subtitle: "Creatine · Hydration",
    tagline: "Creatine + pink salt hydration",
    category: 'hydration',
    categoryLabel: 'Hydration',
    tier: 'PERFORMANCE',
    accent: 'from-amber-light to-amber',
    bottleType: 'tub',
    badge: 'New',
    description: "3 g creatine with Himalayan pink salt, coconut water and magnesium. Salted strawberry.",
    variants: [
      { id: 'hydra-1', label: '250g', sub: '25 servings · salted strawberry', price: 1200 },
      // Two tubs at the single-tub price. prepaidOnly because a BOGO shipped COD
      // costs two units plus round-trip freight if it comes back as an RTO.
      { id: 'hydra-2pk', label: 'Double Pack — 2 × 250g', sub: '50 servings · salted strawberry',
        price: 1200, compareAt: 2400, save: 'Save ₹1,200', prepaidOnly: true, popular: true },
    ],
    mckinsey: {
      who: 'Active training days',
      pain: 'Cramping, hydration, mid-set strength',
      proof: 'Creatine — most validated supplement in sports science',
      protocol: '1 scoop intra-workout',
      partner: 'Cordyceps',
    },
    pdp: {
      heroClaim: "3 g pure creatine with Himalayan pink salt, coconut water and magnesium. Strength and hydration in one scoop. Salted strawberry.",
      metrics: [
        {
          "label": "Creatine per scoop",
          "value": "3 g"
        },
        {
          "label": "Pure creatine",
          "value": "99.9%"
        },
        {
          "label": "Servings",
          "value": "25"
        },
        {
          "label": "Salted flavour",
          "value": "Strawberry"
        },
        {
          "label": "Sweetened with",
          "value": "Stevia"
        }
      ],
      problem: {
        "title": "Cramping mid-set? Flat by rep eight?",
        "body": "Indian heat drains water and salts fast. Creatine builds strength, and this one also brings the salts to keep you hydrated while you train."
      },
      mechanism: {
        "eyebrow": "The Primal difference",
        "title": "Why Hydra Muscle works",
        "steps": [
          {
            "h": "Creatine for strength",
            "b": "3 g of 99.9% pure creatine monohydrate, the most researched supplement in sport."
          },
          {
            "h": "Salts for hydration",
            "b": "Himalayan pink salt, coconut water and magnesium replace what you sweat out."
          },
          {
            "h": "Better together",
            "b": "Creatine pulls water into your muscles. The salts make sure there is water to pull."
          }
        ]
      },
      evidence: [
        {
          "study": "Kreider R.B. et al., JISSN 2017 position statement",
          "finding": "Creatine monohydrate is the gold-standard supplement for strength and lean mass, and the most-studied in history.",
          "source": "doi:10.1186/s12970-017-0173-z"
        }
      ],
      protocol: {
        "early": true,
        "eyebrow": "Daily strength, made simple",
        "title": "One scoop. Every day.",
        "labels": [
          "When",
          "How much",
          "How",
          "How long"
        ],
        "when": "Before or during your workout.",
        "how": "1 scoop (10 g).",
        "withWhat": "Mix in 300–500 ml of water and sip through the session. On rest days, take it in the morning.",
        "cycle": "Daily."
      },
      whoFor: [
        "Lifters and athletes who train in the heat",
        "Anyone chasing strength gains",
        "Gym-goers who cramp or tire early"
      ],
      whoNotFor: [
        "Under 18",
        "Kidney issues, without a doctor's advice",
        "Pregnant or breastfeeding"
      ],
      benefitsHeading: "What Hydra Muscle does for you.",
      benefits: [
        {
          "icon": "arm",
          "title": "Strength & Power",
          "line": "More force on your heaviest sets."
        },
        {
          "icon": "drop",
          "title": "Hydration",
          "line": "Replaces water and salts lost in sweat."
        },
        {
          "icon": "bolt",
          "title": "Fewer Cramps",
          "line": "Helps replace the salts you lose in hot sessions."
        },
        {
          "icon": "leaf",
          "title": "Recovery",
          "line": "Supports faster recovery between workouts."
        },
        {
          "icon": "dumbbell",
          "title": "Muscle Fullness",
          "line": "Creatine helps muscles hold more water and look fuller."
        },
        {
          "icon": "flame",
          "title": "Endurance",
          "line": "Keep your output up through the last set."
        }
      ],
      timeline: [
        {
          "week": "Week 1",
          "icon": "drop",
          "what": "Better hydration in workouts."
        },
        {
          "week": "Week 2",
          "icon": "bolt",
          "what": "Fewer cramps."
        },
        {
          "week": "Week 3",
          "icon": "dumbbell",
          "what": "A rep or two more per set."
        },
        {
          "week": "Week 4",
          "icon": "arm",
          "what": "Strength and fullness start to show."
        }
      ],
      faq: [
        {
          "q": "Do I need a loading phase?",
          "a": "No. Taking 1 scoop daily fills your muscles in about 4 weeks, with no stomach upset."
        },
        {
          "q": "Is creatine safe?",
          "a": "It is the most-studied supplement in sport and is safe for healthy adults at this dose. Check with a doctor if you have kidney issues."
        },
        {
          "q": "How do I take it?",
          "a": "Mix 1 scoop (10 g) in 300–500 ml of water. Take it before or during your workout, or in the morning on rest days."
        }
      ],
      stackWith: ['trex-cordyceps', 'trex-liquid'],
      reviews: [
        { ...sharedReviewSeed[2], title: 'Finally an Indian creatine that hydrates', body: 'I used to mix creatine with electrolyte tablets separately. This is one scoop, better taste, same result. Done.', time: '1 month ago' },
      ],
    },
  },

  /* ============================================================
     FUEL LAYER · MAMMOTH Cream of Rice
     All copy is taken from the printed pouch (front + back). The
     customer testimonials are shared with the homepage (Reviews.jsx).
  ============================================================ */
  {
    id: 'mammoth-cream-of-rice',
    shopCategory: 'cream-of-rice',
    // Renders with LightProductDetail (cream/white page) instead of the dark PDP.
    theme: 'light',
    image: '/products/mammoth/12-front-gradient.jpg',
    gallery: [
      '/products/mammoth/12-front-gradient.jpg',
      '/products/mammoth/aplus/fast-carb-fuel.jpg',
      '/products/mammoth/aplus/rich-texture.jpg',
      '/products/mammoth/aplus/three-flavours-gym.jpg',
      '/products/mammoth/14-pouring.jpg',
      '/products/mammoth/23-breakdown-square.jpg',
      '/products/mammoth/24-why-it-works.jpg',
      '/products/mammoth/15-premium-hero.jpg',
      '/products/mammoth/16-floating.jpg',
      '/products/mammoth/gallery-how-to.jpg',
      '/products/mammoth/gallery-benefits.jpg',
      '/products/mammoth/19-nutrition.jpg',
      '/products/mammoth/20-back.jpg',
      '/products/proton/lifestyle/proton-mammoth-box.jpg',
    ],
    name: 'MAMMOTH',
    subtitle: 'Cream of Rice · Hazelnut Praline Tart',
    tagline: '22 g fast carbs · 0 g added sugar',
    category: 'fuel',
    categoryLabel: 'Fuel',
    tier: 'PERFORMANCE',
    accent: 'from-amber-light to-rust',
    bottleType: 'pouch',
    badge: 'New',
    description: 'Instant cream of rice in hazelnut praline tart flavour. 22 g fast-digesting carbs per serve, zero added sugar. 1 kg, 33 servings.',
    // Bundle deals (confirmed 2026-12-02): pack of 2 ₹2,999, pack of 3 ₹4,299.
    // `units` = pouches in the pack, used for the per-pouch price on the page.
    variants: [
      { id: 'mammoth-1kg', label: '1 kg pouch', sub: '33 servings · hazelnut praline tart', price: 1599, compareAt: 1800, save: 'Save ₹201', units: 1 },
      { id: 'mammoth-2pk', label: 'Pack of 2', sub: '2 kg · 66 servings', price: 2999, compareAt: 3600, save: 'Save ₹601', units: 2 },
      { id: 'mammoth-3pk', label: 'Pack of 3', sub: '3 kg · 99 servings', price: 4299, compareAt: 5400, save: 'Save ₹1,101', units: 3, popular: true },
    ],
    mckinsey: {
      who: 'Breakfast and training days',
      pain: 'Quick, easy-to-digest carbs before or after training',
      proof: '22 g carbohydrates per serve, 0 g added sugar',
      protocol: '1 scoop (30 g) in hot water or milk',
      partner: 'Hydra Muscle',
    },
    pdp: {
      favicon: '/products/mammoth/favicon.png',
      heroClaim: 'Pre-cooked, finely milled rice that turns into a creamy bowl in minutes. 22 g fast-digesting carbs per serve, zero added sugar, and the taste of a hazelnut praline tart.',
      // Short reel shown beside the purchase card (compressed copy of the ad reel).
      video: {
        src: '/products/mammoth/video/mammoth-how-it-tastes.mp4',
        poster: '/products/mammoth/video/mammoth-how-it-tastes-poster.jpg',
        length: '19 sec',
        title: 'See it in the bowl',
        caption: 'One scoop, water or milk, stir. Ready in about a minute.',
      },
      metrics: [
        { label: 'Carbs per serve', value: '22 g' },
        { label: 'Added sugar', value: '0 g' },
        { label: 'Servings', value: '33' },
        { label: 'Ready in', value: '60 sec' },
        { label: 'Gluten', value: 'Free' },
      ],
      problem: {
        title: 'Need fuel that sits easy?',
        body: 'Early sessions, long days, or straight after the gym, you need carbs your stomach can handle. MAMMOTH is pre-cooked rice, milled fine, so it turns into a smooth, creamy bowl in a minute and digests easily.',
      },
      mechanism: {
        eyebrow: 'Smart carbs. Real fuel.',
        title: 'Why MAMMOTH works',
        steps: [
          { h: 'Easy to digest', b: 'Packed with easy-to-digest carbohydrates from pre-cooked rice.' },
          { h: 'Fuels your body', b: '22 g carbohydrates per serve for ready energy.' },
          { h: 'Kickstart or recharge', b: 'Ideal to start your day, or to recharge after a workout.' },
        ],
      },
      protocol: {
        early: true,
        image: '/products/mammoth/aplus/scoop-stir-smile.jpg',
        imageAlt: 'A hand lifting a spoonful of MAMMOTH Cream of Rice from a bowl',
        eyebrow: 'How to prepare',
        title: 'One scoop. One minute.',
        labels: ['Scoop', 'Add', 'Rest', 'Microwave'],
        when: '1 scoop (30 g) into a bowl.',
        how: 'Add 150–200 ml hot water or milk and stir well.',
        withWhat: 'Rest 1 minute, stir again and enjoy.',
        cycle: 'Or mix 1 scoop with 150–200 ml water or milk in a microwave-safe bowl and heat for 60–90 seconds.',
      },
      recipes: {
        leadImage: '/products/mammoth/recipes/three-ways.jpg',
        leadImageAlt: 'MAMMOTH Cream of Rice as a hot bowl, a frozen dessert and a smoothie',
        eyebrow: 'Hazelnut praline tart',
        title: ['One scoop.', 'Six ways to love it.'],
        sub: 'Hot, frozen, blended, baked or loaded with toppings. Same scoop, your way.',
        note: 'Serving ideas. Extra ingredients and toppings change the nutrition values shown on the label.',
        // Strip under the carousel. Lines come from the pack; no health claims.
        uses: [
          { icon: 'grain', label: 'Clean carbs', line: 'From pre-cooked rice' },
          { icon: 'sun', label: 'Breakfast fuel', line: 'Ready in 60 seconds' },
          { icon: 'bolt', label: 'Pre-workout energy', line: '22 g carbs per serve' },
          { icon: 'dumbbell', label: 'Muscle fuel', line: 'Refill and recover after training' },
          { icon: 'dessert', label: 'Dessert fix', line: '0 g added sugar' },
        ],
        items: [
          {
            n: '01', tag: 'The classic', name: 'The hot bowl', time: '1 min',
            image: '/products/mammoth/recipes/hot-bowl.jpg', alt: 'A steaming bowl of MAMMOTH Cream of Rice topped with chopped hazelnuts',
            blurb: 'How it was made to be eaten: warm, smooth and ready in a minute.',
            tags: [{ icon: 'sun', label: 'Breakfast fuel' }, { icon: 'grain', label: 'Clean carbs' }],
            ingredients: ['1 scoop (30 g) MAMMOTH', '150–200 ml hot water or milk', 'Chopped hazelnuts, if you like'],
            steps: [
              { icon: 'scoop', text: 'Add the scoop to a bowl.' },
              { icon: 'pour', text: 'Pour in the hot water or milk.' },
              { icon: 'stir', text: 'Stir well, rest 1 minute, stir again and enjoy.' },
            ],
          },
          {
            n: '02', tag: 'The dessert', name: 'Frozen hazelnut dessert', time: '30 min',
            image: '/products/mammoth/recipes/frozen-dessert-v2.jpg', alt: 'Frozen hazelnut praline dessert made with MAMMOTH Cream of Rice',
            blurb: 'Make it thicker, chill it, and it eats like a hazelnut custard.',
            tags: [{ icon: 'dessert', label: 'Dessert fix' }, { icon: 'grain', label: '0 g added sugar' }],
            ingredients: ['1 scoop (30 g) MAMMOTH', 'A little less milk than usual (about 100 ml)', 'Crushed hazelnuts to finish'],
            steps: [
              { icon: 'stir', text: 'Stir the scoop into the milk until thick and smooth.' },
              { icon: 'freeze', text: 'Let it cool, then freeze for about 30 minutes.' },
              { icon: 'bowl', text: 'Stir, scoop and top with crushed hazelnuts.' },
            ],
          },
          {
            n: '03', tag: 'The blend', name: 'Praline smoothie', time: '2 min',
            image: '/products/mammoth/recipes/smoothie-v2.jpg', alt: 'A MAMMOTH Cream of Rice hazelnut praline smoothie',
            blurb: 'Cold, creamy and quick when you are out of the door.',
            tags: [{ icon: 'bolt', label: 'Pre-workout energy' }, { icon: 'sun', label: 'On the go' }],
            ingredients: ['1 scoop (30 g) MAMMOTH', '1 banana', '200 ml cold milk', 'A few ice cubes'],
            steps: [
              { icon: 'scoop', text: 'Add everything to a blender.' },
              { icon: 'blender', text: 'Blend until completely smooth.' },
              { icon: 'shaker', text: 'Pour into a glass or shaker and drink straight away.' },
            ],
          },
          {
            n: '04', tag: 'The fresh one', name: 'Fruit bowl', time: '2 min',
            image: '/products/mammoth/recipes/fruit-bowl-v2.jpg', alt: 'MAMMOTH Cream of Rice bowl topped with strawberries, blueberries and banana',
            blurb: 'Hazelnut praline and fresh fruit is a combination that just works.',
            tags: [{ icon: 'sun', label: 'Breakfast fuel' }, { icon: 'grain', label: 'Clean carbs' }],
            ingredients: ['1 scoop (30 g) MAMMOTH', '150–200 ml hot water or milk', 'Strawberries, banana or blueberries'],
            steps: [
              { icon: 'bowl', text: 'Make the classic hot bowl.' },
              { icon: 'fruit', text: 'Slice the fruit on top.' },
              { icon: 'crunch', text: 'Add a few chopped hazelnuts for crunch.' },
            ],
          },
          {
            n: '05', tag: 'The loaded one', name: 'Granola, nuts & peanut butter bowl', time: '2 min',
            image: '/products/mammoth/recipes/granola-bowl-v2.jpg', alt: 'MAMMOTH Cream of Rice bowl with granola, nuts and peanut butter',
            blurb: 'A bowl with crunch, for the mornings you want it to be a proper meal.',
            tags: [{ icon: 'dumbbell', label: 'Muscle fuel' }, { icon: 'bolt', label: 'Post-workout refuel' }],
            ingredients: ['1 scoop (30 g) MAMMOTH', '150–200 ml hot water or milk', 'Granola and crushed nuts', '1 tsp peanut butter'],
            steps: [
              { icon: 'bowl', text: 'Make the classic hot bowl.' },
              { icon: 'crunch', text: 'Top with granola and crushed nuts.' },
              { icon: 'drizzle', text: 'Finish with a drizzle of peanut butter.' },
            ],
          },
          {
            n: '06', tag: 'The baked one', name: 'Baked rice bread', time: '15 min',
            image: '/products/mammoth/recipes/rice-bread.jpg', alt: 'A sliced loaf of baked rice bread made with MAMMOTH Cream of Rice, with the pouch behind it',
            blurb: 'A soft, hazelnut-scented loaf for when you want your carbs in a slice.',
            tags: [{ icon: 'sun', label: 'Breakfast fuel' }, { icon: 'grain', label: 'Clean carbs' }],
            ingredients: ['2 scoops (60 g) MAMMOTH', '1 egg', '3 tbsp milk', '½ tsp baking powder'],
            steps: [
              { icon: 'stir', text: 'Whisk everything into a thick, smooth batter.' },
              { icon: 'pour', text: 'Pour into a small greased loaf tin or mug.' },
              { icon: 'crunch', text: 'Bake at 180 °C for about 15 minutes, cool, then slice.' },
            ],
          },
        ],
      },
      whoFor: [
        'Breakfast before an early session',
        'A recharge after your workout',
        'Anyone who wants easy-to-digest carbs with no added sugar',
      ],
      whoNotFor: [
        'Milk allergy (contains milk)',
        'Anyone who avoids sucralose',
      ],
      // A+ images placed down the page (4:5 social designs).
      aplus: {
        benefits: { src: '/products/mammoth/aplus/callouts.jpg', alt: 'MAMMOTH pouch with callouts: refill and recover, easy to digest, ready in 60 seconds, fast energy' },
        nutrition: { src: '/products/mammoth/aplus/zero-sugar.jpg', alt: 'Zero added sugar, gluten free: MAMMOTH Cream of Rice' },
        closing: { src: '/products/mammoth/aplus/real-fuel.jpg', alt: 'A hand holding a bowl of MAMMOTH Cream of Rice: a bowl full of real fuel' },
      },
      // Every MAMMOTH value here is on the printed pouch; oats values are general
      // facts about plain oats. No health-outcome claims.
      comparison: {
        eyebrow: 'Why switch',
        title: 'MAMMOTH vs regular oats',
        cols: ['MAMMOTH Cream of Rice', 'Regular oats'],
        packImage: '/products/mammoth/12-front-gradient.jpg',
        rows: [
          ['Ready in', 'clock', '60 seconds, just add hot water or milk', 'Usually needs cooking'],
          ['Texture', 'stir', 'Smooth and creamy, like a pudding', 'Chewy and flaky'],
          ['Taste', 'dessert', 'Hazelnut praline tart', 'Plain unless you flavour it'],
          ['Before training', 'dumbbell', 'Low in fibre (0.6 g per serve), so it sits light', 'High in fibre, which can feel heavy just before a session'],
          ['Carbs', 'bolt', '22 g fast-digesting carbs per serve', 'Slower-digesting carbs'],
          ['Added sugar', 'sugar', '0 g', 'Plain oats 0 g; flavoured packs often add sugar'],
          ['Gluten', 'grain', 'Gluten free', 'Often processed with wheat unless certified'],
          ['A full bowl', 'bowl', 'Easy to finish', 'A thick bowl can be hard to get through'],
        ],
        note: 'Comparison with plain rolled oats. MAMMOTH values per 30 g serve, from the pack.',
      },
      teaser: {
        id: 'mammoth-strawberry-cheesecake',
        image: '/products/mammoth/strawberry-cheesecake-front.jpg',
        eyebrow: 'New flavour',
        title: 'Strawberry Cheesecake',
        line: 'Juicy strawberries, smooth vanilla cream and soft, golden layers. Coming soon.',
      },
      // Hooks, slider, process, fuel band, training, testing, bundle: same section
      // components as PROTON. Numbers are from the pouch. No GI / insulin / blood
      // sugar claims: they are not on the pack and not substantiated.
      hooks: [
        { h: 'Tastes like cheating. Isn\'t.', b: 'Hazelnut praline tart flavour with 0 g added sugar. Dessert for breakfast, and still on the plan.' },
        { h: 'Oats had their chance.', b: 'Smooth, creamy and ready in 60 seconds. No cooking, and no chewing your way through a bowl.' },
        { h: 'A treat that trains with you.', b: '22 g fast-digesting carbs and only 0.6 g fibre per serve, so it sits light before a session.' },
      ],
      inside: {
        eyebrow: 'Inside MAMMOTH',
        title: 'What is in every scoop',
        items: [
          { icon: 'grain', image: '/products/mammoth/inside/rice-flour.jpg', name: 'Pre-cooked rice flour', amount: '22 g carbs', line: 'Finely milled, so it turns creamy in a minute.' },
          { icon: 'milk', image: '/products/mammoth/inside/milk-powder.jpg', name: 'Skimmed milk powder', line: 'For the creamy, pudding-like texture.' },
          { icon: 'cocoa', image: '/products/mammoth/inside/cocoa.jpg', name: 'Cocoa powder', line: 'The rich chocolate notes in the tart.' },
          { icon: 'nut', image: '/products/mammoth/inside/hazelnut-praline.jpg', name: 'Hazelnut praline flavour', line: 'Silky hazelnut cream and caramelised praline.' },
          { icon: 'drop', image: '/products/mammoth/inside/zero-sugar.jpg', name: 'Zero added sugar', amount: '0 g', line: 'Sweetened with sucralose, a non-caloric sweetener.' },
          { icon: 'shield', image: '/products/mammoth/inside/gluten-free.jpg', name: 'Gluten free', line: 'With no added preservatives.' },
        ],
      },
      // Fast-carbs band and recipes sit right after the ingredient slider;
      // the process slider sits near the bottom, above testing.
      fuelFirst: true,
      process: {
        eyebrow: 'From grain to bowl',
        title: 'How cream of rice is made',
        sub: 'Six steps turn plain rice into a bowl that is ready in a minute.',
        items: [
          { icon: 'grain', image: '/products/mammoth/process/select.jpg', alt: 'Raw rice spilling from a wooden scoop', h: 'Select', b: 'It starts with rice, chosen for a clean, neutral taste.' },
          { icon: 'flame', image: '/products/mammoth/process/pre-cook.jpg', alt: 'A steaming pot of cooked rice', h: 'Pre-cook', b: 'The rice is cooked first, so you never have to.' },
          { icon: 'sun', image: '/products/mammoth/process/dry.jpg', alt: 'Cooked rice spread on a steel tray to dry', h: 'Dry', b: 'It is dried back down to lock in the cooked texture.' },
          { icon: 'mill', image: '/products/mammoth/process/mill.jpg', alt: 'A mound of finely milled rice flour beside a sieve', h: 'Mill', b: 'Then milled fine, which is what makes it smooth, not grainy.' },
          { icon: 'bowl', image: '/products/mammoth/process/blend.jpg', alt: 'Rice flour, cocoa and milk powder with hazelnuts', h: 'Blend', b: 'Blended with milk powder, cocoa and hazelnut praline flavour.' },
          { icon: 'test', image: '/products/mammoth/process/pack.jpg', alt: 'The MAMMOTH pouch beside a jar of the powder', h: 'Test & pack', b: 'Tested, then sealed in a 1 kg resealable pouch.' },
        ],
      },
      lowPurine: {
        icon: 'bolt',
        eyebrow: 'Smart carbs',
        title: 'Fast carbs. On purpose.',
        body: 'MAMMOTH is pre-cooked, finely milled rice: carbohydrates that digest fast and sit light. 22 g per serve, with zero added sugar.',
        points: [
          { h: 'Any time of day', b: 'Ideal to start your day, or to recharge after a workout.' },
          { h: 'Fuel for training', b: '22 g carbohydrates per serve for ready energy.' },
          { h: 'Zero added sugar', b: '0 g added sugar per serve. The 3.7 g of sugar is naturally occurring, from the milk powder.' },
        ],
      },
      training: {
        eyebrow: 'Trusted by athletes globally',
        title: 'Built to make consistency easy',
        sub: 'Cream of rice is trusted by athletes globally. Most carb sources are either bland or loaded with sugar. MAMMOTH gives you 22 g of fast-digesting carbohydrates with zero added sugar, in a flavour you actually look forward to. No added sugar. No cooking. Just carbs that work.',
        images: [
          { src: '/products/mammoth/training/athlete-her.jpg', alt: 'A woman eating a bowl of cream of rice on a gym bench after training' },
          { src: '/products/mammoth/training/athlete-him.jpg', alt: 'A man eating a bowl of cream of rice on a gym bench after training' },
        ],
        caption: 'Breakfast, pre-workout or post-workout.',
        tiles: [
          { h: 'Energy', value: '22 g', b: 'Carbohydrates per serve. Carbs are the fuel your muscles reach for first when you train.' },
          { h: 'Light on the gut', value: '0.6 g', b: 'Fibre per serve. Pre-cooked, finely milled rice is easy to digest.' },
          { h: 'Added sugar', value: '0 g', b: 'A dessert flavour with zero added sugar.' },
          { h: 'Ready in', value: '60 sec', b: 'Hot water or milk, stir, done. No cooking.' },
        ],
        note: 'Values per 30 g serve, from the pack.',
      },
      // Tests as stated by the brand (2026-12-07). Facility line is from the pack.
      testing: {
        eyebrow: 'Every batch',
        title: 'Tested before it ships',
        items: [
          { icon: 'test', h: 'Heavy metals testing', b: 'Every batch is tested for lead, arsenic, mercury and cadmium.' },
          { icon: 'shield', h: 'Aflatoxins testing', b: 'Every batch is tested for aflatoxins, toxins made by moulds that can grow on grains.' },
          { icon: 'leaf', h: 'Pesticides screening', b: 'Every batch is screened for pesticide residues.' },
          { icon: 'yeast', h: 'Microbial safety testing', b: 'Every batch is tested for harmful bacteria, yeast and mould.' },
          { icon: 'vat', h: 'Made in a US FDA-registered facility', b: 'Manufactured in a US FDA-registered facility (Registration No. 15355341406) that is ISO 22000:2018 certified. FSSAI Lic. No. 13326998000382.' },
        ],
        note: 'Scan the QR code on the pouch for manufacturer and product details.',
      },
      boughtTogether: {
        eyebrow: 'Carbs + protein',
        title: 'Frequently bought together',
        ids: ['mammoth-cream-of-rice', 'proton-fermented-yeast-protein'],
        note: 'Pay online and save a further ₹200 at checkout.',
      },
      benefitsHeading: 'What MAMMOTH does for you.',
      benefits: [
        { icon: 'leaf', title: 'Easy to Digest', line: 'Pre-cooked rice, finely milled.' },
        { icon: 'bolt', title: 'Ready Energy', line: '22 g carbohydrates per serve.' },
        { icon: 'dumbbell', title: 'Refill & Recover', line: 'Designed for post-workout nutritional replenishment.' },
        { icon: 'shield', title: 'Zero Added Sugar', line: '0 g added sugar per serve.' },
        { icon: 'pot', title: 'Ready in 60 Seconds', line: 'Hot water or milk, stir, done.' },
        { icon: 'heart', title: 'Tastes Like Dessert', line: 'Hazelnut cream, caramelised praline, chocolate notes.' },
      ],
      faq: [
        { q: 'What does it taste like?', a: 'Like a hazelnut praline tart: silky hazelnut cream, caramelised praline and rich chocolate notes.' },
        { q: 'How do I make it?', a: 'Add 1 scoop (30 g) to a bowl, pour in 150–200 ml hot water or milk, stir, rest 1 minute and stir again. In the microwave, heat for 60–90 seconds.' },
        { q: 'How many carbs and calories per serve?', a: '22.3 g carbohydrates, 3.5 g protein and about 115 kcal per 30 g serve (made with water).' },
        { q: 'Is there any sugar in it?', a: 'Zero added sugar. It is sweetened with sucralose, a non-caloric sweetener. Total sugar is 3.7 g per serve, naturally occurring (from the milk powder).' },
        { q: 'When should I have it?', a: 'For breakfast, to start your day, or after a workout to recharge.' },
        { q: 'Does it contain allergens?', a: 'It contains milk. It is made in a facility that also processes soy and nuts.' },
        { q: 'How long does one pouch last?', a: 'The 1 kg pouch has 33 servings of 30 g.' },
      ],
      trustLine: 'FSSAI Lic. No. 13326998000382 · US FDA-registered, ISO 22000:2018 certified facility',
      // Wording matches the printed pack. The FDA mark sits beside the
      // "registered facility" wording only: never "FDA approved".
      trustBadges: [
        { logo: '/brand/certs/fssai.jpg', icon: 'fssai', title: 'FSSAI licensed', sub: 'Lic. No. 13326998000382' },
        { logo: '/brand/certs/fda.jpg', icon: 'factory', title: 'US FDA-registered facility', sub: 'Reg. No. 15355341406' },
        { icon: 'globe', title: 'ISO 22000:2018', sub: 'Certified facility' },
      ],
      // Light-page data, copied from the printed back label.
      eyebrow: 'Primal Nutrition · Cream of Rice',
      flavour: 'Hazelnut Praline Tart',
      flavourNote: 'Silky hazelnut cream, caramelised praline and rich chocolate notes.',
      quickStats: [
        { value: '115', unit: '', label: 'Calories' },
        { value: '22', unit: 'g', label: 'Carbs' },
        { value: '0', unit: 'g', label: 'Added sugar' },
        { value: '33', unit: '', label: 'Servings' },
      ],
      pills: ['Gluten free', '0 g added sugar', 'No added preservatives'],
      flavours: [
        { id: 'mammoth-cream-of-rice', label: 'Hazelnut Praline Tart', image: '/products/mammoth/12-front-gradient.jpg' },
        { id: 'mammoth-strawberry-cheesecake', label: 'Strawberry Cheesecake', image: '/products/mammoth/strawberry-cheesecake-front.jpg', comingSoon: true },
        { id: 'mammoth-cookie-dough', label: 'Cookie Dough', image: '/products/mammoth/cookie-dough-front.jpg', comingSoon: true },
      ],
      servingNote: 'Per serving: 1 scoop (30 g)',
      nutrition: {
        cols: ['Per 100 g', 'Per serve', '%RDA#'],
        rows: [
          ['Energy (kcal)', '384.59', '115.38', '5.77'],
          ['Protein (g)', '11.75', '3.53', '7.67'],
          ['Carbohydrates (g)', '74.34', '22.30', '--'],
          ['  Dietary Fibre (g)', '1.87', '0.56', '1.87'],
          ['  Total Sugar (g)', '12.25', '3.68', '--'],
          ['  Added Sugar (g)', '0', '0', '--'],
          ['Total Fat (g)', '4.47', '1.34', '2.00'],
          ['  Saturated Fat (g)', '2.68', '0.80', '3.64'],
          ['  PUFA (g)', '0.23', '0.07', '--'],
          ['  MUFA (g)', '1.56', '0.47', '--'],
          ['  Trans Fat (g)', '0', '0', '0.00'],
          ['Cholesterol (mg)', '0', '0', '--'],
          ['Sodium (mg)', '196.7', '59.01', '2.95'],
        ],
        note: 'Serving size 30 g · 33 servings. *%RDA as per ICMR guideline 2020; #%RDA per serving for an average adult per day, FSSAI (Labeling and Display) Regulation, 2020. -- RDA not established.',
      },
      ingredients: 'Rice Flour, Skimmed Milk Powder, Sodium Chloride, Cocoa Powder, Sweetener (INS 955), Anticaking Agent (INS 551) & Nature Identical Flavouring Substances.',
      allergens: 'Contains milk. Manufactured in the same facility which processes soy & nuts. Contains naturally occurring sugars. This contains sucralose (non-caloric sweetener).',
      labBadge: { top: 'Full', sub: 'Nutrition label ↗' },
      labelLinkText: 'View full nutrition label & ingredients →',
      ctaLine: '22 g carbs per serve. Zero added sugar. Ready in a minute.',
      ctaBadge: '0 g added sugar',
      stackWith: ['hydra-muscle', 'trex-liquid'],
      reviewPhotos: [
        '/products/reviews/mammoth-customer-1.jpg',
        '/products/reviews/mammoth-customer-2.jpg',
        '/products/reviews/mammoth-customer-3.jpg',
        '/products/reviews/mammoth-customer-4.jpg',
        '/products/reviews/mammoth-customer-5.jpg',
        '/products/reviews/mammoth-customer-6.jpg',
        '/products/reviews/mammoth-customer-7.jpg',
        '/products/reviews/mammoth-customer-8.jpg',
        '/products/proton/lifestyle/proton-mammoth-box.jpg',
      ],
      showTestimonials: true,
      reviews: [],
    },
  },

  /* ============================================================
     FUEL LAYER · MAMMOTH Cream of Rice · Strawberry Cheesecake
     COMING SOON. Copy is from the print file
     (Primal_Mammoth_Strawberry_Cheesecake_Pouch_1kg_Print.pdf, Dec 2026).
     Not listed in the shop and cannot be added to the cart.
     The price below is never shown while comingSoon is set.
  ============================================================ */
  {
    id: 'mammoth-strawberry-cheesecake',
    theme: 'light',
    comingSoon: true,
    unlisted: true,
    shopCategory: 'cream-of-rice',
    image: '/products/mammoth/strawberry-cheesecake-front.jpg',
    gallery: ['/products/mammoth/strawberry-cheesecake-front.jpg', '/products/mammoth/strawberry-cheesecake-back.jpg'],
    name: 'MAMMOTH',
    subtitle: 'Cream of Rice · Strawberry Cheesecake',
    tagline: '22 g fast carbs · 0 g added sugar',
    category: 'fuel',
    categoryLabel: 'Fuel',
    tier: 'PERFORMANCE',
    accent: 'from-amber-light to-rust',
    bottleType: 'pouch',
    badge: 'Coming soon',
    description: 'Instant cream of rice in strawberry cheesecake flavour. 22 g fast-digesting carbs per serve, zero added sugar. 1 kg, 33 servings.',
    variants: [
      { id: 'mammoth-sc-1kg', label: '1 kg pouch', sub: '33 servings · strawberry cheesecake', price: 1599, units: 1 },
    ],
    mckinsey: {
      who: 'Breakfast and training days',
      pain: 'Quick, easy-to-digest carbs before or after training',
      proof: '22 g carbohydrates per serve, 0 g added sugar',
      protocol: '1 scoop (30 g) in hot water or milk',
      partner: 'Hydra Muscle',
    },
    pdp: {
      favicon: '/products/mammoth/favicon.png',
      // Pouch colours from the print file: white top fading to pink, raspberry, plum.
      palette: {
        page: '#FDF6F8', card: '#FBE6EC', line: '#F2D3DC', muted: '#6E5161',
        acc: '#CC2566', acc2: '#B81F5C', acc3: '#A01A52', acc4: '#721A4C', acc5: '#4A1838',
        tint: '#FBCFD7', tint2: '#FEF2F5', tint3: '#FCE4EA', tint4: '#FDF0F3', tint5: '#FEF4F6', tint6: '#F590A5',
        select: '#FEF4F6', onAcc: '#FBCFD7',
        glow: 'rgba(204,37,102,0.45)', shadow: 'rgba(60,15,40,0.5)',
        pop: '#FBCFD7', popSoft: '#FEF2F5',
      },
      heroClaim: 'The taste of a strawberry cheesecake: juicy strawberries, smooth vanilla cream and soft, golden layers, with zero added sugar. Pre-cooked, finely milled rice that turns into a creamy bowl in minutes.',
      metrics: [
        { label: 'Carbs per serve', value: '22 g' },
        { label: 'Added sugar', value: '0 g' },
        { label: 'Servings', value: '33' },
        { label: 'Ready in', value: '60 sec' },
        { label: 'Gluten', value: 'Free' },
      ],
      mechanism: {
        eyebrow: 'Clean carbs. Real fuel.',
        title: 'Why MAMMOTH works',
        steps: [],
      },
      protocol: {
        early: true,
        eyebrow: 'How to prepare',
        title: 'One scoop. One minute.',
        labels: ['Scoop', 'Add', 'Rest', 'Microwave'],
        when: '1 scoop (30 g) into a bowl.',
        how: 'Add 150–200 ml hot water or milk and stir well.',
        withWhat: 'Rest 1 minute, stir again and enjoy.',
        cycle: 'Or mix 1 scoop with 150–200 ml water or milk in a microwave-safe bowl and heat for 60–90 seconds.',
      },
      whoFor: [
        'Breakfast before an early session',
        'A recharge after your workout',
        'Anyone who wants easy-to-digest carbs with no added sugar',
      ],
      whoNotFor: [
        'Milk allergy (contains milk)',
        'Anyone who avoids sucralose',
      ],
      benefitsHeading: 'What MAMMOTH does for you.',
      benefits: [
        { icon: 'leaf', title: 'Easy to Digest', line: 'Pre-cooked rice, finely milled.' },
        { icon: 'bolt', title: 'Ready Energy', line: '22 g carbohydrates per serve.' },
        { icon: 'dumbbell', title: 'Refill & Recover', line: 'Designed for post-workout nutritional replenishment.' },
        { icon: 'shield', title: 'Zero Added Sugar', line: '0 g added sugar per serve.' },
        { icon: 'pot', title: 'Ready in 60 Seconds', line: 'Hot water or milk, stir, done.' },
        { icon: 'heart', title: 'Tastes Like Dessert', line: 'Juicy strawberries, smooth vanilla cream, soft golden layers.' },
      ],
      faq: [
        { q: 'When is Strawberry Cheesecake available?', a: 'It is coming soon. Hazelnut Praline Tart is available now.' },
        { q: 'What does it taste like?', a: 'Like a strawberry cheesecake: juicy strawberries, smooth vanilla cream and soft, golden layers.' },
        { q: 'How do I make it?', a: 'Add 1 scoop (30 g) to a bowl, pour in 150–200 ml hot water or milk, stir, rest 1 minute and stir again. In the microwave, heat for 60–90 seconds.' },
        { q: 'Does it contain allergens?', a: 'It contains milk. It is made in a facility that also processes soy and nuts.' },
      ],
      trustLine: 'FSSAI Lic. No. 13326998000382 · US FDA-registered, ISO 22000:2018 certified facility',
      // Wording matches the printed pack. The FDA mark sits beside the
      // "registered facility" wording only: never "FDA approved".
      trustBadges: [
        { logo: '/brand/certs/fssai.jpg', icon: 'fssai', title: 'FSSAI licensed', sub: 'Lic. No. 13326998000382' },
        { logo: '/brand/certs/fda.jpg', icon: 'factory', title: 'US FDA-registered facility', sub: 'Reg. No. 15355341406' },
        { icon: 'globe', title: 'ISO 22000:2018', sub: 'Certified facility' },
      ],
      eyebrow: 'Primal Nutrition · Cream of Rice',
      flavour: 'Strawberry Cheesecake',
      flavourNote: 'Juicy strawberries, smooth vanilla cream and soft, golden layers.',
      quickStats: [
        { value: '115', unit: '', label: 'Calories' },
        { value: '22', unit: 'g', label: 'Carbs' },
        { value: '0', unit: 'g', label: 'Added sugar' },
        { value: '33', unit: '', label: 'Servings' },
      ],
      pills: ['Gluten free', '0 g added sugar', 'No added preservatives'],
      flavours: [
        { id: 'mammoth-cream-of-rice', label: 'Hazelnut Praline Tart', image: '/products/mammoth/12-front-gradient.jpg' },
        { id: 'mammoth-strawberry-cheesecake', label: 'Strawberry Cheesecake', image: '/products/mammoth/strawberry-cheesecake-front.jpg', comingSoon: true },
        { id: 'mammoth-cookie-dough', label: 'Cookie Dough', image: '/products/mammoth/cookie-dough-front.jpg', comingSoon: true },
      ],
      servingNote: 'Per serving: 1 scoop (30 g)',
      nutrition: {
        cols: ['Per 100 g', 'Per serve', '%RDA'],
        rows: [
          ['Energy (kcal)', '384.59', '115.38', '5.77'],
          ['Protein (g)', '11.75', '3.53', '7.67'],
          ['Carbohydrates (g)', '74.34', '22.30', '--'],
          ['  Dietary Fibre (g)', '1.87', '0.56', '1.87'],
          ['  Total Sugar (g)', '12.25', '3.68', '--'],
          ['  Added Sugar (g)', '0', '0', '0.00'],
          ['Total Fat (g)', '4.47', '1.34', '2.00'],
          ['  Saturated Fat (g)', '2.68', '0.80', '3.64'],
          ['  PUFA (g)', '0.23', '0.07', '--'],
          ['  MUFA (g)', '1.56', '0.47', '--'],
          ['  Trans Fat (g)', '0', '0', '0.00'],
          ['Cholesterol (mg)', '0', '0', '--'],
          ['Sodium (mg)', '196.7', '59.01', '2.95'],
        ],
        note: 'Serving size 30 g · 33 servings. *%RDA as per ICMR guideline 2020; #%RDA per serving for an average adult per day, FSSAI (Labeling and Display) Regulation, 2020. -- RDA not established.',
      },
      ingredients: 'Rice Flour, Skimmed Milk Powder, Sodium Chloride, Sweetener (INS 955), Anticaking Agent (INS 551) and Nature Identical Flavouring Substances.',
      allergens: 'Contains milk. Manufactured in the same facility which processes soy & nuts. Contains naturally occurring sugars. This contains sucralose (non-caloric sweetener).',
      ctaLine: 'Strawberry Cheesecake is coming soon.',
      stackWith: ['hydra-muscle', 'trex-liquid'],
      reviews: [],
    },
  },

  /* ============================================================
     FUEL LAYER · MAMMOTH Cream of Rice · Cookie Dough
     COMING SOON. Copy is from the print file
     (Primal_Mammoth_Cookie_Dough_Pouch_1kg_Print_BLUE.pdf, Dec 2026).
     The front's "with real cookie chunks" badge is not repeated in page copy:
     the printed ingredient list has no cookie pieces.
     Not listed in the shop and cannot be added to the cart.
     The price below is never shown while comingSoon is set.
  ============================================================ */
  {
    id: 'mammoth-cookie-dough',
    theme: 'light',
    comingSoon: true,
    unlisted: true,
    shopCategory: 'cream-of-rice',
    image: '/products/mammoth/cookie-dough-front.jpg',
    gallery: ['/products/mammoth/cookie-dough-front.jpg', '/products/mammoth/cookie-dough-back.jpg'],
    name: 'MAMMOTH',
    subtitle: 'Cream of Rice · Cookie Dough',
    tagline: '22 g fast carbs · 0 g added sugar',
    category: 'fuel',
    categoryLabel: 'Fuel',
    tier: 'PERFORMANCE',
    accent: 'from-amber-light to-rust',
    bottleType: 'pouch',
    badge: 'Coming soon',
    description: 'Instant cream of rice in cookie dough flavour. 22 g fast-digesting carbs per serve, zero added sugar. 1 kg, 33 servings.',
    variants: [
      { id: 'mammoth-cd-1kg', label: '1 kg pouch', sub: '33 servings · cookie dough', price: 1599, units: 1 },
    ],
    mckinsey: {
      who: 'Breakfast and training days',
      pain: 'Quick, easy-to-digest carbs before or after training',
      proof: '22 g carbohydrates per serve, 0 g added sugar',
      protocol: '1 scoop (30 g) in hot water or milk',
      partner: 'Hydra Muscle',
    },
    pdp: {
      favicon: '/products/mammoth/favicon.png',
      // Pouch colours from the print file: white top fading to sky blue, deep blue.
      palette: {
        page: '#F2F9FD', card: '#E3F2FA', line: '#CDE6F3', muted: '#4F6573',
        acc: '#1F95D9', acc2: '#1A86C9', acc3: '#187DC4', acc4: '#146AA8', acc5: '#0F5688',
        tint: '#DFF4FA', tint2: '#F2FAFD', tint3: '#E3F4FB', tint4: '#EEF8FC', tint5: '#F2FAFD', tint6: '#ABE3F2',
        select: '#F2FAFD', onAcc: '#DFF4FA',
        glow: 'rgba(31,149,217,0.45)', shadow: 'rgba(15,60,100,0.45)',
        pop: '#DFF4FA', popSoft: '#F2FAFD',
      },
      heroClaim: 'The taste of cookie dough: buttery vanilla dough, warm brown-sugar notes and rich chocolate chips, with zero added sugar. Pre-cooked, finely milled rice that turns into a creamy bowl in minutes.',
      metrics: [
        { label: 'Carbs per serve', value: '22 g' },
        { label: 'Added sugar', value: '0 g' },
        { label: 'Servings', value: '33' },
        { label: 'Ready in', value: '60 sec' },
        { label: 'Gluten', value: 'Free' },
      ],
      mechanism: {
        eyebrow: 'Clean carbs. Real fuel.',
        title: 'Why MAMMOTH works',
        steps: [],
      },
      protocol: {
        early: true,
        eyebrow: 'How to prepare',
        title: 'One scoop. One minute.',
        labels: ['Scoop', 'Add', 'Rest', 'Microwave'],
        when: '1 scoop (30 g) into a bowl.',
        how: 'Add 150–200 ml hot water or milk and stir well.',
        withWhat: 'Rest 1 minute, stir again and enjoy.',
        cycle: 'Or mix 1 scoop with 150–200 ml water or milk in a microwave-safe bowl and heat for 60–90 seconds.',
      },
      whoFor: [
        'Breakfast before an early session',
        'A recharge after your workout',
        'Anyone who wants easy-to-digest carbs with no added sugar',
      ],
      whoNotFor: [
        'Milk allergy (contains milk)',
        'Anyone who avoids sucralose',
      ],
      benefitsHeading: 'What MAMMOTH does for you.',
      benefits: [
        { icon: 'leaf', title: 'Easy to Digest', line: 'Pre-cooked rice, finely milled.' },
        { icon: 'bolt', title: 'Ready Energy', line: '22 g carbohydrates per serve.' },
        { icon: 'dumbbell', title: 'Refill & Recover', line: 'Designed for post-workout nutritional replenishment.' },
        { icon: 'shield', title: 'Zero Added Sugar', line: '0 g added sugar per serve.' },
        { icon: 'pot', title: 'Ready in 60 Seconds', line: 'Hot water or milk, stir, done.' },
        { icon: 'heart', title: 'Tastes Like Dessert', line: 'Buttery vanilla dough, brown-sugar notes, chocolate chips.' },
      ],
      faq: [
        { q: 'When is Cookie Dough available?', a: 'It is coming soon. Hazelnut Praline Tart is available now.' },
        { q: 'What does it taste like?', a: 'Like cookie dough: buttery vanilla dough, warm brown-sugar notes and rich chocolate chips.' },
        { q: 'How do I make it?', a: 'Add 1 scoop (30 g) to a bowl, pour in 150–200 ml hot water or milk, stir, rest 1 minute and stir again. In the microwave, heat for 60–90 seconds.' },
        { q: 'Does it contain allergens?', a: 'It contains milk. It is made in a facility that also processes soy and nuts.' },
      ],
      trustLine: 'FSSAI Lic. No. 13326998000382 · US FDA-registered, ISO 22000:2018 certified facility',
      // Wording matches the printed pack. The FDA mark sits beside the
      // "registered facility" wording only: never "FDA approved".
      trustBadges: [
        { logo: '/brand/certs/fssai.jpg', icon: 'fssai', title: 'FSSAI licensed', sub: 'Lic. No. 13326998000382' },
        { logo: '/brand/certs/fda.jpg', icon: 'factory', title: 'US FDA-registered facility', sub: 'Reg. No. 15355341406' },
        { icon: 'globe', title: 'ISO 22000:2018', sub: 'Certified facility' },
      ],
      eyebrow: 'Primal Nutrition · Cream of Rice',
      flavour: 'Cookie Dough',
      flavourNote: 'Buttery vanilla dough, warm brown-sugar notes and rich chocolate chips.',
      quickStats: [
        { value: '115', unit: '', label: 'Calories' },
        { value: '22', unit: 'g', label: 'Carbs' },
        { value: '0', unit: 'g', label: 'Added sugar' },
        { value: '33', unit: '', label: 'Servings' },
      ],
      pills: ['Gluten free', '0 g added sugar', 'No added preservatives'],
      flavours: [
        { id: 'mammoth-cream-of-rice', label: 'Hazelnut Praline Tart', image: '/products/mammoth/12-front-gradient.jpg' },
        { id: 'mammoth-strawberry-cheesecake', label: 'Strawberry Cheesecake', image: '/products/mammoth/strawberry-cheesecake-front.jpg', comingSoon: true },
        { id: 'mammoth-cookie-dough', label: 'Cookie Dough', image: '/products/mammoth/cookie-dough-front.jpg', comingSoon: true },
      ],
      servingNote: 'Per serving: 1 scoop (30 g)',
      nutrition: {
        cols: ['Per 100 g', 'Per serve', '%RDA'],
        rows: [
          ['Energy (kcal)', '384.59', '115.38', '5.77'],
          ['Protein (g)', '11.75', '3.53', '7.67'],
          ['Carbohydrates (g)', '74.34', '22.30', '--'],
          ['  Dietary Fibre (g)', '1.87', '0.56', '1.87'],
          ['  Total Sugar (g)', '12.25', '3.68', '--'],
          ['  Added Sugar (g)', '0', '0', '0.00'],
          ['Total Fat (g)', '4.47', '1.34', '2.00'],
          ['  Saturated Fat (g)', '2.68', '0.80', '3.64'],
          ['  PUFA (g)', '0.23', '0.07', '--'],
          ['  MUFA (g)', '1.56', '0.47', '--'],
          ['  Trans Fat (g)', '0', '0', '0.00'],
          ['Cholesterol (mg)', '0', '0', '--'],
          ['Sodium (mg)', '196.7', '59.01', '2.95'],
        ],
        note: 'Serving size 30 g · 33 servings. *%RDA as per ICMR guideline 2020; #%RDA per serving for an average adult per day, FSSAI (Labeling and Display) Regulation, 2020. -- RDA not established.',
      },
      ingredients: 'Rice Flour, Skimmed Milk Powder, Sodium Chloride, Sweetener (INS 955), Anticaking Agent (INS 551) and Nature Identical Flavouring Substances.',
      allergens: 'Contains milk. Manufactured in the same facility which processes soy & nuts. Contains naturally occurring sugars. This contains sucralose (non-caloric sweetener).',
      ctaLine: 'Cookie Dough is coming soon.',
      stackWith: ['hydra-muscle', 'trex-liquid'],
      reviews: [],
    },
  },

  /* ============================================================
     PROTEIN · PROTON Fermented Yeast Protein
     All copy and numbers are from the print file
     (Primal_Proton_Pouch_1kg_Print.pdf, front + back). No reviews yet.
     Light page in the pouch's royal blue + butter-cream palette.
  ============================================================ */
  {
    id: 'proton-fermented-yeast-protein',
    shopCategory: 'protein',
    theme: 'light',
    servings: 27,
    image: '/products/proton/00-front-v2.jpg',
    gallery: [
      // Gallery v2 (Dec 2026): one selling point per image.
      '/products/proton/aplus-v2/01-front.png',
      '/products/proton/aplus-v2/02-taste.jpg',
      '/products/proton/aplus-v2/03-one-scoop.jpg',
      '/products/proton/aplus-v2/04-nutrition-facts.jpg',
      '/products/proton/aplus-v2/05-complete-protein.jpg',
      '/products/proton/aplus-v2/06-low-purine.jpg',
      '/products/proton/02-angle.jpg',
      '/products/proton/03-back.jpg',
      '/products/proton/lifestyle/pouch-and-shaker.jpg',
      '/products/proton/lifestyle/blender-shake.jpg',
      '/products/proton/lifestyle/unboxing.jpg',
      '/products/proton/lifestyle/proton-mammoth-box.jpg',
    ],
    name: 'PROTON',
    subtitle: 'Fermented Yeast Protein Isolate · Chocolate Hazelnut Crunch',
    tagline: '25 g protein · +3 g creatine',
    category: 'fuel',
    categoryLabel: 'Protein',
    tier: 'PERFORMANCE',
    accent: 'from-sky-400 to-blue-700',
    bottleType: 'pouch',
    badge: 'New',
    description: 'Fermented yeast protein isolate in chocolate hazelnut crunch flavour. 25 g protein and 3 g creatine per scoop, with a digestive enzyme matrix and 16 vitamins & minerals. 1 kg, 27 servings.',
    variants: [
      { id: 'proton-1kg', label: '1 kg pouch', sub: '27 servings · chocolate hazelnut crunch', price: 2499, compareAt: 3500, save: 'Save ₹1,001', units: 1 },
    ],
    mckinsey: {
      who: 'Adults who train',
      pain: 'Protein and creatine without two separate tubs',
      proof: '25.92 g protein + 3 g creatine per 36 g scoop',
      protocol: '1 heaping scoop (36 g) in 200–250 ml water',
      partner: 'MAMMOTH Cream of Rice',
    },
    pdp: {
      palette: {
        page: '#EEF4FD', card: '#E3ECFA', line: '#CFDCF2', muted: '#566177',
        acc: '#1650C2', acc2: '#1347AD', acc3: '#0F3F9B', acc4: '#0C3582', acc5: '#0A2C6E',
        tint: '#DCE6F7', tint2: '#F1F5FC', tint3: '#E3EBF9', tint4: '#EEF3FB', tint5: '#F0F4FB', tint6: '#9DB7E8',
        select: '#F2F6FD', onAcc: '#EFE8A0',
        glow: 'rgba(22,80,194,0.45)', shadow: 'rgba(10,30,80,0.5)',
        pop: '#EFE8A0', popSoft: '#F8F4CC',   // pouch butter-cream
      },
      // Wide retro headings (Michroma, close to the pouch's Eurostile Extended).
      wide: true,
      heroDark: true,
      stripes: true,
      hideWhoFor: true,
      priceNoteShort: 'New launch price · first 100 orders',
      ticker: ['25 g protein', 'Yeast protein isolate', 'Best tasting protein', '3 g creatine', 'Chocolate hazelnut crunch', 'Low purine', 'Added digestive enzymes', 'Added multivitamins'],
      priceNote: 'New launch price · first 100 orders only',
      // The pouch's own PROTON wordmark (cropped from the print file) as the page title.
      wordmark: '/products/proton/wordmark-clear.png',
      favicon: '/products/proton/favicon-p.png',
      // Slider under the hero. Add `image: '/products/proton/inside/…jpg'` to an
      // item to replace its hexagon icon with a photo.
      inside: {
        eyebrow: 'Inside PROTON',
        title: 'What is in every scoop',
        mascot: '/products/proton/mascot/scoop.jpg',
        items: [
          { icon: 'yeast', image: '/products/proton/inside/yeast.jpg', name: 'Fermented yeast protein isolate', amount: '25 g protein', line: 'The protein source: 25.92 g protein per scoop.' },
          { icon: 'cocoa', image: '/products/proton/inside/cocoa.jpg', name: 'Organic alkalised cocoa powder', line: 'The chocolate in chocolate hazelnut crunch.' },
          { icon: 'leaf', image: '/products/proton/inside/monk-stevia.jpg', name: 'Monk fruit & stevia', line: 'The sweeteners. No sucralose and 0 g sugar.' },
          { icon: 'enzyme', image: '/products/proton/inside/enzymes.jpg', name: 'Digestive enzyme blend', amount: '299.7 mg', line: 'Protease, lactase, amylase, lipase and cellulase.' },
          { icon: 'bolt', image: '/products/proton/inside/creatine.jpg', name: 'Creatine monohydrate', amount: '3 g', line: 'Built in, so no separate creatine tub is needed.' },
          { icon: 'molecule', image: '/products/proton/inside/vitamins.jpg', name: 'VitaPeak™ multivitamin', amount: '16 nutrients', line: '16 essential vitamins & minerals in every scoop.' },
          { icon: 'shield', image: '/products/proton/inside/low-purine.jpg', name: 'Low purine', line: 'RNA-reduced yeast protein, every batch tested.' },
        ],
      },
      madeHow: {
        eyebrow: 'From yeast to scoop',
        title: 'How our protein is made',
        sub: 'Yeast has made bread for thousands of years. Inside it is a complete protein.',
        steps: [
          { icon: 'vat', h: 'Ferment', b: 'Yeast is grown by fermentation.' },
          { icon: 'extract', h: 'Isolate', b: 'The protein is separated from the yeast cells.' },
          { icon: 'filter', h: 'Purify', b: 'RNA is reduced, which keeps it low purine, then it is filtered and dried.' },
          { icon: 'test', h: 'Test', b: 'Every batch is tested.' },
        ],
      },
      // Values are the essential amino acids from the "Typical amino acid
      // profile" on the back of the pouch, per 36 g serve.
      complete: {
        eyebrow: 'All nine essentials',
        title: 'A complete protein',
        mascot: '/products/proton/mascot/flex.jpg',
        body: 'Your body cannot make the nine essential amino acids, so they have to come from food. PROTON has all nine in every scoop, including the three BCAAs: leucine, isoleucine and valine.',
        stats: [
          { value: '12.2', unit: 'g', label: 'Essential amino acids' },
          { value: '5.7', unit: 'g', label: 'BCAAs' },
        ],
        aminos: [
          { name: 'Leucine', g: 2.42, bcaa: true },
          { name: 'Lysine', g: 2.42 },
          { name: 'Valine', g: 1.71, bcaa: true },
          { name: 'Isoleucine', g: 1.54, bcaa: true },
          { name: 'Phenylalanine', g: 1.42 },
          { name: 'Threonine', g: 1.36 },
          { name: 'Histidine', g: 0.62 },
          { name: 'Methionine', g: 0.45 },
          { name: 'Tryptophan', g: 0.28 },
        ],
        note: 'Typical amino acid profile per 36 g serve, as printed on the pack. Totals are the sum of the values shown.',
      },
      // PROTON column: pack facts only. Whey / plant columns describe typical
      // products in general terms. No PDCAAS figure until the spec sheet is on file.
      compare3: {
        eyebrow: 'Why switch',
        title: 'PROTON vs whey vs plant',
        mascot: '/products/proton/mascot/thumbs.jpg',
        cols: ['PROTON', 'Whey', 'Plant'],
        colIcons: [null, 'milk', 'sprout'],
        rows: [
          ['All 9 essential amino acids', true, true, 'Depends on the blend'],
          ['Made without dairy ingredients', true, false, true],
          ['3 g creatine built in', true, 'Usually separate', 'Usually separate'],
          ['Digestive enzymes added', true, 'Some brands', 'Some brands'],
          ['16 vitamins & minerals added', true, 'Rarely', 'Rarely'],
          ['No sucralose', true, 'Often used', 'Varies'],
        ],
        note: 'Whey and plant columns describe typical products; check each label. PROTON is manufactured in a facility which also processes milk, soy and nut.',
      },
      heroClaim: 'A complete protein made from non-GMO baker\'s yeast, flavoured to taste like a chocolate hazelnut treat, not like yeast. 25 g protein and 3 g creatine per scoop, with a digestive enzyme matrix and VitaPeak™ multi-vitamin matrix. 0 g sugar, no sucralose.',
      // Icon strip under the hero paragraph. Amino acid total = sum of the 18
      // values in the pack's amino acid profile, per 36 g serve.
      heroIcons: [
        { icon: 'helix', label: '25 g protein' },
        { icon: 'molecule', label: '25.9 g total amino acids' },
        { icon: 'bolt', label: '3 g creatine' },
        { icon: 'leaf', label: 'Monk fruit & stevia sweetened' },
      ],
      metrics: [
        { label: 'Protein per serve', value: '25 g' },
        { label: 'Creatine', value: '3 g' },
        { label: 'Sugar', value: '0 g' },
        { label: 'Servings', value: '27' },
        { label: 'Vitamins & minerals', value: '16' },
      ],
      mechanism: {
        eyebrow: 'More than protein.',
        title: 'Four upgrades, engineered into every scoop.',
        steps: [],
      },
      // Serving ideas. The label directions (36 g, 200–250 ml water, 20 s) are the
      // Mix card. Add `image` to an item to replace its badge with a photo.
      ways: {
        eyebrow: 'How to use',
        title: 'One scoop. Five ways.',
        sub: 'Shake it the classic way, or put it in something you already love.',
        items: [
          { icon: 'shaker', image: '/products/proton/ways/mix.jpg', alt: 'A scoop of PROTON being tipped into a blue PROTON shaker', h: 'Mix', b: '1 heaping scoop (36 g) in 200–250 ml water. Shake for 20 seconds.' },
          { icon: 'glass', image: '/products/proton/ways/blend.jpg', alt: 'A chocolate protein shake poured from a blender into a glass', h: 'Blend', b: 'Blend a scoop with a frozen banana and milk for a thick chocolate shake.' },
          { icon: 'drop', image: '/products/proton/ways/froth.jpg', alt: 'A frother whisking a chocolate mocha', h: 'Froth', b: 'Whisk a scoop into warm milk or coffee for a chocolate hazelnut mocha.' },
          { icon: 'cocoa', image: '/products/proton/ways/bake.jpg', alt: 'Chocolate brownies and muffins', h: 'Bake', b: 'Stir a scoop into brownie, pancake or muffin batter.' },
          { icon: 'scoop', image: '/products/proton/ways/bowl.jpg', alt: 'A bowl of chocolate oats with hazelnuts and banana', h: 'Bowl', b: 'Stir a scoop into oats, curd or a bowl of MAMMOTH Cream of Rice.' },
        ],
        note: 'Take once a day, post-workout or with breakfast. These are serving ideas: added ingredients change the nutrition values shown on the label.',
      },
      hooks: [
        { h: 'Finally, a yeast protein that doesn\'t taste like yeast.', b: 'Chocolate hazelnut crunch. We think it is the best-tasting protein in the country. Your tastebuds get the final vote.' },
        { h: 'Your creatine tub just got made redundant.', b: '3 g creatine monohydrate is already in the scoop. So are 16 vitamins & minerals. That is two fewer things to remember.' },
        { h: 'The purine problem? We took it out.', b: 'RNA-reduced yeast protein, so the purine content is low. Every batch is tested.' },
      ],
      lowPurine: {
        eyebrow: 'The big one',
        title: 'Low purine. On purpose.',
        body: 'Yeast is naturally rich in RNA, and RNA is where purines come from. That is the catch with ordinary yeast protein. PROTON is made with RNA-reduced yeast protein, so the purine content is low.',
        points: [
          { h: 'RNA-reduced', b: 'The RNA in the yeast is reduced when the protein is made.' },
          { h: 'Low purine, formulated & tested', b: 'As printed on the front of every pouch.' },
          { h: 'Every batch tested', b: 'Scan the QR code on the pouch for the batch report.' },
        ],
      },
      // Numbers are from the pack. The two function statements are the standard
      // wording for protein and for creatine at 3 g a day. No study results here.
      training: {
        eyebrow: 'For lifters, runners and players',
        title: 'Built for people who train',
        image: '/products/proton/runners.jpg',
        imageAlt: 'A woman and a man sprinting side by side under a clear blue sky',
        mascot: '/products/proton/mascot/jetpack.jpg',
        caption: 'For men and women who train.',
        tiles: [
          { h: 'Muscle', value: '25.9 g', b: 'Protein per scoop. Protein contributes to the growth and maintenance of muscle mass.' },
          { h: 'Strength', value: '3 g', b: 'Creatine per scoop. Creatine increases physical performance in successive bursts of short-term, high-intensity exercise.' },
          { h: 'Recovery fuel', value: '5.7 g', b: 'BCAAs per scoop, including 2.42 g leucine.' },
          { h: 'Protein quality', value: '9 / 9', b: 'All nine essential amino acids in every scoop.' },
        ],
        note: 'Values per 36 g serve, from the pack. The creatine effect is obtained with a daily intake of 3 g of creatine.',
      },
      whoFor: [
        'Adults who train and want protein and creatine in one scoop',
        'Post-workout, or with breakfast',
        'Anyone who wants a protein with no sucralose and 0 g sugar',
      ],
      whoNotFor: [
        'Children (made for adults)',
        'Pregnant or lactating women and people with medical conditions, unless a healthcare professional says it is OK',
      ],
      aplus: {
        benefits: { src: '/products/proton/04-hero-dark.jpg', alt: 'PROTON fermented yeast protein pouch lit against a dark blue background' },
        nutrition: { src: '/products/proton/08-front-back.jpg', alt: 'Front and back of the PROTON pouch, showing the nutrition panel' },
        closing: { src: '/products/proton/06-powder.jpg', alt: 'Chocolate protein powder bursting out of an open PROTON pouch' },
      },
      benefitsHeading: 'Four upgrades, engineered into every scoop.',
      benefits: [
        { icon: 'dumbbell', hex: 'dumbbell', title: '25 g Protein', line: 'Fermented yeast protein isolate: 25.92 g per 36 g scoop.' },
        { icon: 'bolt', hex: 'bolt', title: '+3 g Creatine', line: 'No separate creatine tub needed.' },
        { icon: 'leaf', hex: 'enzyme', title: '+Digestive Enzyme Matrix', line: 'Protease, lactase, amylase, lipase & cellulase.' },
        { icon: 'shield', hex: 'shield', title: 'Low Purine', line: 'RNA-reduced yeast protein, every batch tested.' },
        { icon: 'flask', hex: 'molecule', title: 'VitaPeak™ Multi-Vitamin Matrix', line: '16 vitamins & minerals in every scoop.' },
        { icon: 'drop', hex: 'leaf', title: 'No Sucralose', line: 'Sweetened with monk fruit & stevia. 0 g sugar.' },
      ],
      faq: [
        { q: 'How much protein is in one scoop?', a: '25.92 g protein per 36 g scoop, with 138.79 kcal, 4.32 g carbohydrates, 0 g sugar and 1.57 g fat.' },
        { q: 'Why does it have creatine?', a: 'Every scoop has 3 g creatine monohydrate, so you do not need a separate creatine tub.' },
        { q: 'What does "low purine" mean here?', a: 'PROTON uses RNA-reduced yeast protein, and every batch is tested.' },
        { q: 'How do I take it?', a: 'Mix 1 heaping scoop (36 g) in 200–250 ml water and shake for 20 seconds. Take once a day, post-workout or with breakfast.' },
        { q: 'What is it sweetened with?', a: 'Monk fruit and stevia (steviol glycosides, INS 960). There is no sucralose and 0 g sugar per serve.' },
        { q: 'Does it contain allergens?', a: 'It is manufactured in a facility which processes milk, soy and nut.' },
        { q: 'Who should not take it?', a: 'It is made for adults. Pregnant or lactating women, children and people with medical conditions should consult a healthcare professional before use.' },
        { q: 'How long does one pouch last?', a: 'The 1 kg pouch has 27 servings of 36 g. One serving a day lasts 27 days.' },
      ],
      trustLine: 'FSSAI Lic. No. 13326998000382 · US FDA-registered, ISO 22000:2018 certified facility',
      // Wording matches the printed pack: "registered facility", never "FDA approved".
      trustBadges: [
        { logo: '/brand/certs/fssai.jpg', icon: 'fssai', title: 'FSSAI licensed', sub: 'Lic. No. 13326998000382' },
        { logo: '/brand/certs/fda.jpg', icon: 'factory', title: 'US FDA-registered facility', sub: 'Reg. No. 15355341406' },
        { icon: 'globe', title: 'ISO 22000:2018', sub: 'Certified facility' },
      ],
      eyebrow: 'Yeast Protein Isolate',
      flavour: 'Chocolate Hazelnut Crunch',
      quickStats: [
        { value: '25', unit: 'g', label: 'Protein' },
        { value: '3', unit: 'g', label: 'Creatine' },
        { value: '0', unit: 'g', label: 'Sugar' },
        { value: '27', unit: '', label: 'Servings' },
      ],
      pills: ['No sucralose', '0 g sugar', 'Vegetarian'],
      flavours: [
        { id: 'proton-fermented-yeast-protein', label: 'Chocolate Hazelnut Crunch', image: '/products/proton/00-front-v2.jpg' },
        // No pouch art yet: colour tiles with initials until renders exist.
        { id: 'proton-shaken-espresso', label: 'Shaken Espresso Coffee', swatch: '#6B4226', comingSoon: true },
        { id: 'proton-iced-strawberry-milk', label: 'Iced Strawberry Milk', swatch: '#E58AA4', comingSoon: true },
        { id: 'proton-saffron-pistachio-kulfi', label: 'Saffron Pistachio Kulfi', swatch: '#B9A23A', comingSoon: true },
      ],
      servingNote: 'Per serving: 1 heaping scoop (36 g)',
      nutrition: {
        cols: ['Per 100 g', 'Per serve', '%RDA'],
        collapseAfter: 7,
        moreLabel: 'Full table: creatine, enzymes, 16 vitamins & minerals',
        rows: [
          ['Energy (kcal)', '385.53', '138.79', '6.94'],
          ['Protein (g)', '72', '25.92', '56.35'],
          ['Carbohydrates (g)', '12', '4.32', '--'],
          ['  Dietary Fibre (g)', '6.9', '2.48', '8.27'],
          ['  Total Sugar (g)', '0', '0', '--'],
          ['  Added Sugar (g)', '0', '0', '0.00'],
          ['Total Fat (g)', '4.37', '1.57', '2.34'],
          ['  Saturated Fat (g)', '1.33', '0.48', '2.18'],
          ['  PUFA (g)', '0.47', '0.17', '--'],
          ['  MUFA (g)', '2.57', '0.93', '--'],
          ['  Trans Fat (g)', '0.06', '0.02', '1.00'],
          ['  Cholesterol (mg)', '0', '0', '--'],
          ['Sodium (mg)', '580.8', '209.09', '10.45'],
          ['Other ingredients'],
          ['*Creatine Monohydrate (mg)', '8333', '3000', '--'],
          ['*Digestive Enzyme Matrix (mg)', '832.5', '299.7', '--'],
          ['~Protease, Lactase, Amylase, Lipase, Cellulase'],
          ['VitaPeak™ multi-vitamin matrix'],
          ['Vitamin A (mcg)', '1498.5', '539.46', '64.22'],
          ['Vitamin B1 (mg)', '2', '0.72', '42.35'],
          ['Vitamin B2 (mg)', '2.7', '0.97', '40.42'],
          ['Vitamin B3 (mg)', '20', '7.2', '51.43'],
          ['Vitamin B5 (mg)', '6.7', '2.41', '48.20'],
          ['Vitamin B6 (mg)', '3', '1.08', '56.84'],
          ['Vitamin B12 (mcg)', '2.5', '0.9', '40.90'],
          ['Vitamin C (mg)', '50', '18', '27.69'],
          ['Vitamin D3 (mcg)', '8.3', '2.99', '19.93'],
          ['Vitamin E (mg)', '27.77', '10', '100.00'],
          ['Folic Acid (mcg)', '359.47', '129.41', '100.00'],
          ['Calcium (mg)', '1132.2', '407.59', '40.76'],
          ['Phosphorus (mg)', '732.6', '263.74', '26.37'],
          ['Potassium (mg)', '233.1', '83.92', '2.39'],
          ['Zinc (mg)', '10', '3.6', '27.27'],
          ['Iron (mg)', '50', '18', '62.07'],
        ],
        note: 'Serving size 36 g · 27 servings. *%RDA values established as per ICMR guideline 2020 for moderate work women; #%RDA per serving for an average adult per day, FSSAI (Labeling and Display) Regulation, 2020. -- RDA not established.',
      },
      ingredients: 'Fermented Yeast Protein, Creatine Monohydrate, Cocoa Powder, Digestive Enzymes (Protease, Lactase, Amylase, Lipase and Cellulase), Vitamins, Minerals, Sweetener (INS 960), Monk Fruit (Siraitia grosvenorii) and Nature Identical Flavouring Substances.',
      allergens: 'Manufactured in a facility which processes milk, soy and nut. This contains steviol glycosides (non-caloric sweetener). Not to exceed the recommended daily usage. Not for medicinal use.',
      // Tests as stated by the brand (2026-12-05). Facility line is from the pack.
      testing: {
        eyebrow: 'Every batch',
        title: 'Tested before it ships',
        items: [
          { icon: 'test', h: 'Heavy metals testing', b: 'Every batch is tested for lead, arsenic, mercury and cadmium.' },
          { icon: 'shield', h: 'Aflatoxins testing', b: 'Every batch is tested for aflatoxins, toxins made by moulds that can grow on raw ingredients.' },
          { icon: 'leaf', h: 'Pesticides screening', b: 'Every batch is screened for pesticide residues.' },
          { icon: 'yeast', h: 'Microbial safety testing', b: 'Every batch is tested for harmful bacteria, yeast and mould.' },
          { icon: 'filter', h: 'Low purine', b: 'PROTON uses RNA-reduced yeast protein, and every batch is tested.' },
          { icon: 'vat', h: 'Made in a US FDA-registered facility', b: 'Manufactured in a US FDA-registered facility (Registration No. 15355341406) that is ISO 22000:2018 certified. FSSAI Lic. No. 13326998000382.' },
        ],
        note: 'Scan the QR code on the pouch for the batch report.',
      },
      boughtTogether: {
        eyebrow: 'Protein + carbs',
        title: 'Frequently bought together',
        ids: ['proton-fermented-yeast-protein', 'mammoth-cream-of-rice'],
        note: 'Pay online and save a further ₹200 at checkout.',
      },
      closingTitle: 'More than protein.',
      ctaLine: '25 g protein. +3 g creatine. No sucralose.',
      ctaBadge: 'No sucralose',
      stackWith: ['mammoth-cream-of-rice'],
      reviewPhotos: [
        '/products/proton/lifestyle/pouch-and-shaker.jpg',
        '/products/proton/lifestyle/blender-shake.jpg',
        '/products/proton/lifestyle/unboxing.jpg',
        '/products/proton/lifestyle/proton-mammoth-box.jpg',
      ],
      // Customer reviews supplied by Primal (Dec 2026). No star ratings were given.
      testimonials: [
        { name: "Arjun Malhotra", city: "New Delhi", body: "Wasn't expecting a yeast protein to taste this good. Chocolate and hazelnut come through really nicely, and with chilled milk it's almost like a café milkshake. Zero effort to finish the shaker." },
        { name: "Gurkirat Singh", city: "Ludhiana", body: "I've tried a couple of yeast proteins before and the taste was always the deal-breaker. This one's easily the best tasting I've tried so far. No weird aftertaste for me." },
        { name: "Simran Kaur", city: "Chandigarh", body: "Made it with ice and milk after my workout and genuinely forgot I was drinking a protein shake. Proper chocolate-hazelnut dessert vibes. I'm a fan." },
        { name: "Rohit Batra", city: "Gurugram", body: "What I like most is how light it feels after drinking. Some shakes leave me feeling overly full, but this one has been comfortable in my routine. Flavour is a big bonus." },
        { name: "Jaspreet Gill", city: "Amritsar", body: "Honestly thought 'fermented yeast protein' would have a strong taste. I was wrong 😂 The chocolate hazelnut flavour is really smooth. I'd happily drink this even on a rest day." },
        { name: "Nikhil Sethi", city: "Noida", body: "Mixed it with cold water because I was out of milk. Still tasted good, which surprised me. With milk it's richer and much closer to a shake-shop drink." },
        { name: "Mehak Arora", city: "Patiala", body: "The crunch-style chocolate hazelnut flavour is lovely. I usually blend mine with a few ice cubes. It's like having something sweet after training without making a whole dessert." },
        { name: "Karanveer Sandhu", city: "Mohali", body: "The big win for me is that it doesn't have that typical protein-powder taste. Smooth, chocolaty and easy to sip. Already looking forward to my evening shake." },
        { name: "Riya Kapoor", city: "Mumbai", body: "First time trying protein made from yeast and I wasn't sure what to expect. Really enjoyed it. The flavour reminds me of a hazelnut milkshake, not a health drink." },
        { name: "Amanpreet Brar", city: "Bathinda", body: "I take my shake after an early morning session. This tastes good even when I'm not in the mood for breakfast, and it sits pretty light for me. Nice change from my usual powders." },
        { name: "Devansh Khanna", city: "Jaipur", body: "The chocolate flavour isn't flat or boring; the hazelnut note actually comes through. I like it thicker with less milk. Tastes more like a dessert shake that way." },
        { name: "Navjot Kaur", city: "Jalandhar", body: "I gave it to my brother without telling him it was yeast protein. He thought it was a regular chocolate milkshake. That pretty much says everything about the taste." },
        { name: "Sahil Oberoi", city: "Pune", body: "Finally a protein drink where I don't feel like I'm forcing down the last few sips. The flavour is genuinely enjoyable and the texture works well with cold milk." },
        { name: "Harleen Chawla", city: "New Delhi", body: "I don't usually love protein powders, especially ones with a strong aftertaste. This one's surprisingly pleasant. Chocolate, hazelnut, nice creamy feel — simple as that." },
        { name: "Prabhjot Singh", city: "Chandigarh", body: "Bought it mainly to try something different from whey. The flavour has been the highlight for me, and I like that the pack includes creatine in the serving. Really enjoyable post-gym shake." },
      ],
      reviews: [],
    },
  },
]

// Storefront lists (shop, home range) skip `unlisted` products. They stay
// reachable by id, e.g. the coming-soon flavour linked from the MAMMOTH page.
export const products = allProducts.filter((p) => !p.unlisted)

export const productById = (id) => allProducts.find((p) => p.id === id)
export const variantById = (productId, variantId) => {
  const p = productById(productId)
  return p?.variants.find((v) => v.id === variantId)
}

export const categories = [
  { id: 'all', label: 'Everything' },
  { id: 'liquid', label: 'Liquids' },
  { id: 'adaptogen', label: 'Adaptogens' },
  { id: 'hydration', label: 'Hydration' },
  { id: 'fuel', label: 'Fuel' },
]

/* Shop menu + shop page filters. `soon` categories have no products yet and
   show a coming-soon card. Order here is the order in the Shop menu. */
export const shopCategories = [
  { id: 'all', label: 'All products' },
  { id: 'trex', label: 'T-REX', sub: 'Shilajit 7-in-1 liquid' },
  { id: 'protein', label: 'Protein', sub: 'PROTON yeast protein isolate' },
  { id: 'cream-of-rice', label: 'Cream of Rice', sub: 'MAMMOTH fast carbs' },
  // A series, not a single shopCategory: listed by product id.
  { id: 'rare-herbs', label: 'Rare Herb Series', sub: 'Herbal capsules', ids: ['trex-ginseng', 'trex-cordyceps', 'trex-tongkat', 'trex-royal-jelly', 'trex-maca', 'trex-liver'] },
  { id: 'strength', label: 'Strength & Performance', sub: 'Train harder, recover' },
  { id: 'vitality', label: 'Vitality & Sex Drive', sub: 'Drive, stamina, energy' },
  { id: 'liver', label: 'Liver Health & Detox', sub: 'Liver support' },
  { id: 'peptide', label: 'Muscle Peptide', sub: 'Coming soon', soon: true },
]
export const productsInShopCategory = (id) => {
  if (id === 'all') return products
  const cat = shopCategories.find((c) => c.id === id)
  if (cat?.ids) return cat.ids.map((pid) => products.find((p) => p.id === pid)).filter(Boolean)
  // A category's own page also shows its coming-soon flavours (unlisted
  // everywhere else), after the products that are on sale.
  return [
    ...products.filter((p) => p.shopCategory === id),
    ...allProducts.filter((p) => p.unlisted && p.comingSoon && p.shopCategory === id),
  ]
}

/* Funnel tier reference for portfolio strategy */
export const tiers = {
  HERO: { label: 'Hero', role: 'Brand-defining transformation' },
  'TRIP-WIRE': { label: 'Trip-wire', role: 'Acquisition' },
  'DAILY FLOOR': { label: 'Daily Floor', role: 'Frequency / habit' },
  SPECIALIST: { label: 'Specialist', role: 'Personalization' },
  RECOVERY: { label: 'Recovery', role: 'Lifestyle reset' },
  PERFORMANCE: { label: 'Performance', role: 'Activity-coupled' },
}
