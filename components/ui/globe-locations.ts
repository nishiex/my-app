// Country markers use approximate geographic centers; Abu Dhabi uses the city center.
export const GLOBE_LOCATIONS: { id: string; label: string; location: [number, number] }[] = [
  { id: "india", label: "India", location: [20.5937, 78.9629] },
  { id: "abu-dhabi", label: "Abu Dhabi", location: [24.4539, 54.3773] },
  { id: "russia", label: "Russia", location: [61.524, 105.3188] },
  { id: "canada", label: "Canada", location: [56.1304, -106.3468] },
  { id: "usa", label: "USA", location: [39.8283, -98.5795] },
];

export const GLOBE_ROUTES = GLOBE_LOCATIONS.slice(1).map((destination) => ({
  id: `india-${destination.id}`,
  from: GLOBE_LOCATIONS[0].location,
  to: destination.location,
}));
