# Product Requirements Document: Scoundrel Card Game

## Overview
Scoundrel is a single-player roguelike card game played with a modified standard deck of cards. The player navigates through a dungeon (the deck), managing their health, equipping weapons, and fighting monsters. The goal is to survive the entire deck.

## Game Setup
- **Deck Composition**: 44 cards total.
  - **Monsters (Spades & Clubs)**: 2, 3, 4, 5, 6, 7, 8, 9, 10, Jack (11), Queen (12), King (13), Ace (14). (26 cards)
  - **Weapons (Diamonds)**: 2, 3, 4, 5, 6, 7, 8, 9, 10. (9 cards)
  - **Health Potions (Hearts)**: 2, 3, 4, 5, 6, 7, 8, 9, 10. (9 cards)
  - *Note: Red face cards (J, Q, K) and Red Aces are removed from the standard 52-card deck.*
- **Player Stats**:
  - **Health**: Starts at 20. Maximum is 20.
  - **Weapon**: Starts unequipped.

## Gameplay Loop
1. **Room Generation**: The game deals cards from the deck to form a "Room" of 4 cards. (If it's the first room, deal 4. If carrying over 1 card from the previous room, deal 3 to make 4).
2. **Player Action**: The player can either **Face** the room or **Avoid** the room.
   - **Avoid**: The player scoops up all 4 cards in the room and places them at the bottom of the deck. The player *cannot* choose to Avoid if they avoided the previous room.
   - **Face**: The player must interact with exactly 3 of the 4 cards in the room. The remaining 1 card is left alone and carries over to the next room.
3. **Next Room**: After interacting with 3 cards, 3 new cards are dealt from the deck to join the 1 remaining card, forming a new room of 4. This continues until the deck is empty.

## Card Interactions
- **Health Potions (Hearts)**:
  - Interacting with a potion heals the player for the card's value.
  - Health cannot exceed the maximum of 20.
  - **Restriction**: The player can only use *one* health potion per room. Any additional potions in the same room cannot be used (they must be left for the next room or selected and used with no effect).
- **Weapons (Diamonds)**:
  - Interacting with a weapon equips it, replacing any currently equipped weapon.
  - The previous weapon and any monsters stacked on it are discarded.
- **Monsters (Spades & Clubs)**:
  - Interacting with a monster initiates combat. The player can fight **Barehanded** or **With a Weapon**.
  - **Barehanded**: The player takes damage equal to the monster's value.
  - **With a Weapon**: 
    - The player takes damage equal to the monster's value minus the weapon's value (minimum 0 damage).
    - The defeated monster is placed *on top* of the weapon.
    - **Durability/Degradation Rule**: The weapon can now *only* be used against subsequent monsters whose value is **less than or equal to** the value of the *last* monster defeated with this weapon. If a monster's value is strictly greater than the last defeated monster, the player *cannot* use the weapon and must fight barehanded (or equip a new weapon first).

## Win/Loss Conditions
- **Win**: The player survives until the deck is completely empty and all rooms are cleared.
- **Loss**: The player's health drops to 0 or below.

## UI/UX Requirements
- **Visuals**: A clean, dark-themed or tavern-themed interface.
- **Game Board**:
  - Display the current Room (up to 4 cards).
  - Display the Deck (with remaining card count).
  - Display the Player's Health (with a visual bar or clear number out of 20).
  - Display the Player's Equipped Weapon (showing the weapon card and the stack of defeated monsters on it, clearly indicating the current maximum monster value it can attack).
- **Controls**:
  - Click on a card in the room to interact with it.
  - If interacting with a monster while a weapon is equipped, prompt the player (or auto-calculate if optimal, but usually give a choice: "Use Weapon" or "Barehanded", especially if using the weapon would lock it to a very low value). For simplicity, a toggle or default behavior can be used.
  - "Avoid Room" button (disabled if the previous room was avoided).
  - "Next Room" button (appears automatically or manually clicked after 3 cards are resolved).
- **Feedback**:
  - Animations for dealing cards, taking damage (screen shake or red flash), healing (green flash).
  - Clear error messages (e.g., "Cannot use weapon on a stronger monster", "Already used a potion this room").

## Technical Stack
- React (Vite)
- Tailwind CSS for styling
- Framer Motion for card animations
- Lucide React for icons
