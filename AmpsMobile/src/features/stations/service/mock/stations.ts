import type { Station } from "../types";

// The stations the backend seeds in Development (DemoStationSeeder), with the ids a fresh database gives them.
export const MOCK_STATIONS: readonly Station[] = [
  { id: 1, code: "STO-001", name: "T-Centralen", city: "Stockholm", isActive: true },
  { id: 2, code: "STO-002", name: "Medborgarplatsen", city: "Stockholm", isActive: true },
  { id: 3, code: "STO-003", name: "Stureplan", city: "Stockholm", isActive: true },
  { id: 4, code: "STO-004", name: "Kista Galleria", city: "Stockholm", isActive: true },
  { id: 5, code: "STO-005", name: "Liljeholmen", city: "Stockholm", isActive: true },
  { id: 6, code: "STO-006", name: "Hammarby Sjöstad", city: "Stockholm", isActive: false },
  { id: 7, code: "GOT-001", name: "Nordstan", city: "Gothenburg", isActive: true },
  { id: 8, code: "MMX-001", name: "Hyllie", city: "Malmo", isActive: true },
  { id: 9, code: "OSL-001", name: "Oslo S", city: "Oslo", isActive: true },
  { id: 10, code: "CPH-001", name: "Ørestad", city: "Copenhagen", isActive: true },
];
