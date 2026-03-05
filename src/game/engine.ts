import { Card, GameState, Rank, Suit } from './types';

export function createDeck(): Card[] {
  const suits: Suit[] = ['spades', 'clubs', 'diamonds', 'hearts'];
  const ranks: Rank[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const deck: Card[] = [];

  for (const suit of suits) {
    for (const rank of ranks) {
      if ((suit === 'diamonds' || suit === 'hearts') && rank > 10) {
        continue;
      }
      deck.push({ id: `${suit}-${rank}`, suit, rank });
    }
  }

  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck;
}

export function getInitialState(): GameState {
  const deck = createDeck();
  return fillRoom({
    deck,
    room: [],
    health: 20,
    weaponState: null,
    potionsUsedInRoom: 0,
    canAvoid: true,
    cardsInteractedInRoom: 0,
    status: 'playing',
    message: 'Welcome to Scoundrel!',
  });
}

function fillRoom(state: GameState): GameState {
  const newDeck = [...state.deck];
  const newRoom = [...state.room];

  while (newRoom.length < 4 && newDeck.length > 0) {
    newRoom.push(newDeck.pop()!);
  }

  let status = state.status;
  if (newRoom.length === 0 && newDeck.length === 0 && status === 'playing') {
    status = 'won';
  }

  return {
    ...state,
    deck: newDeck,
    room: newRoom,
    potionsUsedInRoom: 0,
    cardsInteractedInRoom: 0,
    status,
  };
}

export function avoidRoom(state: GameState): GameState {
  if (!state.canAvoid) {
    return { ...state, message: 'Cannot avoid two rooms in a row!' };
  }
  if (state.cardsInteractedInRoom > 0) {
    return { ...state, message: 'Cannot avoid after interacting with cards in the room!' };
  }

  const newDeck = [...state.room, ...state.deck];
  
  return fillRoom({
    ...state,
    deck: newDeck,
    room: [],
    canAvoid: false,
    message: 'You avoided the room.',
  });
}

export function canUseWeapon(state: GameState, monster: Card): boolean {
  if (!state.weaponState) return false;
  const defeated = state.weaponState.monstersDefeated;
  if (defeated.length === 0) return true;
  const lastMonster = defeated[defeated.length - 1];
  return monster.rank <= lastMonster.rank;
}

export function interactWithCard(state: GameState, cardId: string, useWeapon: boolean = false): GameState {
  if (state.status !== 'playing') return state;

  const cardIndex = state.room.findIndex(c => c.id === cardId);
  if (cardIndex === -1) return state;

  const card = state.room[cardIndex];
  let newState = { ...state, room: [...state.room] };
  newState.room.splice(cardIndex, 1);
  newState.cardsInteractedInRoom += 1;

  if (card.suit === 'hearts') {
    if (newState.potionsUsedInRoom === 0) {
      newState.health = Math.min(20, newState.health + card.rank);
      newState.message = `Healed for ${card.rank} HP.`;
    } else {
      newState.message = `Potion had no effect (already used one this room).`;
    }
    newState.potionsUsedInRoom += 1;
  } else if (card.suit === 'diamonds') {
    newState.weaponState = {
      weapon: card,
      monstersDefeated: [],
    };
    newState.message = `Equipped weapon with power ${card.rank}.`;
  } else if (card.suit === 'spades' || card.suit === 'clubs') {
    if (useWeapon && newState.weaponState) {
      const lastMonster = newState.weaponState.monstersDefeated.length > 0 
        ? newState.weaponState.monstersDefeated[newState.weaponState.monstersDefeated.length - 1] 
        : null;
      
      if (lastMonster && card.rank > lastMonster.rank) {
        return { ...state, message: 'Cannot use weapon on a stronger monster than the last defeated one!' };
      }

      const damage = Math.max(0, card.rank - newState.weaponState.weapon.rank);
      newState.health -= damage;
      newState.weaponState = {
        ...newState.weaponState,
        monstersDefeated: [...newState.weaponState.monstersDefeated, card],
      };
      newState.message = `Fought monster with weapon. Took ${damage} damage.`;
    } else {
      newState.health -= card.rank;
      newState.message = `Fought monster barehanded. Took ${card.rank} damage.`;
    }
  }

  if (newState.health <= 0) {
    newState.status = 'lost';
    newState.message = 'You died!';
  } else if (newState.cardsInteractedInRoom === 3) {
    newState.canAvoid = true;
    newState = fillRoom(newState);
  } else if (newState.room.length === 0 && newState.deck.length === 0) {
    newState.status = 'won';
    newState.message = 'You survived the dungeon!';
  }

  return newState;
}
