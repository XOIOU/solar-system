export interface PlanetData {
  id: string
  name: string
  color: string
  texture: string
  radius: number
  orbitRadius: number
  speed: number
  rotationSpeed: number
  axialTilt: number
  description: string
  hasRings?: boolean
}

export const SUN_TEXTURE = "/textures/2k_sun.jpg"
export const SATURN_RING_TEXTURE = "/textures/2k_saturn_ring_alpha.png"

export const planets: PlanetData[] = [
  {
    id: "mercury", name: "Меркурий", color: "#a3a3a3",
    texture: "/textures/2k_mercury.jpg",
    radius: 0.15, orbitRadius: 5, speed: 2.0,
    rotationSpeed: 0.05, axialTilt: 0.03,
    description: "Ближайшая к Солнцу планета. Год длится 88 земных суток.",
  },
  {
    id: "venus", name: "Венера", color: "#e8c07d",
    texture: "/textures/2k_venus_atmosphere.jpg",
    radius: 0.22, orbitRadius: 7, speed: 1.5,
    rotationSpeed: -0.02, axialTilt: 3.09,
    description: "Вращается в обратную сторону. Самая горячая планета.",
  },
  {
    id: "earth", name: "Земля", color: "#2e6fdb",
    texture: "/textures/2k_earth_daymap.jpg",
    radius: 0.24, orbitRadius: 9.5, speed: 1.2,
    rotationSpeed: 0.3, axialTilt: 0.41,
    description: "Единственная известная планета с жизнью.",
  },
  {
    id: "mars", name: "Марс", color: "#c1440e",
    texture: "/textures/2k_mars.jpg",
    radius: 0.18, orbitRadius: 12, speed: 0.9,
    rotationSpeed: 0.28, axialTilt: 0.44,
    description: "Красная планета. Здесь находится Олимп — высочайшая гора.",
  },
  {
    id: "jupiter", name: "Юпитер", color: "#d4a373",
    texture: "/textures/2k_jupiter.jpg",
    radius: 0.65, orbitRadius: 16, speed: 0.5,
    rotationSpeed: 0.7, axialTilt: 0.05,
    description: "Крупнейшая планета. Большое красное пятно — вечный шторм.",
  },
  {
    id: "saturn", name: "Сатурн", color: "#e8d5a3",
    texture: "/textures/2k_saturn.jpg",
    radius: 0.55, orbitRadius: 20, speed: 0.35,
    rotationSpeed: 0.65, axialTilt: 0.47,
    description: "Известен своей системой колец из льда и пыли.",
    hasRings: true,
  },
  {
    id: "uranus", name: "Уран", color: "#a8d8e8",
    texture: "/textures/2k_uranus.jpg",
    radius: 0.35, orbitRadius: 24, speed: 0.25,
    rotationSpeed: -0.4, axialTilt: 1.71,
    description: "Ледяной гигант, вращается «на боку».",
  },
  {
    id: "neptune", name: "Нептун", color: "#3e5fd9",
    texture: "/textures/2k_neptune.jpg",
    radius: 0.34, orbitRadius: 28, speed: 0.2,
    rotationSpeed: 0.4, axialTilt: 0.49,
    description: "Самая дальняя планета. Ветры до 2000 км/ч.",
  },
]