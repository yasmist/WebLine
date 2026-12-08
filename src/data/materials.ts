export interface Material { name: string; density: number; restitution: number } // restitution: indicative bounce coefficient on a hard floor // kg/m³ (typical values)
export const materials: Material[] = [
  { name: 'Lead', density: 11340, restitution: 0.2 }, { name: 'Steel', density: 7850, restitution: 0.6 }, { name: 'Aluminium', density: 2700, restitution: 0.5 },
  { name: 'Glass', density: 2500, restitution: 0.7 }, { name: 'PVC plastic', density: 1400, restitution: 0.5 }, { name: 'Oak wood', density: 700, restitution: 0.5 },
  { name: 'Polystyrene foam', density: 30, restitution: 0.3 },
]
