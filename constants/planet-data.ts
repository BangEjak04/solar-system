import { EarthModel } from "@/components/solar-system/models/earth";
import { JupiterModel } from "@/components/solar-system/models/jupiter";
import { MarsModel } from "@/components/solar-system/models/mars";
import { MercuryModel } from "@/components/solar-system/models/mercury";
import { NeptuneModel } from "@/components/solar-system/models/neptune";
import { SaturnModel } from "@/components/solar-system/models/saturn";
import { UranusModel } from "@/components/solar-system/models/uranus";
import { VenusModel } from "@/components/solar-system/models/venus";

export const SUN_RADIUS = 5;

export const SUN_DATA = {
  name: "Sun",
  radius: SUN_RADIUS,
  orbitRadius: 0,
  orbitSpeed: 0,
  rotationSpeed: (2 * Math.PI) / 25.0, // Rotates once in ~25 Earth days
  axialTilt: 0.1265,
  texturePath: "/textures/2k_sun.jpg",
  description: "Bintang pusat tata surya yang menyuplai energi bagi kehidupan di Bumi, menyusun 99.8% massa tata surya.",
  diameterKm: 1392700,
  distanceMKm: 0,
  orbitalPeriodDays: 0,
  initialAngle: 0,
} as const satisfies PlanetConfig;


export interface PlanetConfig {
  name: string;
  radius: number;
  orbitRadius: number;
  orbitSpeed: number;
  rotationSpeed: number;
  axialTilt: number;
  texturePath: string;
  hasRing?: boolean;
  description: string;
  diameterKm: number;
  distanceMKm: number;
  orbitalPeriodDays: number;
  initialAngle: number;
}

export const PLANET_DATA = {
  Mercury: {
    name: "Mercury",
    radius: 0.18,
    orbitRadius: 12,
    orbitSpeed: 0.08,
    rotationSpeed: (2 * Math.PI) / 58.6, // 1 rotation in 58.6 Earth days
    axialTilt: 0.034,
    texturePath: "/textures/2k_mercury.jpg",
    description: "Planet terkecil dan terdekat dengan matahari",
    diameterKm: 4879,
    distanceMKm: 57.9,
    orbitalPeriodDays: 88,
    initialAngle: 0.5,
  },
  Venus: {
    name: "Venus",
    radius: 0.44,
    orbitRadius: 20,
    orbitSpeed: 0.031,
    rotationSpeed: -(2 * Math.PI) / 243, // Retrograde rotation
    axialTilt: 3.096,
    texturePath: "/textures/2k_venus_surface.jpg",
    description: "Planet terpanas dengan atmosfer tebal beracun",
    diameterKm: 12104,
    distanceMKm: 108.2,
    orbitalPeriodDays: 225,
    initialAngle: 1.2,
  },
  Earth: {
    name: "Earth",
    radius: 0.46,
    orbitRadius: 29,
    orbitSpeed: 0.019,
    rotationSpeed: 2 * Math.PI, // 1 rotation in 1 Earth day
    axialTilt: 0.408,
    texturePath: "/textures/2k_earth_daymap.jpg",
    description: "Satu-satunya planet yang diketahui memiliki kehidupan",
    diameterKm: 12742,
    distanceMKm: 149.6,
    orbitalPeriodDays: 365,
    initialAngle: 2.1,
  },
  Mars: {
    name: "Mars",
    radius: 0.25,
    orbitRadius: 40,
    orbitSpeed: 0.01,
    rotationSpeed: (2 * Math.PI) / 1.03, // 1 rotation in 1.03 Earth days
    axialTilt: 0.439,
    texturePath: "/textures/2k_mars.jpg",
    description: "Planet merah dengan gunung berapi terbesar di tata surya",
    diameterKm: 6779,
    distanceMKm: 227.9,
    orbitalPeriodDays: 687,
    initialAngle: 3.4,
  },
  Jupiter: {
    name: "Jupiter",
    radius: 1.8,
    orbitRadius: 65,
    orbitSpeed: 0.0027,
    rotationSpeed: (2 * Math.PI) / 0.41, // Fast rotation (~9.9 hours)
    axialTilt: 0.054,
    texturePath: "/textures/2k_jupiter.jpg",
    description: "Planet terbesar dengan badai Great Red Spot yang ikonik",
    diameterKm: 139820,
    distanceMKm: 778.5,
    orbitalPeriodDays: 4333,
    initialAngle: 0.8,
  },
  Saturn: {
    name: "Saturn",
    radius: 1.5,
    orbitRadius: 90,
    orbitSpeed: 0.0011,
    rotationSpeed: (2 * Math.PI) / 0.45, // Rotates once in ~10.7 hours
    axialTilt: 0.467,
    texturePath: "/textures/2k_saturn.jpg",
    hasRing: true,
    description: "Planet dengan cincin es yang spektakuler",
    diameterKm: 116460,
    distanceMKm: 1432,
    orbitalPeriodDays: 10759,
    initialAngle: 1.9,
  },
  Uranus: {
    name: "Uranus",
    radius: 0.75,
    orbitRadius: 115,
    orbitSpeed: 0.00039,
    rotationSpeed: -(2 * Math.PI) / 0.72, // Retrograde rotation
    axialTilt: 1.706,
    texturePath: "/textures/2k_uranus.jpg",
    description: "Planet es dengan kemiringan sumbu paling ekstrem",
    diameterKm: 50724,
    distanceMKm: 2867,
    orbitalPeriodDays: 30687,
    initialAngle: 4.2,
  },
  Neptune: {
    name: "Neptune",
    radius: 0.72,
    orbitRadius: 138,
    orbitSpeed: 0.0002,
    rotationSpeed: (2 * Math.PI) / 0.67, // Rotates once in ~16.1 hours
    axialTilt: 0.494,
    texturePath: "/textures/2k_neptune.jpg",
    description: "Planet terjauh dengan angin tercepat di tata surya",
    diameterKm: 49244,
    distanceMKm: 4495,
    orbitalPeriodDays: 60190,
    initialAngle: 5.1,
  },
} as const satisfies Record<string, PlanetConfig>;

export const PLANETS = [
  {
    data: PLANET_DATA.Mercury,
    Model: MercuryModel,
  },
  {
    data: PLANET_DATA.Venus,
    Model: VenusModel,
  },
  {
    data: PLANET_DATA.Earth,
    Model: EarthModel,
  },
  {
    data: PLANET_DATA.Mars,
    Model: MarsModel,
  },
  {
    data: PLANET_DATA.Jupiter,
    Model: JupiterModel,
  },
  {
    data: PLANET_DATA.Saturn,
    Model: SaturnModel,
  },
  {
    data: PLANET_DATA.Uranus,
    Model: UranusModel,
  },
  {
    data: PLANET_DATA.Neptune,
    Model: NeptuneModel,
  },
] as const;
