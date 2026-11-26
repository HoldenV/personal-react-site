import usWest1 from "./travels.json";

export interface TravelEntry {
  id: string;
  date?: string;
  location: string;
  coordinates: { lat: number; lng: number };
  region?: string;
  summary?: string;
  journal: string;
  photos: { src: string; alt: string }[];
}

export interface TravelTrip {
  title: string;
  intro: string;
  entries: TravelEntry[];
  sideTrips?: { from: string; stops: string[] }[];
}

// Register each trip by the slug used in its /travel/<slug> path.
export const travelTrips: Record<string, TravelTrip> = {
  "us-west-1": usWest1,
};
