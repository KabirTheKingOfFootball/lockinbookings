import {
  BadgeCheck,
  Bath,
  Car,
  Droplets,
  Dumbbell,
  Lightbulb,
  Shirt,
  Users,
} from "lucide-react";

export type Sport =
  | "Football"
  | "Cricket"
  | "Badminton"
  | "Basketball"
  | "Tennis"
  | "Padel"
  | "Box Cricket"
  | "Multi-sport";

export type SlotStatus = "available" | "booked" | "blocked";

export type Venue = {
  id: string;
  dbId?: string;
  name: string;
  city: string;
  area: string;
  address: string;
  mapUrl: string;
  sports: Sport[];
  description: string;
  images: string[];
  rating: number;
  reviewCount: number;
  verified: boolean;
  amenities: string[];
  rules: string[];
  cancellationPolicy: string;
  rainPolicy: string;
  emergencyContact: string;
  ownerId: string;
  status: "approved" | "pending";
  featured: boolean;
  lastUpdated: string;
  responseTime: string;
  distance: string;
  priceRange: string;
  vibe: string;
};

export type Court = {
  id: string;
  venueId: string;
  name: string;
  sport: Sport;
  surfaceType: string;
  indoorOutdoor: "Indoor" | "Outdoor";
  pricePerHour: number;
  active: boolean;
};

export type Slot = {
  id: string;
  courtId: string;
  venueId: string;
  date: string;
  label: string;
  startTime: string;
  endTime: string;
  price: number;
  status: SlotStatus;
  peak: boolean;
  bookingId?: string;
};

export type Booking = {
  id: string;
  userName: string;
  phone: string;
  venueId: string;
  courtId: string;
  slotId: string;
  sport: Sport;
  date: string;
  startTime: string;
  endTime: string;
  playersCount: number;
  amount: number;
  convenienceFee?: number;
  depositAmount: number;
  paymentStatus: "not-collected" | "payment-pending" | "paid" | "failed" | "refunded";
  bookingStatus: "requested" | "confirmed" | "completed" | "cancelled" | "reschedule-requested";
  createdAt: string;
};

export const sports: Sport[] = [
  "Football",
  "Cricket",
  "Badminton",
  "Basketball",
  "Tennis",
  "Padel",
  "Box Cricket",
  "Multi-sport",
];

export const amenityIcons = {
  floodlights: Lightbulb,
  parking: Car,
  washroom: Bath,
  "drinking water": Droplets,
  "changing room": Shirt,
  seating: Users,
  "equipment rental": Dumbbell,
  "coaching available": BadgeCheck,
};

export const venues: Venue[] = [
  {
    id: "lockin-arena-hsr",
    name: "Lock-in Arena HSR",
    city: "Bengaluru",
    area: "HSR Layout",
    address: "27th Main Road, Sector 2, HSR Layout",
    mapUrl: "#",
    sports: ["Football", "Box Cricket", "Multi-sport"],
    description:
      "Flagship verified arena with FIFA-style turf, floodlights, cafe seating, and fast confirmation for evening games.",
    images: ["from-lime-300 via-emerald-400 to-sky-500", "from-blue-500 via-cyan-400 to-lime-300"],
    rating: 4.9,
    reviewCount: 418,
    verified: true,
    amenities: ["floodlights", "parking", "washroom", "drinking water", "changing room", "seating"],
    rules: ["Non-marking studs only", "Report 10 minutes early", "No outside alcohol"],
    cancellationPolicy: "Free cancellation up to 12 hours before play. Deposit becomes venue credit after that.",
    rainPolicy: "Rain-safe reschedule within 7 days if venue marks the slot unplayable.",
    emergencyContact: "+91 98765 43001",
    ownerId: "owner-1",
    status: "approved",
    featured: true,
    lastUpdated: "27 May 2026",
    responseTime: "Usually replies in 8 min",
    distance: "1.8 km",
    priceRange: "₹900-₹1,400/hr",
    vibe: "Popular Tonight",
  },
  {
    id: "striker-turf-indiranagar",
    name: "Striker Turf Indiranagar",
    city: "Bengaluru",
    area: "Indiranagar",
    address: "12th Main, HAL 2nd Stage",
    mapUrl: "#",
    sports: ["Football"],
    description: "Fast 5-a-side turf with bright lights, clean washrooms, and prime after-office slots.",
    images: ["from-orange-300 via-rose-400 to-blue-500", "from-slate-900 via-blue-700 to-cyan-300"],
    rating: 4.7,
    reviewCount: 302,
    verified: true,
    amenities: ["floodlights", "washroom", "drinking water", "seating", "parking"],
    rules: ["Turf shoes preferred", "Full payment for peak slots", "Carry booking ID at entry"],
    cancellationPolicy: "50% refund before 8 hours. No refund for no-show.",
    rainPolicy: "Outdoor rain calls are taken by venue 45 minutes before slot.",
    emergencyContact: "+91 98765 43002",
    ownerId: "owner-2",
    status: "approved",
    featured: true,
    lastUpdated: "26 May 2026",
    responseTime: "Usually replies in 12 min",
    distance: "4.2 km",
    priceRange: "₹1,100-₹1,600/hr",
    vibe: "Top Rated",
  },
  {
    id: "box-cricket-zone-whitefield",
    name: "Box Cricket Zone Whitefield",
    city: "Bengaluru",
    area: "Whitefield",
    address: "ITPL Main Road, near Graphite India",
    mapUrl: "#",
    sports: ["Box Cricket", "Cricket"],
    description: "Netted box cricket arena with scoreboard, umpire add-on, and team booking support.",
    images: ["from-yellow-300 via-orange-400 to-red-500", "from-emerald-500 via-lime-300 to-yellow-200"],
    rating: 4.6,
    reviewCount: 221,
    verified: true,
    amenities: ["floodlights", "parking", "washroom", "drinking water", "equipment rental"],
    rules: ["Soft tennis ball only", "Max 14 players", "Damage charges apply for net abuse"],
    cancellationPolicy: "Deposit is refundable as credit before 10 hours.",
    rainPolicy: "Covered nets continue in light rain. Heavy rain gets reschedule credit.",
    emergencyContact: "+91 98765 43003",
    ownerId: "owner-3",
    status: "approved",
    featured: false,
    lastUpdated: "25 May 2026",
    responseTime: "Usually replies in 15 min",
    distance: "9.6 km",
    priceRange: "₹800-₹1,200/hr",
    vibe: "Rain-safe",
  },
  {
    id: "night-kick-turf-koramangala",
    name: "Night Kick Turf Koramangala",
    city: "Bengaluru",
    area: "Koramangala",
    address: "5th Block, near Forum signal",
    mapUrl: "#",
    sports: ["Football", "Basketball"],
    description: "Late-night football and half-court basketball with premium lighting and snack counter.",
    images: ["from-fuchsia-400 via-blue-500 to-cyan-300", "from-neutral-950 via-purple-700 to-lime-300"],
    rating: 4.8,
    reviewCount: 366,
    verified: true,
    amenities: ["floodlights", "washroom", "drinking water", "seating", "changing room"],
    rules: ["Peak slots require deposit", "No metal studs", "Respect neighborhood quiet hours"],
    cancellationPolicy: "Free reschedule before 6 hours for non-peak slots.",
    rainPolicy: "Venue confirms playability; credits are issued for cancelled rain slots.",
    emergencyContact: "+91 98765 43004",
    ownerId: "owner-4",
    status: "approved",
    featured: true,
    lastUpdated: "27 May 2026",
    responseTime: "Usually replies in 5 min",
    distance: "3.1 km",
    priceRange: "₹1,000-₹1,500/hr",
    vibe: "Popular Tonight",
  },
  {
    id: "smash-badminton-jp-nagar",
    name: "Smash Badminton JP Nagar",
    city: "Bengaluru",
    area: "JP Nagar",
    address: "24th Main, 6th Phase",
    mapUrl: "#",
    sports: ["Badminton"],
    description: "Indoor wooden courts with coaching batches, shoe rental, and parent-friendly waiting zone.",
    images: ["from-sky-300 via-indigo-400 to-violet-500", "from-white via-cyan-200 to-lime-300"],
    rating: 4.7,
    reviewCount: 188,
    verified: true,
    amenities: ["parking", "washroom", "drinking water", "changing room", "equipment rental", "coaching available"],
    rules: ["Non-marking shoes mandatory", "Court changes depend on availability", "Junior coaching requires guardian info"],
    cancellationPolicy: "Full refund before 24 hours. 50% credit before 8 hours.",
    rainPolicy: "Indoor venue. Rain does not affect play.",
    emergencyContact: "+91 98765 43005",
    ownerId: "owner-5",
    status: "approved",
    featured: false,
    lastUpdated: "24 May 2026",
    responseTime: "Usually replies in 20 min",
    distance: "6.4 km",
    priceRange: "₹450-₹750/hr",
    vibe: "Parent Pick",
  },
  {
    id: "padel-pulse-sarjapur",
    name: "Padel Pulse Sarjapur",
    city: "Bengaluru",
    area: "Sarjapur",
    address: "Sarjapur Main Road, near Wipro gate",
    mapUrl: "#",
    sports: ["Padel", "Tennis"],
    description: "Glass padel courts with racket rental, beginner sessions, and slick evening lighting.",
    images: ["from-cyan-300 via-lime-300 to-emerald-500", "from-rose-400 via-orange-300 to-yellow-200"],
    rating: 4.8,
    reviewCount: 144,
    verified: true,
    amenities: ["floodlights", "parking", "washroom", "drinking water", "equipment rental", "coaching available"],
    rules: ["Court shoes required", "Rental rackets returned at desk", "No glass wall impact play"],
    cancellationPolicy: "Deposit credit before 12 hours. Peak-hour cancellations reviewed by owner.",
    rainPolicy: "Outdoor court. Rain recovery credit when venue cancels play.",
    emergencyContact: "+91 98765 43006",
    ownerId: "owner-6",
    status: "approved",
    featured: true,
    lastUpdated: "27 May 2026",
    responseTime: "Usually replies in 10 min",
    distance: "8.1 km",
    priceRange: "₹1,600-₹2,200/hr",
    vibe: "New Sport",
  },
  {
    id: "boundary-nets-marathahalli",
    name: "Boundary Nets Marathahalli",
    city: "Bengaluru",
    area: "Marathahalli",
    address: "Outer Ring Road service lane",
    mapUrl: "#",
    sports: ["Cricket"],
    description: "Bowling-machine compatible cricket nets for practice, coaching, and academy batches.",
    images: ["from-green-300 via-emerald-500 to-slate-900", "from-amber-300 via-lime-400 to-green-500"],
    rating: 4.5,
    reviewCount: 97,
    verified: false,
    amenities: ["floodlights", "parking", "drinking water", "equipment rental", "coaching available"],
    rules: ["Helmet recommended", "Coach slots need prior approval", "One lane per booking"],
    cancellationPolicy: "Manual confirmation MVP: refunds depend on owner confirmation.",
    rainPolicy: "Covered lanes continue unless unsafe.",
    emergencyContact: "+91 98765 43007",
    ownerId: "owner-7",
    status: "pending",
    featured: false,
    lastUpdated: "23 May 2026",
    responseTime: "Usually replies in 35 min",
    distance: "7.7 km",
    priceRange: "₹500-₹900/hr",
    vibe: "Academy Friendly",
  },
  {
    id: "multisport-hub-yelahanka",
    name: "MultiSport Hub Yelahanka",
    city: "Bengaluru",
    area: "Yelahanka",
    address: "New Town main road",
    mapUrl: "#",
    sports: ["Multi-sport", "Football", "Tennis", "Basketball"],
    description: "Large multi-sport campus for families, teams, coaches, tournaments, and weekend play.",
    images: ["from-blue-400 via-lime-300 to-orange-300", "from-zinc-950 via-blue-700 to-emerald-400"],
    rating: 4.6,
    reviewCount: 253,
    verified: true,
    amenities: ["floodlights", "parking", "washroom", "drinking water", "changing room", "seating", "coaching available"],
    rules: ["Campus entry closes 15 minutes after slot start", "Junior groups need guardian contact", "Tournament bookings require advance payment"],
    cancellationPolicy: "Free cancellation before 18 hours. Large groups follow custom policy.",
    rainPolicy: "Indoor courts continue. Outdoor slots get rain recovery credit when cancelled.",
    emergencyContact: "+91 98765 43008",
    ownerId: "owner-8",
    status: "approved",
    featured: true,
    lastUpdated: "27 May 2026",
    responseTime: "Usually replies in 18 min",
    distance: "12.4 km",
    priceRange: "₹700-₹1,800/hr",
    vibe: "Family Safe",
  },
];

export const courts: Court[] = venues.flatMap((venue, venueIndex) =>
  venue.sports.slice(0, 2).map((sport, index) => ({
    id: `${venue.id}-court-${index + 1}`,
    venueId: venue.id,
    name: index === 0 ? "Arena 1" : "Arena 2",
    sport,
    surfaceType: sport === "Badminton" ? "Wooden" : sport === "Padel" ? "Glass court" : "Artificial turf",
    indoorOutdoor: sport === "Badminton" ? "Indoor" : venueIndex % 3 === 0 ? "Indoor" : "Outdoor",
    pricePerHour: 600 + venueIndex * 100 + index * 150,
    active: true,
  }))
);

const slotTimes = [
  ["18:00", "19:00", "6-7 PM"],
  ["19:00", "20:00", "7-8 PM"],
  ["20:00", "21:00", "8-9 PM"],
  ["21:00", "22:00", "9-10 PM"],
];

export const slots: Slot[] = courts.flatMap((court, courtIndex) =>
  ["Today", "Tomorrow", "Weekend"].flatMap((label, dayIndex) =>
    slotTimes.map(([, endTime, display], timeIndex) => ({
      id: `${court.id}-${dayIndex}-${timeIndex}`,
      courtId: court.id,
      venueId: court.venueId,
      date: label === "Today" ? "27 May 2026" : label === "Tomorrow" ? "28 May 2026" : "30 May 2026",
      label,
      startTime: display,
      endTime,
      price: court.pricePerHour + (timeIndex === 1 || timeIndex === 2 ? 250 : 0),
      status: (courtIndex + dayIndex + timeIndex) % 7 === 0 ? "booked" : (courtIndex + timeIndex) % 11 === 0 ? "blocked" : "available",
      peak: timeIndex === 1 || timeIndex === 2,
    }))
  )
);

export const bookings: Booking[] = [
  {
    id: "LIB-260527-8841",
    userName: "Aarav M",
    phone: "+91 90000 12345",
    venueId: "lockin-arena-hsr",
    courtId: "lockin-arena-hsr-court-1",
    slotId: "lockin-arena-hsr-court-1-0-2",
    sport: "Football",
    date: "27 May 2026",
    startTime: "8-9 PM",
    endTime: "21:00",
    playersCount: 10,
    amount: 1400,
    depositAmount: 400,
    paymentStatus: "not-collected",
    bookingStatus: "requested",
    createdAt: "27 May 2026, 11:20 AM",
  },
  {
    id: "LIB-260526-2210",
    userName: "Meera S",
    phone: "+91 90000 77889",
    venueId: "smash-badminton-jp-nagar",
    courtId: "smash-badminton-jp-nagar-court-1",
    slotId: "smash-badminton-jp-nagar-court-1-1-1",
    sport: "Badminton",
    date: "28 May 2026",
    startTime: "7-8 PM",
    endTime: "20:00",
    playersCount: 4,
    amount: 650,
    depositAmount: 250,
    paymentStatus: "payment-pending",
    bookingStatus: "requested",
    createdAt: "26 May 2026, 6:12 PM",
  },
];

export const reviews = [
  {
    id: "review-1",
    venueId: "lockin-arena-hsr",
    bookingId: "LIB-260520-4412",
    userName: "Rohan",
    rating: 5,
    comment: "Slot was actually ready when we reached. Lights were elite.",
    verifiedPlay: true,
    createdAt: "20 May 2026",
  },
  {
    id: "review-2",
    venueId: "night-kick-turf-koramangala",
    bookingId: "LIB-260521-2199",
    userName: "Nikhil",
    rating: 5,
    comment: "Good turf, quick owner confirmation, no calling drama.",
    verifiedPlay: true,
    createdAt: "21 May 2026",
  },
  {
    id: "review-3",
    venueId: "smash-badminton-jp-nagar",
    bookingId: "LIB-260522-6611",
    userName: "Priya",
    rating: 4,
    comment: "Clean courts and safe waiting area for kids.",
    verifiedPlay: true,
    createdAt: "22 May 2026",
  },
];

export function getVenue(id: string) {
  return venues.find((venue) => venue.id === id);
}

export function getCourt(id: string) {
  return courts.find((court) => court.id === id);
}

export function getSlot(id: string) {
  return slots.find((slot) => slot.id === id);
}

export function getVenueSlots(venueId: string) {
  return slots.filter((slot) => slot.venueId === venueId);
}

export function formatRupees(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
