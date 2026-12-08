export type Medicine = {
  id: string;
  name: string;
  category: string;
  stock_qty: number;
  reorder_threshold: number;
  prescription_required: boolean;
  dosage: string;
  unit_price: number;
  unit: string;
  description: string;
  imageUrl?: string;
};

export type Order = {
  id: string;
  patient_id: string;
  medicine_id: string;
  qty: number;
  date: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  trace_id: string;
  total_price: number;
};

export type Patient = {
  id: string;
  name: string;
  age: number;
  member_id: string;
  history: string[];
  email: string;
};

export type RefillAlert = {
  patient_id: string;
  patient_name: string;
  medicine_name: string;
  days_left: number;
  exhaustion_date: string;
  alert: boolean;
};

interface GlobalPharmaStore {
  medicines?: Medicine[];
  orders?: Order[];
  patients?: Patient[];
}

const globalStore = global as typeof globalThis & GlobalPharmaStore;

const INITIAL_MEDICINES: Medicine[] = [
  // --- Original 13 Seeded Records (IDs & core metrics preserved) ---
  {
    id: '16066',
    name: 'Panthenol Spray',
    category: 'Skin Care',
    stock_qty: 85,
    reorder_threshold: 20,
    prescription_required: false,
    dosage: '130 g',
    unit_price: 160.95,
    unit: 'Spray',
    description: 'Schaumspray zur Anwendung auf der Haut. Fördert die Regeneration gereizter oder geschädigter Haut.',
    imageUrl: 'https://mldrzrohgleb.i.optimole.com/DZ7UBIM-7k3QV524/w:300/h:300/q:auto/https://farmakom.ua/wp-content/uploads/2019/03/Pantenol-sprej-aerozol-58-g-130-g.jpg'
  },
  {
    id: '976308',
    name: 'NORSAN Omega-3 Total',
    category: 'Supplements',
    stock_qty: 42,
    reorder_threshold: 15,
    prescription_required: false,
    dosage: '200 ml',
    unit_price: 270.00,
    unit: 'Bottle',
    description: 'Flüssiges Omega-3 aus Fisch. Unterstützt Herz, Gehirn und Gelenke.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Kala%C3%B6ljy_FishOil.jpg/960px-Kala%C3%B6ljy_FishOil.jpg'
  },
  {
    id: '977179',
    name: 'NORSAN Omega-3 Vegan',
    category: 'Supplements',
    stock_qty: 30,
    reorder_threshold: 10,
    prescription_required: false,
    dosage: '100 ml',
    unit_price: 290.00,
    unit: 'Bottle',
    description: 'Pflanzliches Omega-3 aus Algen. Geeignet für Vegetarier und Veganer.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Omega_3_Fish_oil_softgel_capsules.jpg/960px-Omega_3_Fish_oil_softgel_capsules.jpg'
  },
  {
    id: '993687',
    name: 'NORSAN Omega-3 Kapseln',
    category: 'Supplements',
    stock_qty: 60,
    reorder_threshold: 15,
    prescription_required: false,
    dosage: '120 st',
    unit_price: 290.00,
    unit: 'Capsules',
    description: 'Omega-3-Kapseln zur täglichen Nahrungsergänzung.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Fish_Oil_Capsules.jpg/960px-Fish_Oil_Capsules.jpg'
  },
  {
    id: '1225428',
    name: 'Vividrin iso EDO Augentropfen',
    category: 'Eye Care',
    stock_qty: 45,
    reorder_threshold: 10,
    prescription_required: false,
    dosage: '30x0.5 ml',
    unit_price: 82.80,
    unit: 'Vials',
    description: 'Konservierungsmittelfreie Augentropfen zur Linderung allergischer Beschwerden.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Refresh_Tears_Lubricant_Eye_Drops.jpg/960px-Refresh_Tears_Lubricant_Eye_Drops.jpg'
  },
  {
    id: '202796',
    name: 'Aqualibra 80mg',
    category: 'Urology',
    stock_qty: 55,
    reorder_threshold: 12,
    prescription_required: false,
    dosage: '60 st',
    unit_price: 278.20,
    unit: 'Tablets',
    description: 'Pflanzliches Arzneimittel zur Unterstützung der Blasenfunktion.',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400&h=400'
  },
  {
    id: '1103035',
    name: 'Vitasprint Pro Energie',
    category: 'Vitamins',
    stock_qty: 110,
    reorder_threshold: 25,
    prescription_required: false,
    dosage: '8 st',
    unit_price: 159.50,
    unit: 'Vials',
    description: 'Nahrungsergänzungsmittel mit B-Vitaminen und Aminosäuren.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/B_vitamin_supplement_tablets.jpg/960px-B_vitamin_supplement_tablets.jpg'
  },
  {
    id: '27955',
    name: 'Cystinol akut',
    category: 'Urology',
    stock_qty: 38,
    reorder_threshold: 10,
    prescription_required: false,
    dosage: '60 st',
    unit_price: 265.00,
    unit: 'Tablets',
    description: 'Pflanzliches Arzneimittel zur Behandlung akuter Harnwegsinfektionen.',
    imageUrl: 'https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&q=80&w=400&h=400'
  },
  {
    id: '30955',
    name: 'Cromo-ratiopharm Augentropfen',
    category: 'Eye Care',
    stock_qty: 70,
    reorder_threshold: 15,
    prescription_required: false,
    dosage: '20x0.5 ml',
    unit_price: 75.90,
    unit: 'Vials',
    description: 'Antiallergische Augentropfen zur Vorbeugung allergischer Reaktionen.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/CVS_Health_Olopatadine_HCI_Eye_Drops.jpg/960px-CVS_Health_Olopatadine_HCI_Eye_Drops.jpg'
  },
  {
    id: '1162261',
    name: 'Kijimea Reizdarm PRO',
    category: 'Digestive',
    stock_qty: 55,
    reorder_threshold: 15,
    prescription_required: false,
    dosage: '28 st',
    unit_price: 389.90,
    unit: 'Capsules',
    description: 'Medizinisches Produkt zur Linderung von Symptomen des Reizdarmsyndroms.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Capsules_Spilling_from_Bottle_%2834356373370%29.jpg/960px-Capsules_Spilling_from_Bottle_%2834356373370%29.jpg'
  },
  {
    id: '1240782',
    name: 'Mucosolvan 1 mal täglich',
    category: 'Respiratory',
    stock_qty: 48,
    reorder_threshold: 10,
    prescription_required: false,
    dosage: '50 st',
    unit_price: 399.70,
    unit: 'Capsules',
    description: 'Langwirksames Arzneimittel zur Schleimlösung bei Husten.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Cough_medicine.jpg/960px-Cough_medicine.jpg'
  },
  {
    id: '1329121',
    name: 'Paracetamol 500 mg',
    category: 'Pain Relief',
    stock_qty: 500,
    reorder_threshold: 50,
    prescription_required: false,
    dosage: '20 st',
    unit_price: 25.00,
    unit: 'Tablets',
    description: 'Schmerz- und fiebersenkendes Arzneimittel.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Medication_Paracetamol.JPG/960px-Medication_Paracetamol.JPG'
  },
  {
    id: '202006',
    name: 'Ramipril 10 mg',
    category: 'Cardiac',
    stock_qty: 90,
    reorder_threshold: 20,
    prescription_required: true,
    dosage: '20 st',
    unit_price: 125.90,
    unit: 'Tablets',
    description: 'Verschreibungspflichtiges Arzneimittel bei Behandlung von Bluthochdruck.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Brintellix_TL_5mg_blister.jpg/960px-Brintellix_TL_5mg_blister.jpg'
  },

  // --- Extended Clinical Catalog across all Pharmacy Categories ---
  {
    id: '301001',
    name: 'Ibuprofen 400 mg',
    category: 'Pain Relief',
    stock_qty: 240,
    reorder_threshold: 40,
    prescription_required: false,
    dosage: '20 Tablets',
    unit_price: 48.50,
    unit: 'Tablets',
    description: 'Non-steroidal anti-inflammatory tablets for fever, headache, and mild-to-moderate pain relief.',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/Ultracet_tablets.jpg'
  },
  {
    id: '301002',
    name: 'Dolo-650 Paracetamol',
    category: 'Pain Relief',
    stock_qty: 310,
    reorder_threshold: 50,
    prescription_required: false,
    dosage: '15 Tablets',
    unit_price: 34.00,
    unit: 'Tablets',
    description: 'Antipyretic and analgesic tablets for fast relief from fever and body aches.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Paracetamol_650.jpg/960px-Paracetamol_650.jpg'
  },
  {
    id: '302001',
    name: 'Amoxicillin + Clavulanic Acid 625 mg',
    category: 'Antibiotics',
    stock_qty: 65,
    reorder_threshold: 20,
    prescription_required: true,
    dosage: '10 Tablets',
    unit_price: 215.00,
    unit: 'Tablets',
    description: 'Broad-spectrum beta-lactam antibiotic combination for bacterial respiratory and ENT infections.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Generic_amoxicillin-clavulanic_acid_tablets_with_875mg_amoxicillin.jpg/960px-Generic_amoxicillin-clavulanic_acid_tablets_with_875mg_amoxicillin.jpg'
  },
  {
    id: '302002',
    name: 'Azithromycin 500 mg',
    category: 'Antibiotics',
    stock_qty: 14,
    reorder_threshold: 20,
    prescription_required: true,
    dosage: '5 Tablets',
    unit_price: 118.00,
    unit: 'Tablets',
    description: 'Macrolide antibiotic prescribed for bacterial chest, throat, and skin infections.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Antibiotic_pills.jpg/960px-Antibiotic_pills.jpg'
  },
  {
    id: '302003',
    name: 'Cefixime 200 mg',
    category: 'Antibiotics',
    stock_qty: 40,
    reorder_threshold: 15,
    prescription_required: true,
    dosage: '10 Tablets',
    unit_price: 132.50,
    unit: 'Tablets',
    description: 'Third-generation cephalosporin antibiotic for urinary and respiratory tract infections.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Antibiotics.jpg/960px-Antibiotics.jpg'
  },
  {
    id: '303001',
    name: 'Vitamin D3 60,000 IU',
    category: 'Vitamins',
    stock_qty: 120,
    reorder_threshold: 25,
    prescription_required: false,
    dosage: '8 Capsules',
    unit_price: 145.00,
    unit: 'Capsules',
    description: 'Cholecalciferol softgel capsules supporting bone health, calcium absorption, and immunity.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Omega_3_Fish_oil_softgel_capsules.jpg/960px-Omega_3_Fish_oil_softgel_capsules.jpg'
  },
  {
    id: '303002',
    name: 'Multivitamin + B-Complex Daily',
    category: 'Vitamins',
    stock_qty: 95,
    reorder_threshold: 20,
    prescription_required: false,
    dosage: '30 Tablets',
    unit_price: 210.00,
    unit: 'Tablets',
    description: 'Balanced daily B-vitamins, Vitamin C, and Zinc formula for energy and metabolic support.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Prenatal_vitamin_tablets.jpg/960px-Prenatal_vitamin_tablets.jpg'
  },
  {
    id: '304001',
    name: 'Salbutamol 100 mcg Inhaler',
    category: 'Respiratory',
    stock_qty: 28,
    reorder_threshold: 10,
    prescription_required: true,
    dosage: '200 Doses',
    unit_price: 175.00,
    unit: 'Spray',
    description: 'Pressurized metered-dose bronchodilator inhaler for rapid relief of bronchospasm and wheezing.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Metered-Dose_Inhaler_%28Adult%29.png/960px-Metered-Dose_Inhaler_%28Adult%29.png'
  },
  {
    id: '304002',
    name: 'Ambroxol + Guaifenesin Cough Syrup',
    category: 'Respiratory',
    stock_qty: 64,
    reorder_threshold: 15,
    prescription_required: false,
    dosage: '100 ml',
    unit_price: 112.00,
    unit: 'Bottle',
    description: 'Expectorant and mucolytic syrup for productive cough and chest congestion relief.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Dynatussin_Syrup_cough_medicine4.jpg/960px-Dynatussin_Syrup_cough_medicine4.jpg'
  },
  {
    id: '305001',
    name: 'Omeprazole 20 mg Gastro-Resistant',
    category: 'Digestive',
    stock_qty: 140,
    reorder_threshold: 30,
    prescription_required: false,
    dosage: '15 Capsules',
    unit_price: 68.00,
    unit: 'Capsules',
    description: 'Proton pump inhibitor capsules for heartburn, acid reflux, and gastric protection.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/%E3%82%AA%E3%83%A1%E3%83%97%E3%83%A9%E3%82%BE%E3%83%BC%E3%83%AB20mg.jpg/960px-%E3%82%AA%E3%83%A1%E3%83%97%E3%83%A9%E3%82%BE%E3%83%BC%E3%83%AB20mg.jpg'
  },
  {
    id: '305002',
    name: 'Pantoprazole 40 mg',
    category: 'Digestive',
    stock_qty: 12,
    reorder_threshold: 25,
    prescription_required: false,
    dosage: '15 Tablets',
    unit_price: 94.50,
    unit: 'Tablets',
    description: 'Enteric-coated tablets for acidity, GERD, and gastric ulcer prophylaxis.',
    imageUrl: 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?auto=format&fit=crop&q=80&w=400&h=400'
  },
  {
    id: '306001',
    name: 'Betamethasone + Salicylic Ointment',
    category: 'Skin Care',
    stock_qty: 34,
    reorder_threshold: 10,
    prescription_required: true,
    dosage: '30 g',
    unit_price: 138.00,
    unit: 'Units',
    description: 'Topical corticosteroid and keratolytic ointment for inflammatory dermatoses.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Diprosalic_ointment_tube.jpeg/960px-Diprosalic_ointment_tube.jpeg'
  },
  {
    id: '306002',
    name: 'Herbal Burn & Wound Repair Balm',
    category: 'Skin Care',
    stock_qty: 46,
    reorder_threshold: 12,
    prescription_required: false,
    dosage: '30 g',
    unit_price: 185.00,
    unit: 'Units',
    description: 'Soothing topical moisture-barrier ointment for minor burns, abrasions, and dry skin.',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/c/c8/Mebo_tube.jpg'
  },
  {
    id: '307001',
    name: 'Metformin 500 mg SR',
    category: 'Diabetes',
    stock_qty: 180,
    reorder_threshold: 35,
    prescription_required: true,
    dosage: '30 Tablets',
    unit_price: 89.00,
    unit: 'Tablets',
    description: 'Sustained-release biguanide tablets for glycemic control in Type 2 diabetes.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Moscow%2C_free-issue_metformin%2C_Nov_2026_01.jpg/960px-Moscow%2C_free-issue_metformin%2C_Nov_2026_01.jpg'
  },
  {
    id: '307002',
    name: 'Insulin Glargine 100 IU/ml Pen',
    category: 'Diabetes',
    stock_qty: 18,
    reorder_threshold: 10,
    prescription_required: true,
    dosage: '3 ml Pen',
    unit_price: 540.00,
    unit: 'Units',
    description: 'Long-acting basal insulin prefilled injection pen for once-daily diabetes management.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Blausen_0307_Diabetes_PrimingInsulinPen.png/960px-Blausen_0307_Diabetes_PrimingInsulinPen.png'
  },
  {
    id: '307003',
    name: 'Glimepiride 2 mg',
    category: 'Diabetes',
    stock_qty: 0,
    reorder_threshold: 20,
    prescription_required: true,
    dosage: '15 Tablets',
    unit_price: 104.00,
    unit: 'Tablets',
    description: 'Oral sulfonylurea medication to help manage blood glucose alongside diet.',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Valaciclovir_Blister_packs.jpg'
  },
  {
    id: '308001',
    name: 'Atorvastatin 10 mg',
    category: 'Cardiac',
    stock_qty: 130,
    reorder_threshold: 25,
    prescription_required: true,
    dosage: '30 Tablets',
    unit_price: 115.00,
    unit: 'Tablets',
    description: 'Lipid-lowering statin tablets for cholesterol management and cardiovascular protection.',
    imageUrl: 'https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?auto=format&fit=crop&q=80&w=400&h=400'
  },
  {
    id: '308002',
    name: 'Amlodipine 5 mg',
    category: 'Cardiac',
    stock_qty: 9,
    reorder_threshold: 20,
    prescription_required: true,
    dosage: '30 Tablets',
    unit_price: 72.00,
    unit: 'Tablets',
    description: 'Calcium channel blocker prescribed for hypertension and angina management.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/Pill_Bottle_Spilled.jpg/960px-Pill_Bottle_Spilled.jpg'
  },
  {
    id: '309001',
    name: 'Valerian Root Sleep Support',
    category: 'Supplements',
    stock_qty: 52,
    reorder_threshold: 15,
    prescription_required: false,
    dosage: '60 Capsules',
    unit_price: 240.00,
    unit: 'Capsules',
    description: 'Botanical dietary supplement capsules formulated to support calm rest and relaxation.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/A_bottle_of_Valerian_capsules.jpg/960px-A_bottle_of_Valerian_capsules.jpg'
  },
  {
    id: '309002',
    name: 'Calcium + Magnesium + Zinc',
    category: 'Supplements',
    stock_qty: 75,
    reorder_threshold: 15,
    prescription_required: false,
    dosage: '60 Tablets',
    unit_price: 195.00,
    unit: 'Tablets',
    description: 'Essential mineral supplement supporting bone density, muscle recovery, and immunity.',
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400&h=400'
  },
  {
    id: '310001',
    name: 'Refresh Tears Lubricant Eye Drops',
    category: 'Eye Care',
    stock_qty: 68,
    reorder_threshold: 15,
    prescription_required: false,
    dosage: '15 ml',
    unit_price: 148.00,
    unit: 'Bottle',
    description: 'Carboxymethylcellulose moisturizing eye drops for dry, irritated, or screen-fatigued eyes.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Walgreens_Lubricant_Eye_Drops.jpg/960px-Walgreens_Lubricant_Eye_Drops.jpg'
  },
  {
    id: '310002',
    name: 'Olopatadine 0.1% Ophthalmic Solution',
    category: 'Eye Care',
    stock_qty: 24,
    reorder_threshold: 10,
    prescription_required: true,
    dosage: '5 ml',
    unit_price: 165.00,
    unit: 'Bottle',
    description: 'Antihistamine eye drops for allergic conjunctivitis itching and redness.',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/CVS_Health_Olopatadine_HCI_Eye_Drops.jpg/960px-CVS_Health_Olopatadine_HCI_Eye_Drops.jpg'
  },
  {
    id: '311001',
    name: 'Tamsulosin 0.4 mg Modified-Release',
    category: 'Urology',
    stock_qty: 44,
    reorder_threshold: 12,
    prescription_required: true,
    dosage: '30 Capsules',
    unit_price: 230.00,
    unit: 'Capsules',
    description: 'Alpha-blocker capsules prescribed to improve urinary flow symptoms.',
    imageUrl: 'https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&q=80&w=400&h=400'
  }
];

/**
 * CLINICAL DATA SYNC LOGIC
 * Ensures that changes made in the code (like imageUrl) are reflected 
 * in the dashboard without losing dynamic state (like stock_qty).
 */
if (!globalStore.medicines) {
  globalStore.medicines = [...INITIAL_MEDICINES];
} else {
  const liveMedicines = globalStore.medicines;
  // Sync static properties from the code to the live store
  INITIAL_MEDICINES.forEach(sourceMed => {
    const liveMed = liveMedicines.find((m) => m.id === sourceMed.id);
    if (liveMed) {
      liveMed.imageUrl = sourceMed.imageUrl;
      liveMed.name = sourceMed.name;
      liveMed.category = sourceMed.category;
      liveMed.description = sourceMed.description;
      liveMed.unit_price = sourceMed.unit_price;
      liveMed.dosage = sourceMed.dosage;
      liveMed.unit = sourceMed.unit;
      liveMed.prescription_required = sourceMed.prescription_required;
      liveMed.reorder_threshold = sourceMed.reorder_threshold;
      // Note: We do NOT overwrite stock_qty to preserve user mutations
    } else {
      liveMedicines.push(sourceMed);
    }
  });
}

if (!globalStore.orders) {
  globalStore.orders = [
    { id: 'ORD-001', patient_id: 'patient123', medicine_id: '1329121', qty: 2, date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), status: 'delivered', trace_id: 't-1', total_price: 50.00 },
  ];
}

if (!globalStore.patients) {
  globalStore.patients = [
    { 
      id: 'patient123', 
      name: 'John Doe', 
      age: 45, 
      member_id: 'CC-9988-AA', 
      email: 'john.doe@example.com',
      history: ['Hypertension', 'Seasonal Allergies'] 
    }
  ];
}

export const db = {
  getMedicines: (): Medicine[] => globalStore.medicines || [],
  getMedicine: (id: string): Medicine | null => {
    if (!id) return null;
    return (globalStore.medicines || []).find((m) => m && String(m.id) === String(id)) || null;
  },
  searchMedicines: (query: string): Medicine[] => {
    const rawQuery = String(query || '').trim().toLowerCase();
    const medicines = globalStore.medicines || [];
    if (!rawQuery || rawQuery === 'all') {
      return medicines;
    }

    const tokens = rawQuery.split(/\s+/).filter((t) => t.length > 1);
    const directMatches = medicines.filter((m) =>
      m && m.name && (
        String(m.name).toLowerCase().includes(rawQuery) ||
        String(m.category || '').toLowerCase().includes(rawQuery) ||
        String(m.description || '').toLowerCase().includes(rawQuery) ||
        String(m.dosage || '').toLowerCase().includes(rawQuery)
      )
    );

    if (directMatches.length > 0 || tokens.length <= 1) {
      return directMatches;
    }

    return medicines.filter((m) => {
      if (!m || !m.name) return false;
      const haystack = `${m.name} ${m.category || ''} ${m.description || ''} ${m.dosage || ''}`.toLowerCase();
      return tokens.some((token) => haystack.includes(token));
    });
  },
  getOrders: (): Order[] => globalStore.orders || [],
  getPatient: (id: string): Patient | null => {
    if (!id) return null;
    return (globalStore.patients || []).find((p) => p && p.id === id) || null;
  },
  getPatientHistory: (patientId: string): Order[] => {
    if (!patientId) return [];
    return (globalStore.orders || []).filter((o) => o && o.patient_id === patientId);
  },
  updateStock: (medicineId: string, qtyToReduce: number): number | null => {
    const med = (globalStore.medicines || []).find((m) => m && String(m.id) === String(medicineId));
    if (med) {
      med.stock_qty = Math.max(0, med.stock_qty - qtyToReduce);
      return med.stock_qty;
    }
    return null;
  },
  addOrder: (order: Order): Order => {
    if (!globalStore.orders) globalStore.orders = [];
    globalStore.orders.push(order);
    return order;
  },
  calculateRefills: (patientId: string): RefillAlert[] => {
    if (!patientId) return [];
    const patient = db.getPatient(patientId);
    const history = db.getPatientHistory(patientId);
    if (history.length === 0) return [];

    return history.map((order): RefillAlert | null => {
      if (!order) return null;
      const med = db.getMedicine(order.medicine_id);
      if (!med) return null;
      
      const dailyDosage = 1; 
      const daysCovered = order.qty / dailyDosage;
      
      const purchaseDate = new Date(order.date);
      const exhaustionDate = new Date(purchaseDate.getTime() + (daysCovered * 24 * 60 * 60 * 1000));
      
      const today = new Date();
      const diffTime = exhaustionDate.getTime() - today.getTime();
      const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      return {
        patient_id: patientId,
        patient_name: patient?.name || 'Patient',
        medicine_name: med.name || 'Unknown Medicine',
        days_left: daysLeft,
        exhaustion_date: exhaustionDate.toISOString(),
        alert: daysLeft <= 2
      };
    }).filter((item): item is RefillAlert => item !== null);
  }
};