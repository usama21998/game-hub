export interface GameMeta {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  badge?: string;          // e.g. "NEW", "HOT"
  badgeColor?: string;
  thumbnail: string;       // emoji or short ascii art
  accentColor: string;     // hex
  route: string;
  available: boolean;
}
