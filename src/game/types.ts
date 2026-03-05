export type Suit = 'spades' | 'clubs' | 'diamonds' | 'hearts';
export type Rank = 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14;

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

export interface WeaponState {
  weapon: Card;
  monstersDefeated: Card[];
}

export interface GameState {
  deck: Card[];
  room: Card[];
  health: number;
  weaponState: WeaponState | null;
  potionsUsedInRoom: number;
  canAvoid: boolean;
  cardsInteractedInRoom: number;
  status: 'playing' | 'won' | 'lost';
  message: string;
}
