export interface Material { name: string; density: number } // kg/m³ (typical values)
export const materials: Material[] = [
  { name: 'Lead', density: 11340 }, { name: 'Steel', density: 7850 }, { name: 'Aluminium', density: 2700 },
  { name: 'Glass', density: 2500 }, { name: 'PVC plastic', density: 1400 }, { name: 'Oak wood', density: 700 },
  { name: 'Polystyrene foam', density: 30 },
]
