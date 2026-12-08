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
    imageUrl: 'https://images.unsplash.com/photo-1550572017-ed20015ade08?auto=format&fit=crop&q=80&w=400&h=400' 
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
    imageUrl: 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?auto=format&fit=crop&q=80&w=400&h=400' 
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
    imageUrl: 'https://images.unsplash.com/photo-1550572017-ed20015ade08?auto=format&fit=crop&q=80&w=400&h=400' 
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
    imageUrl: 'https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?auto=format&fit=crop&q=80&w=400&h=400' 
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
    imageUrl: 'https://images.unsplash.com/photo-1616671285410-0937a0980b6a?auto=format&fit=crop&q=80&w=400&h=400' 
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
    imageUrl: 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?auto=format&fit=crop&q=80&w=400&h=400' 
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
    imageUrl: 'https://images.unsplash.com/photo-1471864190281-ad5f9f81ce4c?auto=format&fit=crop&q=80&w=400&h=400' 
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
    imageUrl: 'https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?auto=format&fit=crop&q=80&w=400&h=400' 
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
    imageUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=400&h=400' 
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
    imageUrl: 'https://images.unsplash.com/photo-1471864190281-ad5f9f81ce4c?auto=format&fit=crop&q=80&w=400&h=400' 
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