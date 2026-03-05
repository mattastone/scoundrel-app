import { describe, it, expect } from 'vitest';
import { createDeck, getInitialState, avoidRoom, interactWithCard, canUseWeapon } from './engine';

describe('Game Engine', () => {
  describe('canUseWeapon', () => {
    it('should return false if no weapon is equipped', () => {
      const state = getInitialState();
      expect(canUseWeapon(state, { id: 'spades-5', suit: 'spades', rank: 5 })).toBe(false);
    });

    it('should return true if weapon is equipped and no monsters defeated', () => {
      const state = getInitialState();
      state.weaponState = { weapon: { id: 'diamonds-5', suit: 'diamonds', rank: 5 }, monstersDefeated: [] };
      expect(canUseWeapon(state, { id: 'spades-10', suit: 'spades', rank: 10 })).toBe(true);
    });

    it('should return true if monster rank is less than or equal to last defeated monster', () => {
      const state = getInitialState();
      state.weaponState = { 
        weapon: { id: 'diamonds-5', suit: 'diamonds', rank: 5 }, 
        monstersDefeated: [{ id: 'spades-8', suit: 'spades', rank: 8 }] 
      };
      expect(canUseWeapon(state, { id: 'clubs-8', suit: 'clubs', rank: 8 })).toBe(true);
      expect(canUseWeapon(state, { id: 'clubs-7', suit: 'clubs', rank: 7 })).toBe(true);
    });

    it('should return false if monster rank is strictly greater than last defeated monster', () => {
      const state = getInitialState();
      state.weaponState = { 
        weapon: { id: 'diamonds-5', suit: 'diamonds', rank: 5 }, 
        monstersDefeated: [{ id: 'spades-8', suit: 'spades', rank: 8 }] 
      };
      expect(canUseWeapon(state, { id: 'clubs-9', suit: 'clubs', rank: 9 })).toBe(false);
    });
  });

  it('should create a deck of 44 cards', () => {
    const deck = createDeck();
    expect(deck.length).toBe(44);
    const redFaceCards = deck.filter(c => (c.suit === 'hearts' || c.suit === 'diamonds') && c.rank > 10);
    expect(redFaceCards.length).toBe(0);
  });

  it('should initialize game state correctly', () => {
    const state = getInitialState();
    expect(state.room.length).toBe(4);
    expect(state.deck.length).toBe(40);
    expect(state.health).toBe(20);
    expect(state.status).toBe('playing');
  });

  it('should allow avoiding a room', () => {
    let state = getInitialState();
    const initialRoom = [...state.room];
    state = avoidRoom(state);
    expect(state.room).not.toEqual(initialRoom);
    expect(state.canAvoid).toBe(false);
    expect(state.deck.slice(0, 4)).toEqual(initialRoom);
  });

  it('should not allow avoiding two rooms in a row', () => {
    let state = getInitialState();
    state = avoidRoom(state);
    state = avoidRoom(state);
    expect(state.message).toBe('Cannot avoid two rooms in a row!');
  });

  it('should heal when interacting with a potion', () => {
    let state = getInitialState();
    state.health = 10;
    state.room = [{ id: 'hearts-5', suit: 'hearts', rank: 5 }];
    state = interactWithCard(state, 'hearts-5');
    expect(state.health).toBe(15);
  });

  it('should not heal beyond 20', () => {
    let state = getInitialState();
    state.health = 18;
    state.room = [{ id: 'hearts-5', suit: 'hearts', rank: 5 }];
    state = interactWithCard(state, 'hearts-5');
    expect(state.health).toBe(20);
  });

  it('should only allow one potion per room', () => {
    let state = getInitialState();
    state.health = 10;
    state.room = [
      { id: 'hearts-5', suit: 'hearts', rank: 5 },
      { id: 'hearts-6', suit: 'hearts', rank: 6 }
    ];
    state = interactWithCard(state, 'hearts-5');
    expect(state.health).toBe(15);
    state = interactWithCard(state, 'hearts-6');
    expect(state.health).toBe(15);
  });

  it('should equip a weapon', () => {
    let state = getInitialState();
    state.room = [{ id: 'diamonds-5', suit: 'diamonds', rank: 5 }];
    state = interactWithCard(state, 'diamonds-5');
    expect(state.weaponState?.weapon.rank).toBe(5);
  });

  it('should take full damage when fighting barehanded', () => {
    let state = getInitialState();
    state.room = [{ id: 'spades-5', suit: 'spades', rank: 5 }];
    state = interactWithCard(state, 'spades-5');
    expect(state.health).toBe(15);
  });

  it('should take reduced damage when fighting with a weapon', () => {
    let state = getInitialState();
    state.weaponState = { weapon: { id: 'diamonds-4', suit: 'diamonds', rank: 4 }, monstersDefeated: [] };
    state.room = [{ id: 'spades-5', suit: 'spades', rank: 5 }];
    state = interactWithCard(state, 'spades-5', true);
    expect(state.health).toBe(19);
    expect(state.weaponState.monstersDefeated.length).toBe(1);
  });

  it('should not allow using weapon on stronger monster than last defeated', () => {
    let state = getInitialState();
    state.weaponState = { 
      weapon: { id: 'diamonds-4', suit: 'diamonds', rank: 4 }, 
      monstersDefeated: [{ id: 'spades-5', suit: 'spades', rank: 5 }] 
    };
    state.room = [{ id: 'spades-6', suit: 'spades', rank: 6 }];
    const newState = interactWithCard(state, 'spades-6', true);
    expect(newState.message).toBe('Cannot use weapon on a stronger monster than the last defeated one!');
    expect(newState.health).toBe(20);
  });

  it('should progress to next room after 3 interactions', () => {
    let state = getInitialState();
    state.room = [
      { id: 'hearts-2', suit: 'hearts', rank: 2 },
      { id: 'diamonds-2', suit: 'diamonds', rank: 2 },
      { id: 'spades-2', suit: 'spades', rank: 2 },
      { id: 'clubs-2', suit: 'clubs', rank: 2 }
    ];
    state.deck = [{ id: 'hearts-3', suit: 'hearts', rank: 3 }, { id: 'hearts-4', suit: 'hearts', rank: 4 }, { id: 'hearts-5', suit: 'hearts', rank: 5 }];
    
    state = interactWithCard(state, 'hearts-2');
    state = interactWithCard(state, 'diamonds-2');
    state = interactWithCard(state, 'spades-2');
    
    expect(state.room.length).toBe(4);
    expect(state.cardsInteractedInRoom).toBe(0);
  });
});
