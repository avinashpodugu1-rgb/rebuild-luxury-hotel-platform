export interface Room {
  id: string;
  name: string;
  type: 'Presidential Suite' | 'Penthouse' | 'Deluxe Suite' | 'Villa Suite';
  pricePerNight: number;
  capacity: number;
  sizeSqm: number;
  rating: number;
  reviewCount: number;
  amenities: string[];
  description: string;
  imageUrl: string;
  galleryImages?: string[];
  status: 'Available' | 'Occupied' | 'Maintenance' | 'Reserved';
  floor: number;
  highlight?: string;
}

export interface Review {
  id: string;
  guestName: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  roomType: string;
  vipStatus?: boolean;
}

export const ROOMS_DATA: Room[] = [
  {
    id: 'room-101',
    name: 'The Royal Grand Suite',
    type: 'Presidential Suite',
    pricePerNight: 105000,
    capacity: 4,
    sizeSqm: 145,
    rating: 4.98,
    reviewCount: 128,
    amenities: ['Private Butler 24/7', 'Panoramic Skyline View', 'Bespoke Jacuzzi', 'King Bed', 'High-speed Wi-Fi', 'Espresso Bar', 'Marble Steam Shower', 'Private Elevator Access'],
    description: "Our flagship Presidential Suite at Sri Nirvana Plaza offering unmatched luxury, 180-degree panoramic views, bespoke furnishings, and dedicated 24/7 VIP concierge service.",
    imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    status: 'Available',
    floor: 12,
    highlight: 'Most Exclusive'
  },
  {
    id: 'room-102',
    name: 'Imperial Penthouse Loft',
    type: 'Penthouse',
    pricePerNight: 82000,
    capacity: 3,
    sizeSqm: 110,
    rating: 4.95,
    reviewCount: 94,
    amenities: ['Private Sky Terrace', 'Heated Plunge Pool', 'King Bed', 'Smart Climate Control', 'Bose Surround Sound', 'Walk-in Designer Closet'],
    description: "Perched on the top floor of Sri Nirvana Plaza, this penthouse loft combines contemporary sophistication with private outdoor sky lounging and plunge pool serenity.",
    imageUrl: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
    status: 'Available',
    floor: 14,
    highlight: 'Panoramic Views'
  },
  {
    id: 'room-103',
    name: 'Elysian Deluxe Sanctuary',
    type: 'Deluxe Suite',
    pricePerNight: 55000,
    capacity: 2,
    sizeSqm: 75,
    rating: 4.91,
    reviewCount: 210,
    amenities: ['Sunset Balcony', 'Rainfall Shower', 'King Bed', 'Artisanal Mini Bar', 'Executive Work Desk', 'Silk Bathrobes'],
    description: "An intimate sanctuary designed for deep relaxation, featuring soothing luxury hues, premium Egyptian cotton bedding, and private sunset veranda.",
    imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
    status: 'Available',
    floor: 8,
    highlight: 'Romantic Getaway'
  },
  {
    id: 'room-104',
    name: 'Verdant Garden Pavilion Villa',
    type: 'Villa Suite',
    pricePerNight: 44000,
    capacity: 2,
    sizeSqm: 68,
    rating: 4.88,
    reviewCount: 165,
    amenities: ['Botanical Garden Courtyard', 'Outdoor Heated Shower', 'Queen Plush Bed', 'Organic Tea Infusers', 'Private Meditation Pavilion'],
    description: "Surrounded by private botanical gardens at Sri Nirvana Plaza, this peaceful retreat connects guests with nature while maintaining uncompromising five-star comfort.",
    imageUrl: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80',
    status: 'Available',
    floor: 1,
    highlight: 'Private Courtyard'
  },
  {
    id: 'room-105',
    name: 'Nirvana Crown Presidential Residence',
    type: 'Presidential Suite',
    pricePerNight: 120000,
    capacity: 6,
    sizeSqm: 180,
    rating: 4.99,
    reviewCount: 88,
    amenities: ['Private Butler 24/7', 'Private Dining Room', 'Helipad Access', 'Two King Beds', 'Sauna Room', 'Bespoke Jacuzzi', 'Private Security Room'],
    description: "The absolute crown jewel of Sri Nirvana Plaza. Features ultra-spacious double master bedrooms, exclusive helipad connectivity, and private butler dining.",
    imageUrl: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
    status: 'Available',
    floor: 15,
    highlight: 'Ultra VIP'
  },
  {
    id: 'room-106',
    name: 'Celestial Sky Penthouse',
    type: 'Penthouse',
    pricePerNight: 89000,
    capacity: 4,
    sizeSqm: 125,
    rating: 4.96,
    reviewCount: 112,
    amenities: ['Infinity Balcony Pool', 'Wine Cellar', 'King Bed', 'Smart Automation', 'Bang & Olufsen Audio', 'Marble Soaking Tub'],
    description: "Boasting breathtaking skyline vistas and an exclusive infinity balcony pool, this sky penthouse redefines executive five-star indulgence.",
    imageUrl: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
    status: 'Available',
    floor: 14,
    highlight: 'Infinity Pool'
  },
  {
    id: 'room-107',
    name: 'Azure Deluxe Executive Suite',
    type: 'Deluxe Suite',
    pricePerNight: 58000,
    capacity: 3,
    sizeSqm: 82,
    rating: 4.92,
    reviewCount: 178,
    amenities: ['City Horizon Balcony', 'Deep Soaking Tub', 'King Bed', 'Espresso Lounge', 'Ergonomic Workspace'],
    description: "Tailored for business delegates and leisure seekers alike, equipped with high-speed fiber optics, artisanal teas, and serene acoustic isolation.",
    imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80',
    status: 'Available',
    floor: 10,
    highlight: 'Business Favorite'
  },
  {
    id: 'room-108',
    name: 'Zenith Deluxe Corner Retreat',
    type: 'Deluxe Suite',
    pricePerNight: 52000,
    capacity: 2,
    sizeSqm: 70,
    rating: 4.90,
    reviewCount: 145,
    amenities: ['Corner Glass Windows', 'Rain Shower', 'Queen Plush Bed', 'Organic Mini Bar', 'Smart TV'],
    description: "Flooded with natural sunlight through floor-to-ceiling corner glass windows, offering a quiet restorative escape overlooking the plaza courtyard.",
    imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80',
    status: 'Available',
    floor: 7
  },
  {
    id: 'room-109',
    name: 'Lotus Water Villa Pavilion',
    type: 'Villa Suite',
    pricePerNight: 48000,
    capacity: 3,
    sizeSqm: 78,
    rating: 4.89,
    reviewCount: 96,
    amenities: ['Private Koi Pond Deck', 'Outdoor Jacuzzi', 'King Bed', 'Herbal Aromatherapy', 'Direct Spa Access'],
    description: "Tranquil villa suite surrounded by shimmering water lilies and private outdoor soaking jacuzzi, located mere steps from the wellness sanctuary.",
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
    status: 'Available',
    floor: 3,
    highlight: 'Water Sanctuary'
  },
  {
    id: 'room-110',
    name: 'Sovereign Royal Presidential Suite',
    type: 'Presidential Suite',
    pricePerNight: 110000,
    capacity: 4,
    sizeSqm: 160,
    rating: 4.97,
    reviewCount: 104,
    amenities: ['Private Butler 24/7', 'Grand Grand Piano', 'Bespoke Bar', 'King Bed', 'Private Gym Equipment', 'Gold Accented Bathroom'],
    description: "Exquisite presidential luxury featuring a baby grand piano, private fitness equipment, and customized evening butler champagne service.",
    imageUrl: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=1200&q=80',
    status: 'Available',
    floor: 11,
    highlight: 'Grand Piano'
  },
  {
    id: 'room-111',
    name: 'Serenade Penthouse Duplex',
    type: 'Penthouse',
    pricePerNight: 85000,
    capacity: 4,
    sizeSqm: 118,
    rating: 4.94,
    reviewCount: 130,
    amenities: ['Duplex Staircase', 'Sky Deck', 'King Bed', 'Walk-in Wine Bar', 'Surround Sound', 'Rain Shower'],
    description: "A two-level duplex penthouse providing distinct separation between vibrant evening entertaining on the sky deck and peaceful upstairs slumber.",
    imageUrl: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80',
    status: 'Available',
    floor: 12
  },
  {
    id: 'room-112',
    name: 'Oasis Garden Pool Villa',
    type: 'Villa Suite',
    pricePerNight: 46000,
    capacity: 2,
    sizeSqm: 72,
    rating: 4.91,
    reviewCount: 152,
    amenities: ['Private Plunge Pool', 'Sun Loungers', 'King Bed', 'Open Air Shower', 'Butler Call Button'],
    description: "Lush private garden retreat featuring a secluded plunge pool and sun deck, crafted for travelers valuing absolute privacy and restorative quiet.",
    imageUrl: 'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1200&q=80',
    status: 'Available',
    floor: 1,
    highlight: 'Private Pool'
  },
  {
    id: 'room-113',
    name: 'Himalayan Serenity Deluxe',
    type: 'Deluxe Suite',
    pricePerNight: 49000,
    capacity: 2,
    sizeSqm: 68,
    rating: 4.9,
    reviewCount: 119,
    amenities: ['Mountain View Balcony', 'Heated Floors', 'King Bed', 'Tea Lounge', 'Rain Shower'],
    description: 'A calm deluxe suite inspired by Himalayan textures, soft lighting, and a private balcony made for sunrise tea rituals.',
    imageUrl: 'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80'
    ],
    status: 'Available',
    floor: 5,
    highlight: 'Mountain View'
  },
  {
    id: 'room-114',
    name: 'Pearl Executive Deluxe',
    type: 'Deluxe Suite',
    pricePerNight: 51000,
    capacity: 3,
    sizeSqm: 74,
    rating: 4.87,
    reviewCount: 138,
    amenities: ['Executive Desk', 'King Bed', 'Smart Lighting', 'Marble Bathroom', 'Mini Bar'],
    description: 'A refined executive suite for corporate travelers, featuring marble details, quiet work zones, and fast service access.',
    imageUrl: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1560448204-603b3fc33ddc?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1560449752-01056f4b4fd6?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=900&q=80'
    ],
    status: 'Available',
    floor: 6,
    highlight: 'Executive Choice'
  },
  {
    id: 'room-115',
    name: 'Maharaja Heritage Villa',
    type: 'Villa Suite',
    pricePerNight: 62000,
    capacity: 4,
    sizeSqm: 92,
    rating: 4.93,
    reviewCount: 101,
    amenities: ['Courtyard Veranda', 'Four Poster Bed', 'Private Dining', 'Outdoor Shower', 'Butler Call'],
    description: 'A heritage-inspired villa with hand-crafted decor, courtyard dining, and quiet royal-style hospitality service.',
    imageUrl: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600210491892-03d54c0aaf87?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=900&q=80'
    ],
    status: 'Available',
    floor: 2,
    highlight: 'Heritage Villa'
  },
  {
    id: 'room-116',
    name: 'Skyline Business Penthouse',
    type: 'Penthouse',
    pricePerNight: 93000,
    capacity: 4,
    sizeSqm: 132,
    rating: 4.96,
    reviewCount: 84,
    amenities: ['Boardroom Table', 'Sky Terrace', 'Private Bar', 'King Bed', 'Concierge Lift'],
    description: 'A business-ready penthouse with a private boardroom setting, skyline terrace, and dedicated executive concierge elevator.',
    imageUrl: 'https://images.unsplash.com/photo-1600607688960-e095ff83135c?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1600607688960-e095ff83135c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600607687644-c7171b42498b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753151-384129cf4e3e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=900&q=80'
    ],
    status: 'Available',
    floor: 13,
    highlight: 'Business Penthouse'
  },
  {
    id: 'room-117',
    name: 'Moonlight Couple Deluxe',
    type: 'Deluxe Suite',
    pricePerNight: 47000,
    capacity: 2,
    sizeSqm: 66,
    rating: 4.89,
    reviewCount: 167,
    amenities: ['Couple Jacuzzi', 'Mood Lighting', 'King Bed', 'Private Balcony', 'Breakfast Nook'],
    description: 'A romantic deluxe suite with soft moonlight-inspired interiors, a couple jacuzzi, and intimate breakfast balcony seating.',
    imageUrl: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1590490359683-658d3d23f972?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80'
    ],
    status: 'Available',
    floor: 4,
    highlight: 'Couple Favorite'
  },
  {
    id: 'room-118',
    name: 'Emerald Courtyard Villa',
    type: 'Villa Suite',
    pricePerNight: 53000,
    capacity: 3,
    sizeSqm: 86,
    rating: 4.9,
    reviewCount: 122,
    amenities: ['Private Courtyard', 'Outdoor Dining', 'King Bed', 'Green Wall', 'Spa Access'],
    description: 'A courtyard villa surrounded by emerald landscaping, private outdoor meals, and direct pathway access to the spa wing.',
    imageUrl: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1613977257592-4a9a32f66f55?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=900&q=80'
    ],
    status: 'Available',
    floor: 2,
    highlight: 'Spa Access'
  },
  {
    id: 'room-119',
    name: 'Sapphire Family Deluxe',
    type: 'Deluxe Suite',
    pricePerNight: 57000,
    capacity: 4,
    sizeSqm: 88,
    rating: 4.88,
    reviewCount: 154,
    amenities: ['Two Queen Beds', 'Family Lounge', 'Kids Amenities', 'Rain Shower', 'Mini Pantry'],
    description: 'A family-friendly deluxe suite with a separate lounge, mini pantry, and convenient twin sleeping configuration.',
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753327-8f92d8c11e5b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600210491369-e753d80a41f3?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600121848594-d8644e57abab?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=900&q=80'
    ],
    status: 'Available',
    floor: 6,
    highlight: 'Family Suite'
  },
  {
    id: 'room-120',
    name: 'Nirvana Signature Penthouse',
    type: 'Penthouse',
    pricePerNight: 98000,
    capacity: 5,
    sizeSqm: 140,
    rating: 4.98,
    reviewCount: 73,
    amenities: ['Sky Lounge', 'Private Chef Counter', 'Two Bedrooms', 'Jacuzzi Deck', 'Smart Home Controls'],
    description: 'A signature penthouse with two bedrooms, chef counter, sky lounge, and panoramic glass walls ideal for premium group stays.',
    imageUrl: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753151-384129cf4e3e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600607688960-e095ff83135c?auto=format&fit=crop&w=900&q=80'
    ],
    status: 'Available',
    floor: 15,
    highlight: 'Signature Stay'
  }
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    guestName: 'Lady Victoria Kensington',
    rating: 5,
    title: 'Unrivaled Splendor & Butler Care at Sri Nirvana Plaza',
    comment: 'The Royal Grand Suite exceeded every expectation. The butler service anticipated our every need, and the evening turn-down service was pure perfection.',
    date: '2026-03-24',
    roomType: 'Presidential Suite',
    vipStatus: true
  },
  {
    id: 'rev-2',
    guestName: 'Count Alexander Von Stern',
    rating: 5,
    title: 'The Ultimate Penthouse Experience',
    comment: 'The Imperial Penthouse plunge pool at sunset overlooking the plaza is unforgettable. Seamless check-in and automated GST invoices sent directly to my executive assistant.',
    date: '2026-03-18',
    roomType: 'Penthouse',
    vipStatus: true
  },
  {
    id: 'rev-3',
    guestName: 'Elena Rostova',
    rating: 5,
    title: 'Peaceful Sanctuary & Heavenly Bed',
    comment: 'The Elysian Deluxe suite felt like a private haven. The rainfall shower and luxury organic bath amenities made this stay restorative.',
    date: '2026-03-10',
    roomType: 'Deluxe Suite',
    vipStatus: false
  }
];
