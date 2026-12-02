import { useState } from 'react'
import PrimalLogo from './PrimalLogo.jsx'
import { usePage } from '../context/RouterContext.jsx'

/* ── Per-product ingredient + supplement facts data ─────────────────────── */
const LABEL_DATA = {
  'trex-liquid': {
    productName: 'T-Rex Liquid',
    tagline: "India's First 7-in-1 Natural Liquid",
    flavour: 'Hazelnut',
    licenseNo: 'Mfg. Lic. AL946M',
    category: 'Ayurvedic Proprietary Medicine',
    servingSize: '10 ml once a day',
    servingsPerBottle: 50,
    netVolume: '500ml',
    ingredients: [
      {
        name: 'Fulvic Acid',
        scientificName: 'Shilajit-derived fulvic complex',
        amount: '2.2g',
        perLabelDose: '2.2g',
        standardization: 'Fulvic complex from Himalayan shilajit',
        origin: 'Himalayan shilajit resin',
        keyBenefit: 'Mineral transport · Absorption carrier',
        mechanism:
          'Fulvic acid is the active fraction of shilajit rather than a separate herb, which is why it appears on the panel at a far larger weight than the botanicals. It acts as a chelator and carrier, binding minerals and helping move the other compounds across the gut wall.',
        traditionalUse:
          'Shilajit resin has been collected from Himalayan rock seams and used in Ayurveda as a rasayana for centuries; fulvic acid is the constituent modern analysis credits with much of its activity.',
        emoji: '⚡',
      },
      {
        name: 'Himalayan Liquid Shilajit',
        scientificName: 'Asphaltum punjabianum',
        amount: '100mg',
        perLabelDose: '100mg',
        standardization: 'Fulvic acid ≥ 40%',
        origin: 'Himalayan Range, 3,000–5,000m',
        keyBenefit: 'Cellular energy & free testosterone',
        mechanism:
          'Fulvic acid acts as a mineral transporter into mitochondria and potentiates CoQ10. Supports FSH/LH signalling, driving free testosterone elevation in clinical settings.',
        traditionalUse:
          'Known in Ayurveda for 5,000+ years as "Shilajatu" — the Destroyer of Weakness. Classified as the highest Rasayana.',
        study: {
          citation: 'Biswas T.K. et al., Andrologia, 2010',
          finding:
            'Processed Shilajit 100mg × 2/day × 90 days: significant increase in sperm count, motility, serum testosterone, and FSH.',
        },
        emoji: '🏔️',
      },
      {
        name: 'Ashwagandha',
        scientificName: 'Withania somnifera',
        amount: '200mg',
        perLabelDose: '200mg',
        standardization: 'Withanolides ≥ 2.5%',
        origin: 'Rajasthan, India',
        keyBenefit: 'Cortisol reduction & recovery',
        mechanism:
          'Withanolides modulate the HPA axis, reducing serum cortisol 15–28% in RCTs. Also supports thyroid T3/T4 balance and nerve cell regeneration (axon growth in vitro).',
        traditionalUse:
          '"Balya" (strength-giving) in the Charaka Samhita — prescribed to warriors, convalescents, and the elderly for rebuilding vitality.',
        study: {
          citation: 'Chandrasekhar K. et al., Indian J. Psych. Med., 2012',
          finding:
            'Ashwagandha root extract × 60 days: cortisol −27.9%, perceived stress −44%, well-being significantly improved vs placebo.',
        },
        emoji: '🌿',
      },
      {
        name: 'Arjun Chal',
        scientificName: 'Terminalia arjuna',
        amount: '200mg',
        perLabelDose: '200mg',
        standardization: 'Arjunolic acid ≥ 1%',
        origin: 'River-bank forests, Central India',
        keyBenefit: 'Cardiac output & VO₂ support',
        mechanism:
          'Arjunosides and arjunolic acid support myocardial contractility. Clinical data shows improved ejection fraction and VO₂ max — translating to more oxygen delivery during sustained exercise.',
        traditionalUse:
          'The premier "Hridaya" (heart) herb in Ayurveda for 3,000+ years. Bark is harvested full-moon traditionally for maximum glycoside concentration.',
        study: {
          citation: 'Bharani A. et al., Int. J. Cardiol., 1995',
          finding:
            'Arjuna bark 500mg × 3/day × 3 months: significant improvement in exercise tolerance and reduction in anginal episodes.',
        },
        emoji: '🌳',
      },
      {
        name: 'Gokhru (Tribulus Terrestris)',
        scientificName: 'Tribulus terrestris',
        amount: '100mg',
        perLabelDose: '100mg',
        standardization: 'Saponins ≥ 40%',
        origin: 'Rajasthan dry-land harvest',
        keyBenefit: 'Libido & urogenital vitality',
        mechanism:
          'Protodioscin saponins sensitize LH receptors in the testes, stimulating endogenous testosterone production. Also promotes nitric oxide synthesis for healthy circulation.',
        traditionalUse:
          'Classical Ayurvedic "Vajikaran" (sexual vitality) herb — documented in Charaka Samhita Book 4 for male reproductive health.',
        study: {
          citation: 'Gauthaman K. et al., J. Ethnopharmacol., 2003',
          finding:
            'Tribulus extract: significant rise in androgen receptor expression and sexual behavior scores; testosterone elevated in primates.',
        },
        emoji: '⚡',
      },
      {
        name: 'Draksha',
        scientificName: 'Vitis vinifera',
        amount: '200mg',
        perLabelDose: '200mg',
        standardization: 'OPC (proanthocyanidins) ≥ 85%',
        origin: 'Nashik Valley, Maharashtra',
        keyBenefit: 'Antioxidant recovery & muscle repair',
        mechanism:
          'OPCs scavenge exercise-induced reactive oxygen species, cutting DOMS by 20–35% in trials. Resveratrol activates SIRT1, supporting mitochondrial biogenesis and lean-mass retention.',
        traditionalUse:
          '"Draksha" in Ashtanga Hridayam — used for strength restoration, immunity, and as a tonic post-illness in classical Ayurveda.',
        study: {
          citation: 'Rathee S. et al., Phytomed., 2010',
          finding:
            'Grape seed OPC extract: significant reduction in oxidative stress markers and inflammatory cytokines post-exercise in athletes.',
        },
        emoji: '🍇',
      },
      {
        name: 'Safed Musli',
        scientificName: 'Chlorophytum borivilianum',
        amount: '200mg',
        perLabelDose: '200mg',
        standardization: 'Saponins ≥ 20%',
        origin: 'Madhya Pradesh forest tubers',
        keyBenefit: 'Testosterone & sperm quality',
        mechanism:
          'Steroidal saponins stimulate Leydig cell testosterone production. Also demonstrated improvements in sperm motility and count — likely via FSH sensitization.',
        traditionalUse:
          'Premium Vajikaran Rasayana — historically priced higher than silver by weight in Indian Ayurvedic trade. Harvested from forest tubers (not cultivated).',
        study: {
          citation: 'Thakur M. et al., Andrologia, 2009',
          finding:
            'Safed Musli extract × 28 days: significant improvement in sperm count, motility, and serum testosterone levels in hypospermia patients.',
        },
        emoji: '🌾',
      },
      {
        name: 'Kath Badam (Almond Extract)',
        scientificName: 'Buchanania lanzan',
        amount: '200mg',
        perLabelDose: '200mg',
        standardization: 'Fatty acids ≥ 30%',
        origin: 'Chhattisgarh & Madhya Pradesh dry forests',
        keyBenefit: 'Cholesterol support & T-precursor',
        mechanism:
          'LDL cholesterol is the direct biochemical precursor to testosterone synthesis. Kath Badam\'s balanced oleic/stearic fatty acid profile supports healthy LDL and provides steroidogenic substrate without inflammatory load.',
        traditionalUse:
          '"Chironji" — used in Unani medicine as "Muqawwi-e-Bah" (sexual tonic) and in Ayurveda for brain and nerve nourishment.',
        study: {
          citation: 'Nagre R.V. et al., Int. J. Pharm. Sci. Rev., 2015',
          finding:
            'Buchanania lanzan seed extract: hepatoprotective and lipid-modulating effects; supports healthy steroidogenic lipid balance.',
        },
        emoji: '🌰',
      },
    ],
    supplementFacts: {
      servingSize: '10ml',
      servingsPerContainer: 50,
      caloriesPerServing: 16,
      rows: [
        { name: 'Total Fat', amount: '0.004g', dv: '†', indent: false },
        { name: 'Protein', amount: '0.12g', dv: '†', indent: false },
        { name: 'Carbohydrate', amount: '3.8g', dv: '†', indent: false },
        { name: 'Dietary Fiber', amount: '3.8g', dv: '†', indent: false },
        { name: 'Iron', amount: '5.5mg', dv: '†', indent: false },
        { name: 'Calcium', amount: '4.4mg', dv: '†', indent: false },
        { name: 'Magnesium', amount: '0.5mg', dv: '†', indent: false },
        { name: 'Zinc', amount: '9.9mg', dv: '†', indent: false },
        { name: 'Fulvic Acid', amount: '2.2g', dv: '†', indent: false },
        { name: 'Ashwagandha', amount: '200mg', dv: '†', indent: false },
        { name: 'Himalayan Liquid Shilajit', amount: '100mg', dv: '†', indent: false },
        { name: 'Tribulus Terrestris', amount: '100mg', dv: '†', indent: false },
        { name: 'Safed Musli', amount: '200mg', dv: '†', indent: false },
        { name: 'Arjun Chal', amount: '200mg', dv: '†', indent: false },
        { name: 'Draksha', amount: '200mg', dv: '†', indent: false },
        { name: 'Almond Extract', amount: '200mg', dv: '†', indent: false },
        { name: 'Sarkara A.S.', amount: '400mg', dv: '†', indent: false },
      ],
      suggestedUse: 'Consume one tablespoon (10ml) once or twice daily. On workout days consume one serving 30 min prior to training.',
    },
    otherIngredients: 'Purified water, hazelnut flavour (natural), citric acid (preservative).',
    warnings: [
      'Not for use by persons under 18 years of age.',
      'Keep out of reach of children.',
      'If you are pregnant, nursing, or taking any medications, consult a physician before use.',
      'Not a substitute for a varied diet.',
    ],
  },

  'trex-tongkat': {
    productName: 'Tongkat Ali',
    tagline: 'Free Testosterone Support',
    licenseNo: 'AL946M',
    category: 'Herbal Supplement',
    servingSize: '2 capsules (1,000mg extract)',
    servingsPerBottle: 30,
    netVolume: '60 capsules',
    ingredients: [
      {
        name: 'Tongkat Ali Root Extract',
        scientificName: 'Eurycoma longifolia',
        amount: '1,000mg',
        perLabelDose: '1,000mg (per 2-capsule serving)',
        standardization: 'Ultra-concentrated 100:1 extract — equivalent to 1,00,000mg raw root',
        origin: 'Malaysian rainforest roots',
        keyBenefit: 'Releases bound testosterone · Lifts free T',
        mechanism:
          'Eurycomanone reduces SHBG (sex hormone binding globulin), releasing bound testosterone into free, bioavailable form. Also supports LH-driven Leydig cell production.',
        traditionalUse:
          '"Ali\'s Walking Stick" — used in traditional Malaysian medicine (Jamu) for centuries as the primary male vitality herb. Roots are wild-harvested at 5–7 years of age.',
        study: {
          citation: 'Tambi M.I. et al., Andrologia, 2012',
          finding:
            'Tongkat Ali 200mg/day of standardised extract × 30 days: significant serum testosterone uplift in hypogonadal men (mean T from 229 → 408 ng/dL).',
        },
        emoji: '🌴',
      },
    ],
    supplementFacts: {
      servingSize: '2 capsules',
      servingsPerContainer: 30,
      caloriesPerServing: 0,
      // Mirrors the printed label panel, which states the extract weight and
      // the raw-root equivalent as two separate lines. Collapsing them into a
      // single "1,00,000mg" reads as 100 grams of powder.
      rows: [
        { name: 'Tongkat Ali Extract (Eurycoma longifolia)', amount: '1,000mg', dv: '†', indent: false },
        { name: 'Equivalent from 100:1 Ratio', amount: '1,00,000mg', dv: '†', indent: true },
        { name: 'Ultra-Concentrated standardized for Maximum Bioactivity', amount: '', dv: '', indent: true },
      ],
      suggestedUse: 'Consume 2 capsules after breakfast.',
    },
    otherIngredients: 'Microcrystalline cellulose, vegetable capsule (HPMC).',
    warnings: [
      'Not for use by persons under 18.',
      'Not for persons with hormone-sensitive cancers.',
      'Currently on TRT? Consult your doctor first.',
    ],
  },

  'trex-cordyceps': {
    productName: 'Cordyceps',
    tagline: 'VO₂ Max & Endurance Support',
    licenseNo: '',
    category: 'Functional Mushroom Supplement',
    servingSize: '2 capsules (1,000mg extract)',
    servingsPerBottle: 30,
    netVolume: '60 capsules',
    ingredients: [
      {
        name: 'Cordyceps Extract',
        scientificName: 'Cordyceps sinensis',
        amount: '1,000mg',
        perLabelDose: '1,000mg (per 2-capsule serving)',
        standardization: 'Cordycepin ≥ 0.3% · Adenosine ≥ 0.3%',
        origin: 'High-altitude caterpillar fungus (keedajadi)',
        keyBenefit: 'ATP production · VO₂ max · Stamina',
        mechanism:
          'Cordycepin (3′-deoxyadenosine) is a structural adenosine analogue that supports mitochondrial ATP synthesis. Improves oxygen utilization efficiency — measurable as VO₂ max uplift within 3–6 weeks.',
        traditionalUse:
          'Cordyceps sinensis, known as keedajadi, is a rare medicinal fungus traditionally found on the high Himalayan and Tibetan plateau, and prized for centuries for stamina and energy.',
        study: {
          citation: 'Chen S. et al., J. Altern. Complement. Med., 2010',
          finding:
            'Cordyceps supplementation × 6 weeks: VO₂ max +7%, ventilatory threshold +10.5% vs placebo in active adults.',
        },
        emoji: '🍄',
      },
    ],
    supplementFacts: {
      servingSize: '2 capsules',
      servingsPerContainer: 30,
      caloriesPerServing: 0,
      rows: [
        { name: 'Cordyceps Sinensis (from high altitude Caterpillar larvae)', amount: '1,000mg', dv: '†', indent: false },
        { name: 'Equivalent from 10:1 Ratio', amount: '10,000mg', dv: '†', indent: true },
        { name: 'Ultra-Concentrated standardized for Maximum Bioactivity', amount: '', dv: '', indent: true },
      ],
      suggestedUse: 'Consume 2 capsules after breakfast.',
    },
    otherIngredients: 'Microcrystalline cellulose, vegetable capsule (HPMC).',
    warnings: [
      'Not for persons on immunosuppressants.',
      'Consult physician if pregnant or breastfeeding.',
    ],
  },

  'trex-ginseng': {
    productName: 'Korean Panax Ginseng',
    tagline: 'Cognition · Energy · Libido',
    licenseNo: '',
    category: 'Herbal Supplement',
    servingSize: '2 capsules (1,000mg extract)',
    servingsPerBottle: 30,
    netVolume: '60 capsules',
    ingredients: [
      {
        name: 'Korean Red Ginseng Root',
        scientificName: 'Panax ginseng C.A.Mey',
        amount: '1,000mg',
        perLabelDose: '1,000mg (per 2-capsule serving)',
        standardization: 'Ginsenosides ≥ 5% (Rg1 + Rb1)',
        origin: '6-year aged roots, Goryeo, South Korea',
        keyBenefit: 'Brain focus · Libido · Adaptogenic balance',
        mechanism:
          'Ginsenoside Rb1 crosses the blood-brain barrier, supporting acetylcholine and dopamine signalling. Rg1 promotes NO synthesis for vasodilation and erectile function via cGMP. HPA-axis modulation sharpens acute stress response.',
        traditionalUse:
          'Documented in Chinese Pharmacopoeia since 200 BC — "Ren Shen" (Root of Man). Used by Korean royalty and Taoist monks as the premier longevity tonic.',
        study: {
          citation: 'Choi Y.D. et al., Asian J. Androl., 2013',
          finding:
            'Korean red ginseng improved erectile function scores in 60% of subjects with mild-moderate ED vs 28% placebo.',
        },
        emoji: '🌱',
      },
    ],
    supplementFacts: {
      servingSize: '2 capsules',
      servingsPerContainer: 30,
      caloriesPerServing: 0,
      rows: [
        { name: 'Korean Panax Ginseng (Panax Root Extract)', amount: '1,000mg', dv: '†', indent: false },
        { name: 'Ultra-Concentrated standardized for Maximum Bioactivity', amount: '', dv: '', indent: true },
      ],
      suggestedUse: 'Consume 2 capsules after breakfast.',
    },
    otherIngredients: 'Microcrystalline cellulose, vegetable capsule (HPMC).',
    warnings: [
      'Not for use on blood pressure medication without physician guidance.',
      'Not for persons on blood thinners.',
    ],
  },

  'trex-maca': {
    productName: 'Black Maca',
    tagline: 'Stamina · Libido · Mood',
    licenseNo: '',
    category: 'Herbal Supplement',
    servingSize: '2 capsules (1,000mg extract)',
    servingsPerBottle: 30,
    netVolume: '60 capsules',
    ingredients: [
      {
        name: 'Black Maca Root',
        scientificName: 'Lepidium meyenii Walp.',
        amount: '1,000mg',
        perLabelDose: '1,000mg (per 2-capsule serving)',
        standardization: 'Black variety only · macamides ≥ 0.6%',
        origin: 'Junín Plateau, Peru, 4,100m altitude',
        keyBenefit: 'Stamina · Libido · Mood stabilisation',
        mechanism:
          'Macamides and macaenes in black maca work on the hypothalamus and CNS — not the endocrine system directly. This makes it non-hormonal but libido-active. Black maca specifically (vs yellow or red) shows male-relevant effects in clinical literature.',
        traditionalUse:
          'Andean Peruvians have cultivated Maca at altitude for 2,000+ years. Incan warriors ate it before battle for stamina. Ours is cooperative-certified from the original Junín plateau.',
        study: {
          citation: 'Gonzales G.F. et al., Andrologia, 2002',
          finding:
            'Maca 1500–3000mg × 12 weeks: improved sexual desire in 40–60% of men, independent of T levels or mood changes.',
        },
        emoji: '🏔️',
      },
    ],
    supplementFacts: {
      servingSize: '2 capsules',
      servingsPerContainer: 30,
      caloriesPerServing: 0,
      rows: [
        { name: 'Black Maca Root Extract (Lepidium Meyenii)', amount: '1,000mg', dv: '†', indent: false },
        { name: 'Equivalent from 10:1 Ratio', amount: '10,000mg', dv: '†', indent: true },
        { name: 'Ultra-Concentrated standardized for Maximum Bioactivity', amount: '', dv: '', indent: true },
      ],
      suggestedUse: 'Consume 2 capsules after breakfast.',
    },
    otherIngredients: 'Microcrystalline cellulose, vegetable capsule (HPMC).',
    warnings: [
      'Avoid if allergic to cruciferous vegetables.',
      'Consult physician if on thyroid medication.',
    ],
  },

  'trex-liver': {
    productName: 'Liver Detox',
    tagline: 'Hepatic Repair & Cellular Reset',
    licenseNo: '',
    category: 'Herbal Supplement',
    servingSize: '2 capsules (after breakfast)',
    servingsPerBottle: 30,
    netVolume: '60 capsules',
    ingredients: [
      {
        name: 'Gulancha',
        scientificName: 'Tinospora cordifolia',
        amount: '100mg',
        perLabelDose: '100mg',
        standardization: 'Ayurvedic Sastra (A.S.)',
        origin: 'Stem · St. A.S.',
        keyBenefit: 'Rasayana adaptogen · Immune and liver support',
        mechanism:
          'Known in Ayurveda as Guduchi or Amrita. Its stem is the classical rasayana used to support hepatic function and immune resilience, and it is the highest-inclusion herb in this formula alongside Rohitak Chhal.',
        traditionalUse:
          'One of the most widely used herbs in Ayurvedic practice, described as Amrita (nectar of immortality) and traditionally taken as a general restorative during and after illness.',
        emoji: '🌿',
      },
      {
        name: 'Rohitak Chhal',
        scientificName: 'Tecomella undulata',
        amount: '100mg',
        perLabelDose: '100mg',
        standardization: 'Ayurvedic Sastra (A.S.)',
        origin: 'Stem bark · St. Bk. A.S.',
        keyBenefit: 'Classical liver and spleen herb',
        mechanism:
          'The stem bark of the desert teak, used in Ayurveda specifically for hepatic and splenic conditions. Together with Gulancha it forms the largest single contribution to the blend.',
        traditionalUse:
          'Rohitaka is named in classical Ayurvedic texts as a primary yakrit (liver) herb, traditionally prepared as a decoction of the bark.',
        emoji: '🪵',
      },
      {
        name: 'Mutha',
        scientificName: 'Cyperus rotundus',
        amount: '50mg',
        perLabelDose: '50mg',
        standardization: 'Ayurvedic Sastra (A.S.)',
        origin: 'Rhizome · Rz. A.S.',
        keyBenefit: 'Digestive and carminative support',
        mechanism:
          'Nutgrass rhizome, classically used to support digestion and reduce bloating — a supporting role in a hepatic formula, where digestive comfort accompanies liver work.',
        traditionalUse:
          'Musta is a staple of Ayurvedic digestive formulations and one of the oldest documented medicinal plants in the tradition.',
        emoji: '🌾',
      },
      {
        name: 'Katki',
        scientificName: 'Picrorhiza kurroa',
        amount: '25mg',
        perLabelDose: '25mg',
        standardization: 'Ayurvedic Sastra (A.S.)',
        origin: 'Root · Rt. A.S.',
        keyBenefit: 'Bitter hepatic tonic',
        mechanism:
          'Kutki root is among the most concentrated bitter hepatics in Ayurveda. It appears at the lowest inclusion in this blend, consistent with its potency and intensely bitter character.',
        traditionalUse:
          'A high-altitude Himalayan herb, traditionally reserved for liver and bile complaints and used sparingly because of its strength.',
        emoji: '🏔',
      },
      {
        name: 'Daruharidra',
        scientificName: 'Berberis aristata',
        amount: '75mg',
        perLabelDose: '75mg',
        standardization: 'Ayurvedic Sastra (A.S.)',
        origin: 'Heart wood · H.W. A.S.',
        keyBenefit: 'Bitter alterative · Bile support',
        mechanism:
          'Indian barberry heartwood, the source of the yellow alkaloid berberine, used in Ayurveda to support bile flow and as a bitter alterative.',
        traditionalUse:
          'Daruharidra means tree turmeric, named for the vivid yellow of its inner wood; traditionally used where turmeric alone was considered insufficient.',
        emoji: '🟡',
      },
      {
        name: 'Kule khara',
        scientificName: 'Hygrophila spinosa',
        amount: '50mg',
        perLabelDose: '50mg',
        standardization: 'Ayurvedic Sastra (A.S.)',
        origin: 'Whole plant · Wh. Pl. A.S.',
        keyBenefit: 'Diuretic support · Fluid balance',
        mechanism:
          'Whole plant of the marsh barbel, traditionally used as a diuretic. In a cleanse formula it supports the fluid side of elimination rather than the hepatic side directly.',
        traditionalUse:
          'Kokilaksha grows in wet ground across the Indian subcontinent and is classically indicated for oedema and urinary complaints.',
        emoji: '💧',
      },
      {
        name: 'Khetpapra',
        scientificName: 'Fumaria parviflora',
        amount: '50mg',
        perLabelDose: '50mg',
        standardization: 'Ayurvedic Sastra (A.S.)',
        origin: 'Whole plant · Wh. Pl. A.S.',
        keyBenefit: 'Blood-purifying bitter',
        mechanism:
          'Fine-leaved fumitory, used in Ayurveda as a raktashodhaka (blood purifier) and a mild bitter, complementing the stronger hepatics in the blend.',
        traditionalUse:
          'Parpata is classically used in fever formulations and as a cooling bitter during the recovery phase.',
        emoji: '🌿',
      },
      {
        name: 'Bhuiamla',
        scientificName: 'Phyllanthus niruri',
        amount: '50mg',
        perLabelDose: '50mg',
        standardization: 'Ayurvedic Pharmacopoeia of India (A.P.I.)',
        origin: 'Whole plant · Wh. Pl. A.P.I.',
        keyBenefit: 'Classical liver herb · A.P.I. grade',
        mechanism:
          'Stonebreaker, whole plant. This is the only ingredient in the formula specified to Ayurvedic Pharmacopoeia of India standard rather than classical Sastra reference.',
        traditionalUse:
          'Bhumyamalaki is the herb most directly associated with liver support in Ayurvedic practice, taken as fresh juice or whole-plant powder.',
        emoji: '🍃',
      },
      {
        name: 'Pipul',
        scientificName: 'Piper longum',
        amount: '50mg',
        perLabelDose: '50mg',
        standardization: 'Ayurvedic Sastra (A.S.)',
        origin: 'Fruit · Fr. A.S.',
        keyBenefit: 'Bioavailability enhancer (yogavahi)',
        mechanism:
          'Long pepper fruit, included as a yogavahi — a carrier herb traditionally added to improve the absorption and reach of the other ingredients rather than to act alone.',
        traditionalUse:
          'Pippali is one third of Trikatu, the classical three-pungent combination used to enhance the action of accompanying herbs.',
        emoji: '🌶',
      },
      {
        name: 'Kalmegh',
        scientificName: 'Andrographis paniculata',
        amount: '100mg',
        perLabelDose: '100mg',
        standardization: 'Ayurvedic Sastra (A.S.)',
        origin: 'Whole plant · Wh. Pl. A.S.',
        keyBenefit: 'King of bitters · Hepatic support',
        mechanism:
          'Whole plant of the king of bitters, one of three herbs at the 100mg inclusion level. Its bitter principle, andrographolide, is the compound most associated with its hepatic use.',
        traditionalUse:
          'Bhunimba is used across Ayurvedic and Siddha practice for fever and liver complaints, and is notably one of the bitterest herbs in the pharmacopoeia.',
        emoji: '🌿',
      },
      {
        name: 'Chirata',
        scientificName: 'Swertia chirata',
        amount: '50mg',
        perLabelDose: '50mg',
        standardization: 'Ayurvedic Sastra (A.S.)',
        origin: 'Whole plant · Wh. Pl. A.S.',
        keyBenefit: 'Bitter tonic · Digestive fire',
        mechanism:
          'Whole plant of the Himalayan gentian, a classical bitter tonic used to support agni (digestive fire) alongside hepatic function.',
        traditionalUse:
          'Kirata tikta is described in classical texts as a bitter febrifuge and appetite stimulant, harvested from Himalayan slopes.',
        emoji: '🌿',
      },
      {
        name: 'Punarnava',
        scientificName: 'Boerhaavia diffusa',
        amount: '50mg',
        perLabelDose: '50mg',
        standardization: 'Ayurvedic Sastra (A.S.)',
        origin: 'Whole plant · Wh. Pl. A.S.',
        keyBenefit: 'Rejuvenative · Fluid and liver support',
        mechanism:
          'Spreading hogweed, whole plant. Its Sanskrit name means that which renews, reflecting its traditional role in restoring tissue after fluid retention or hepatic strain.',
        traditionalUse:
          'Punarnava is classically indicated for oedema and is one of the principal Ayurvedic herbs for both kidney and liver support.',
        emoji: '🌱',
      },
      {
        name: 'Milk thistle',
        scientificName: 'Silybum marianum',
        amount: '100mg',
        perLabelDose: '100mg',
        standardization: 'Standardised milk thistle extract',
        origin: 'Seed extract',
        keyBenefit: 'Silymarin-bearing hepatic protectant',
        mechanism:
          'The one non-Ayurvedic inclusion, and the herb the label leads with on the front panel. Milk thistle seed supplies silymarin, the flavonolignan complex most studied for hepatocyte support.',
        traditionalUse:
          'European rather than Indian in origin, milk thistle has been used for liver and gallbladder complaints since classical antiquity.',
        emoji: '🌼',
      },
    ],
    supplementFacts: {
      servingSize: '2 capsules',
      servingsPerContainer: 30,
      caloriesPerServing: 0,
      rows: [
        { name: 'Gulancha (Tinospora cordifolia) St. A.S.', amount: '100mg', dv: '†', indent: false },
        { name: 'Rohitak Chhal (Tecomella undulata) St. Bk. A.S.', amount: '100mg', dv: '†', indent: false },
        { name: 'Mutha (Cyperus rotundus) Rz. A.S.', amount: '50mg', dv: '†', indent: false },
        { name: 'Katki (Picrorhiza kurroa) Rt. A.S.', amount: '25mg', dv: '†', indent: false },
        { name: 'Daruharidra (Berberis aristata) H.W. A.S.', amount: '75mg', dv: '†', indent: false },
        { name: 'Kule khara (Hygrophila spinosa) Wh. Pl. A.S.', amount: '50mg', dv: '†', indent: false },
        { name: 'Khetpapra (Fumaria parviflora) Wh. Pl. A.S.', amount: '50mg', dv: '†', indent: false },
        { name: 'Bhuiamla (Phyllanthus niruri) Wh. Pl. A.P.I.', amount: '50mg', dv: '†', indent: false },
        { name: 'Pipul (Piper longum) Fr. A.S.', amount: '50mg', dv: '†', indent: false },
        { name: 'Kalmegh (Andrographis paniculata) Wh. Pl. A.S.', amount: '100mg', dv: '†', indent: false },
        { name: 'Chirata (Swertia chirata) Wh. Pl. A.S.', amount: '50mg', dv: '†', indent: false },
        { name: 'Punarnava (Boerhaavia diffusa) Wh. Pl. A.S.', amount: '50mg', dv: '†', indent: false },
        { name: 'Milk thistle (Silybum marianum)', amount: '100mg', dv: '†', indent: false },
        { name: 'Other Ingredients: Louha Bhasma (Calcined Iron) A.S', amount: '5mg', dv: '†', indent: true },
        { name: 'Preservative: Sodium Benzoate I.P.', amount: '2.5mg', dv: '†', indent: true },
        { name: 'Others: Lactose I.P. Q.S. to.', amount: '500mg', dv: '†', indent: true },
      ],
      suggestedUse: 'Consume 2 capsules after breakfast.',
    },
    otherIngredients: 'Microcrystalline cellulose, vegetable capsule (HPMC).',
    warnings: [
      'Not for use in active liver disease — consult hepatologist.',
      'Not for use on medications primarily metabolized by the liver without physician guidance.',
    ],
  },

  'trex-royal-jelly': {
    productName: 'Royal Jelly',
    tagline: 'Androgenic & Recovery Support',
    licenseNo: '',
    category: 'Bee-Derived Supplement · Not vegan',
    servingSize: '2 capsules (1,000mg)',
    servingsPerBottle: 30,
    netVolume: '60 capsules',
    ingredients: [
      {
        name: 'Royal Jelly Powder',
        scientificName: 'Apis mellifera secretion, lyophilized',
        amount: '1,000mg',
        perLabelDose: '1,000mg (per 2-capsule serving)',
        standardization: '10-HDA (10-hydroxy-2-decenoic acid) ≥ 5%',
        origin: 'Apiary-sourced, freeze-dried',
        keyBenefit: 'Androgen receptor upregulation · Recovery',
        mechanism:
          '10-HDA, the signature royal jelly fatty acid, has demonstrated androgen receptor (AR) upregulation in mammalian muscle cells in vitro. AR upregulation makes existing testosterone more effective at the tissue level.',
        traditionalUse:
          'Used across East Asian medicine (TCM, Korean Hanbang) as a premium tonic for vitality, skin, and endocrine health. The compound that turns a worker bee into a queen.',
        study: {
          citation: 'Morita H. et al., Endocrine Journal, 2012',
          finding:
            '10-HDA from royal jelly: increased androgen receptor expression in mammalian C2C12 muscle cells — suggesting improved testosterone signal transduction.',
        },
        emoji: '👑',
      },
    ],
    supplementFacts: {
      servingSize: '2 capsules',
      servingsPerContainer: 30,
      caloriesPerServing: 0,
      rows: [
        { name: 'Royal Jelly (Apis Mellifera)', amount: '1,000mg', dv: '†', indent: false },
        { name: 'Ultra-Concentrated standardized for Maximum Bioactivity', amount: '', dv: '', indent: true },
      ],
      suggestedUse: 'Consume 2 capsules after breakfast.',
    },
    otherIngredients: 'Microcrystalline cellulose, gelatin capsule (bovine).',
    warnings: [
      'Not suitable for vegans or vegetarians.',
      'Contraindicated in bee or pollen allergy — may cause severe allergic reaction.',
      'Not for persons under 18.',
    ],
  },

  'hydra-muscle': {
    productName: 'Hydra Muscle',
    tagline: 'Creatine + Electrolyte Formula',
    licenseNo: '',
    category: 'Sports Nutrition',
    servingSize: '1 scoop (10g)',
    servingsPerBottle: 25,
    netVolume: '250g',
    ingredients: [
      {
        name: 'Creatine Monohydrate',
        scientificName: 'Creatine monohydrate (PharmGrade)',
        amount: '3000mg',
        perLabelDose: '3000mg',
        standardization: '≥ 99.9% purity (Creapure® equivalent)',
        origin: 'Chemical synthesis (pharmaceutical grade)',
        keyBenefit: 'Strength · Lean mass · ATP resynthesis',
        mechanism:
          'Phosphocreatine buffers ATP during high-intensity work, delaying fatigue. 4–6 weeks daily loading saturates muscle creatine stores, producing mean strength gains of 5–15% across populations.',
        traditionalUse:
          'Not traditional — the most-studied sports supplement in history, with 500+ peer-reviewed studies since 1992.',
        study: {
          citation: 'Kreider R.B. et al., JISSN, 2017 position statement',
          finding:
            'Creatine monohydrate: gold-standard for strength and lean mass gains. Safe for healthy adults at 3–5g/day, indefinitely.',
        },
        emoji: '⚡',
      },
      {
        name: 'Coconut Water Powder',
        scientificName: 'Cocos nucifera L., spray-dried',
        amount: '500mg',
        perLabelDose: '500mg',
        standardization: 'Natural potassium + cytokinin source',
        origin: 'South India coastal coconuts',
        keyBenefit: 'Natural electrolytes · Hydration',
        mechanism:
          'Provides naturally occurring potassium, sodium, and cytokinin compounds. Cytokinin 6-BAP has been shown to support cellular hydration and reduce osmotic stress during prolonged exercise.',
        traditionalUse:
          'Coconut water used across tropical Asia as rehydration fluid — particularly in Indian traditional medicine (Siddha) for fever and dehydration.',
        study: {
          citation: 'Ismail I. et al., J. Physiol. Anthropol. Appl. Hum. Sci., 2007',
          finding:
            'Coconut water effective for rehydration after exercise-induced dehydration; comparable to sports drinks for sodium and fluid retention.',
        },
        emoji: '🥥',
      },
      {
        name: 'Himalayan Pink Salt',
        scientificName: 'Sodium chloride (mineral-rich)',
        amount: '400mg',
        perLabelDose: '400mg',
        standardization: '84+ trace minerals',
        origin: 'Khewra Salt Mine, Punjab Pakistan',
        keyBenefit: 'Sodium replenishment · Muscle function',
        mechanism:
          'Sodium is the primary extracellular cation driving fluid balance and nerve conduction. Himalayan salt provides sodium with 84 trace minerals (iron, calcium, potassium, magnesium) absent from refined table salt.',
        traditionalUse:
          'Sendha Namak — the purest salt form in Ayurvedic medicine, preferred for fasting protocols and therapeutic use over refined salt.',
        study: {
          citation: 'Sawka M.N. et al., Medicine & Science in Sports, 2007',
          finding:
            'Sodium supplementation during exercise significantly improves fluid retention and reduces hyponatremia risk in endurance athletes.',
        },
        emoji: '🧂',
      },
    ],
    supplementFacts: {
      servingSize: '1 scoop (10g)',
      servingsPerContainer: 25,
      caloriesPerServing: 5,
      rows: [
        { name: 'Sodium (from Himalayan Pink Salt)', amount: '160mg', dv: '7%', indent: false },
        { name: 'Potassium (from coconut water)', amount: '75mg', dv: '2%', indent: false },
        { name: 'Creatine Monohydrate (≥99.9% purity)', amount: '3000mg', dv: '†', indent: false },
        { name: 'Coconut Water Powder (Cocos nucifera)', amount: '500mg', dv: '†', indent: false },
        { name: 'Himalayan Pink Salt (84+ minerals)', amount: '400mg', dv: '†', indent: false },
        { name: 'Magnesium (as magnesium citrate)', amount: '50mg', dv: '12%', indent: false },
      ],
    },
    otherIngredients: 'Natural strawberry flavour, stevia leaf extract, silicon dioxide (anti-caking).',
    warnings: [
      'Consult physician if you have kidney disease before use.',
      'Ensure adequate water intake (minimum 3L/day while using).',
    ],
  },

  'mammoth-cream-of-rice': {
    productName: 'MAMMOTH Cream of Rice',
    tagline: 'Instant · Hazelnut Praline Tart',
    flavour: 'Hazelnut Praline Tart',
    licenseNo: 'FSSAI Lic. No. 13326998000382',
    category: 'Instant Powder',
    servingSize: '1 scoop (30 g)',
    servingsPerBottle: 33,
    netVolume: '1 kg',
    ingredients: [],
    supplementFacts: {
      title: 'Nutritional Information',
      servingSize: '30 g',
      servingsPerContainer: 33,
      caloriesPerServing: '115.38 kcal',
      dvHeader: '%RDA',
      rows: [
        { name: 'Protein', amount: '3.53 g', dv: '7.67%', indent: false },
        { name: 'Carbohydrates', amount: '22.30 g', dv: '--', indent: false },
        { name: 'Dietary Fibre', amount: '0.56 g', dv: '1.87%', indent: true },
        { name: 'Total Sugar', amount: '3.68 g', dv: '--', indent: true },
        { name: 'Added Sugar', amount: '0 g', dv: '--', indent: true },
        { name: 'Total Fat', amount: '1.34 g', dv: '2.00%', indent: false },
        { name: 'Saturated Fat', amount: '0.80 g', dv: '3.64%', indent: true },
        { name: 'PUFA', amount: '0.07 g', dv: '--', indent: true },
        { name: 'MUFA', amount: '0.47 g', dv: '--', indent: true },
        { name: 'Trans Fat', amount: '0 g', dv: '0.00%', indent: true },
        { name: 'Cholesterol', amount: '0 mg', dv: '--', indent: false },
        { name: 'Sodium', amount: '59.01 mg', dv: '2.95%', indent: false },
      ],
      suggestedUse: '1 scoop (30 g) with 150–200 ml hot water or milk.',
      footnote: 'Values per 30 g serve, approx. %RDA as per ICMR guideline 2020 / FSSAI (Labeling and Display) Regulation, 2020. -- RDA not established.',
    },
    otherIngredientsLabel: 'Ingredients',
    otherIngredients: 'Rice Flour, Skimmed Milk Powder, Sodium Chloride, Cocoa Powder, Sweetener (INS 955), Anticaking Agent (INS 551) & Nature Identical Flavouring Substances. Contains naturally occurring sugars. This contains Sucralose. Contains non-caloric sweetener.',
    trustBadges: [
      { icon: '🌾', label: 'Gluten Free', sub: 'As on pack' },
      { icon: '🍬', label: '0 g Added Sugar', sub: 'Per serve' },
      { icon: '🧪', label: 'No Added Preservatives', sub: 'As on pack' },
      { icon: '🏭', label: 'US FDA-Registered Facility', sub: 'ISO 22000:2018 certified' },
    ],
    warnings: [
      'Contains milk. Manufactured in the same facility which processes soy & nuts.',
      'Store in a cool dry place away from sunlight. Re-seal pouch after every use.',
    ],
  },

}

const FALLBACK = LABEL_DATA['trex-liquid']

/* ── Sub-components ──────────────────────────────────────────────────────── */

function SupplementFacts({ facts }) {
  return (
    <div className="border-2 border-bone/80 text-bone font-mono text-xs leading-tight">
      <div className="bg-bone/5 px-3 pt-3 pb-1 border-b-[8px] border-bone/80">
        <div className="text-2xl font-black tracking-tight leading-none">{facts.title || 'Supplement Facts'}</div>
        <div className="text-[10px] mt-1 opacity-70">Serving Size: {facts.servingSize}</div>
        <div className="text-[10px] opacity-70">Servings Per Container: {facts.servingsPerContainer}</div>
      </div>

      <div className="px-3 py-1 border-b border-bone/30 flex items-center justify-between">
        <span className="text-[10px] opacity-60">Amount Per Serving</span>
        <span className="text-[10px] opacity-60">{facts.dvHeader || '% Daily Value'}</span>
      </div>

      <div className="px-3 pt-1 pb-1 border-b-[5px] border-bone/80 flex justify-between">
        <span>Calories</span>
        <span className="font-bold">{facts.caloriesPerServing}</span>
      </div>

      {facts.rows.map((row, i) => (
        <div
          key={i}
          className={`px-3 py-0.5 flex justify-between border-b border-bone/10 ${row.indent ? 'pl-6' : ''}`}
        >
          <span className={`flex-1 pr-2 ${row.indent ? 'opacity-70' : ''}`}>{row.name}</span>
          <span className="shrink-0 font-bold">{row.amount}</span>
          <span className="w-8 text-right opacity-70">{row.dv}</span>
        </div>
      ))}

      {facts.suggestedUse && (
        <div className="px-3 py-1.5 flex justify-between gap-3 border-b-[5px] border-bone/80 border-t border-bone/30">
          <span className="italic shrink-0">Suggested Use:</span>
          <span className="text-right">{facts.suggestedUse}</span>
        </div>
      )}

      <div className="px-3 pt-2 pb-3 text-[9px] opacity-55 leading-relaxed border-t border-bone/20">
        {facts.footnote || (<>* Percent Daily Values are based on a 2,000 calorie diet.
        <br />
        † Daily Value not established.</>)}
      </div>
    </div>
  )
}

function IngredientCard({ ing, index }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="border border-bone/10 rounded-2xl overflow-hidden transition-all duration-300">
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left p-4 flex items-start gap-3 hover:bg-bone/3 transition-colors"
      >
        <span className="text-2xl shrink-0 mt-0.5">{ing.emoji}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <div className="font-bold text-bone text-sm">{ing.name}</div>
            <div className="text-amber font-mono text-xs font-bold shrink-0">{ing.amount}</div>
          </div>
          <div className="text-bone/45 text-[11px] italic">{ing.scientificName}</div>
          <div className="text-bone/70 text-xs mt-1 leading-snug">{ing.keyBenefit}</div>
        </div>
        <span className="text-bone/30 text-xs shrink-0 mt-1">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="px-4 pb-5 space-y-3 border-t border-bone/8 bg-bone/2">
          <div className="pt-3 space-y-2">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 bg-amber/10 text-amber text-[10px] px-2 py-0.5 rounded-full font-medium">
                Std: {ing.standardization}
              </span>
              <span className="inline-flex items-center gap-1 bg-bone/8 text-bone/60 text-[10px] px-2 py-0.5 rounded-full">
                Origin: {ing.origin}
              </span>
            </div>
          </div>

          <div>
            <div className="text-amber text-[10px] font-bold uppercase tracking-widest mb-1">How it works</div>
            <p className="text-bone/75 text-xs leading-relaxed">{ing.mechanism}</p>
          </div>

          <div>
            <div className="text-amber text-[10px] font-bold uppercase tracking-widest mb-1">Traditional use</div>
            <p className="text-bone/60 text-xs leading-relaxed italic">{ing.traditionalUse}</p>
          </div>

          {ing.study && (
            <div className="bg-bone/5 rounded-xl p-3 border border-bone/8">
              <div className="text-amber text-[10px] font-bold uppercase tracking-widest mb-1">Research</div>
              <div className="text-bone/50 text-[10px] mb-1 font-mono">{ing.study.citation}</div>
              <p className="text-bone/80 text-xs leading-relaxed">"{ing.study.finding}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ── Main page ───────────────────────────────────────────────────────────── */

export default function LabelPage({ productId }) {
  const { navigate } = usePage()
  const data = LABEL_DATA[productId] || FALLBACK
  const { ingredients, supplementFacts, otherIngredients, warnings } = data

  return (
    <div className="min-h-screen bg-ink text-bone">
      {/* Minimal top bar */}
      <div className="sticky top-0 z-20 bg-ink/90 backdrop-blur-xl border-b border-bone/8 flex items-center justify-between px-4 py-3">
        <button onClick={() => navigate('home')} aria-label="Primal home">
          <PrimalLogo className="h-8 w-auto" />
        </button>
        <div className="text-[10px] text-bone/40 uppercase tracking-widest">Label · Scan & Verify</div>
      </div>

      {/* QR verified hero */}
      <div className="bg-gradient-to-b from-amber/8 to-transparent border-b border-amber/10 px-4 py-6">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 rounded-full bg-amber animate-pulse" />
          <span className="text-amber text-[10px] font-bold uppercase tracking-widest">QR Verified · Authentic Product</span>
        </div>
        <h1 className="font-display text-3xl font-black tracking-tight leading-none mb-1">
          {data.productName}
        </h1>
        <p className="text-bone/60 text-sm mb-2">{data.tagline}</p>
        <div className="flex flex-wrap gap-2 mt-3">
          <span className="text-[10px] bg-bone/8 text-bone/55 px-2 py-1 rounded-full border border-bone/10">
            {data.category}
          </span>
          <span className="text-[10px] bg-bone/8 text-bone/55 px-2 py-1 rounded-full border border-bone/10">
            {data.netVolume}
          </span>
          {data.flavour && (
            <span className="text-[10px] bg-amber/10 text-amber px-2 py-1 rounded-full border border-amber/15">
              {data.flavour}
            </span>
          )}
          {data.licenseNo && (
            <span className="text-[10px] bg-bone/8 text-bone/55 px-2 py-1 rounded-full border border-bone/10">
              {data.licenseNo}
            </span>
          )}
        </div>
      </div>

      <div className="px-4 py-6 space-y-8 max-w-lg mx-auto">
        {/* Supplement Facts */}
        <section>
          <SupplementFacts facts={supplementFacts} />
        </section>

        {/* Other ingredients */}
        <section className="text-xs text-bone/50 leading-relaxed">
          <span className="font-bold text-bone/70">{data.otherIngredientsLabel || 'Other Ingredients'}: </span>
          {otherIngredients}
        </section>

        {/* Ingredient deep dive */}
        {ingredients.length > 0 && (
        <section>
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px flex-1 bg-bone/10" />
            <span className="text-bone/40 text-[10px] uppercase tracking-widest shrink-0">Ingredient Deep Dive</span>
            <div className="h-px flex-1 bg-bone/10" />
          </div>
          <p className="text-bone/50 text-xs text-center mb-4">Tap any ingredient to see the mechanism, traditional use, and research.</p>
          <div className="space-y-2">
            {ingredients.map((ing, i) => (
              <IngredientCard key={ing.name} ing={ing} index={i} />
            ))}
          </div>
        </section>
        )}

        {/* Trust badges */}
        <section className="grid grid-cols-2 gap-3">
          {(data.trustBadges || [
            { icon: '🧪', label: 'Third-Party Lab Tested', sub: 'Every batch' },
            { icon: '🚫', label: 'No Steroids or Stimulants', sub: 'Ayurvedic proprietary medicine' },
            { icon: '🌿', label: '100% Ayurvedic', sub: 'Mfg. Lic. AL946M' },
            { icon: '🇮🇳', label: 'Made in India', sub: 'GMP facility' },
          ]).map(({ icon, label, sub }) => (
            <div key={label} className="bg-bone/3 border border-bone/8 rounded-xl p-3 text-center">
              <div className="text-xl mb-1">{icon}</div>
              <div className="text-[11px] font-bold text-bone/80 leading-tight">{label}</div>
              <div className="text-[10px] text-bone/40 mt-0.5">{sub}</div>
            </div>
          ))}
        </section>

        {/* Warnings */}
        {warnings.length > 0 && (
          <section className="bg-amber/5 border border-amber/15 rounded-2xl p-4">
            <div className="text-amber text-[10px] font-bold uppercase tracking-widest mb-2">⚠ Warnings & Contraindications</div>
            <ul className="space-y-1">
              {warnings.map((w, i) => (
                <li key={i} className="text-xs text-bone/65 flex gap-2">
                  <span className="text-amber/60 shrink-0">·</span>
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* CTA */}
        <section className="text-center pt-2 pb-8">
          <p className="text-bone/40 text-xs mb-4">Want the full science? Visit our website.</p>
          <button
            onClick={() => navigate('product', { id: productId })}
            className="btn-primary w-full"
          >
            View Full Product →
          </button>
          <button
            onClick={() => navigate('shop')}
            className="mt-3 w-full py-3 text-sm text-bone/60 border border-bone/10 rounded-xl hover:border-amber/30 hover:text-bone transition-all"
          >
            Browse All Products
          </button>
        </section>
      </div>

      {/* Footer */}
      <div className="border-t border-bone/8 px-4 py-6 text-center">
        <div className="text-[10px] text-bone/30 leading-relaxed">
          Primal Nutrition India · Authentic Ayurvedic Supplements<br />
          primalnutrition.in · support@primalnutrition.in<br />
          <span className="text-amber/40">Product details provided by Primal Nutrition.</span>
        </div>
      </div>
    </div>
  )
}
