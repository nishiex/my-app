/**
 * ARCADELX game names from the launcher catalog.
 * Keep these labels aligned with /api/v1/launcher/games.
 */
export type ArcadeLXGame = {
  id: number;
  title: string;
  category: string;
  video: string;
};

export const ARCADELX_GAMES: ArcadeLXGame[] = [
  { id: 1, title: "Beat Tap Revenge", category: "Rhythm", video: "/images/videos/Beat tap revenge.webm" },
  { id: 2, title: "Benny’s Sweet Jump", category: "Arcade", video: "/images/videos/Benny sweet jump-1.webm" },
  { id: 3, title: "Brick Blast", category: "Arcade", video: "/images/videos/Brick breaker.webm" },
  { id: 4, title: "Canon Blitz", category: "Action", video: "/images/videos/Canon blitzz.webm" },
  { id: 5, title: "Circus Frenzy", category: "Family", video: "/images/videos/Circus.webm" },
  { id: 6, title: "Dino Dash Adventure", category: "Adventure", video: "/images/videos/Dino dash.webm" },
  { id: 7, title: "Downhill Rider", category: "Racing", video: "/images/videos/Downhill riders.webm" },
  { id: 8, title: "Fruit Slash", category: "Arcade", video: "/images/videos/Fruit slash.webm" },
  { id: 9, title: "Jump Heroes", category: "Arcade", video: "/images/videos/Jump heros.webm" },
  { id: 10, title: "Knockout Boxing", category: "Sports", video: "/images/videos/Boxing.webm" },
  { id: 11, title: "Nitro Strike", category: "Racing", video: "/images/videos/Nitro strike.webm" },
  { id: 12, title: "Rhythm Slash", category: "Fitness", video: "/images/videos/rhythm slash.webm" },
  { id: 13, title: "Swim Racers", category: "Racing", video: "/images/videos/Swim racers.webm" },
  { id: 14, title: "Table Tennis Rivals", category: "Sports", video: "/images/videos/Table tennis.webm" },
  { id: 15, title: "The Lost Temple", category: "Adventure", video: "/images/videos/The lost temple.webm" },
];

export const ARCADELX_GAME_NAMES = ARCADELX_GAMES.map((game) => game.title);
