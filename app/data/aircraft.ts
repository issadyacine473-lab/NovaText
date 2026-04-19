export interface AircraftSpec {
  id: string
  name: string
  tagline: string
  speed: string
  range: string
  ceiling: string
  engines: string
  passengers: string
  color: string
  accentColor: string
  bodyColor: number
}

export const AIRCRAFT: AircraftSpec[] = [
  {
    id: 'falcon-9x',
    name: 'FALCON 9X',
    tagline: 'Ultra long-range triréacteur',
    speed: '1 060',
    range: '11 800',
    ceiling: '15 545',
    engines: '3× Safran Silvercrest 5E',
    passengers: '16 – 19',
    color: '#F0F2F4',
    accentColor: '#0057FF',
    bodyColor: 0xF0F2F4,
  },
  {
    id: 'phantom-x7',
    name: 'PHANTOM X7',
    tagline: 'Biréacteur haute performance',
    speed: '1 240',
    range: '7 400',
    ceiling: '16 764',
    engines: '2× Rolls-Royce Pearl 15',
    passengers: '12 – 14',
    color: '#1A1E26',
    accentColor: '#0057FF',
    bodyColor: 0x1A1E26,
  },
  {
    id: 'aurora-s1',
    name: 'AURORA S1',
    tagline: 'Concept supersonique civil',
    speed: '2 335',
    range: '8 300',
    ceiling: '18 288',
    engines: '2× Aerion AS2 Adaptive',
    passengers: '8 – 10',
    color: '#F8F9FA',
    accentColor: '#FF4400',
    bodyColor: 0xF8F9FA,
  },
]
