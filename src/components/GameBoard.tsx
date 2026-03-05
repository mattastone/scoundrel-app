import React, { useState } from 'react';
import { getInitialState, interactWithCard, avoidRoom, canUseWeapon } from '../game/engine';
import { GameState, Card as CardType } from '../game/types';
import { PlayingCard } from './PlayingCard';
import { Sword, Heart, Shield, RefreshCw } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function GameBoard() {
  const [state, setState] = useState<GameState>(getInitialState());
  const [selectedMonster, setSelectedMonster] = useState<CardType | null>(null);

  const handleCardClick = (card: CardType) => {
    if (card.suit === 'spades' || card.suit === 'clubs') {
      if (state.weaponState) {
        setSelectedMonster(card);
      } else {
        setState(interactWithCard(state, card.id, false));
      }
    } else {
      setState(interactWithCard(state, card.id));
    }
  };

  const handleMonsterCombat = (useWeapon: boolean) => {
    if (selectedMonster) {
      setState(interactWithCard(state, selectedMonster.id, useWeapon));
      setSelectedMonster(null);
    }
  };

  const handleAvoid = () => {
    setState(avoidRoom(state));
  };

  const handleRestart = () => {
    setState(getInitialState());
    setSelectedMonster(null);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 font-sans flex flex-col">
      {/* Header */}
      <header className="w-full px-8 py-6 flex justify-between items-center bg-stone-900/50 border-b border-stone-800">
        <div className="flex items-baseline gap-4">
          <h1 className="text-4xl font-black tracking-widest text-red-700 drop-shadow-sm uppercase font-serif">
            Scoundrel
          </h1>
          <span className="text-stone-500 font-bold tracking-widest text-sm uppercase">v0.1</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-stone-800 px-5 py-2.5 rounded-2xl border border-stone-700 shadow-inner">
            <Heart className="w-5 h-5 text-red-500 fill-red-500" />
            <span className="text-stone-400 font-bold uppercase tracking-wider text-sm">Health</span>
            <span className="text-2xl font-black text-stone-200">{state.health}</span>
            <span className="text-stone-500 font-bold">/ 20</span>
          </div>
          <div className="flex items-center gap-3 bg-stone-800 px-5 py-2.5 rounded-2xl border border-stone-700 shadow-inner">
            <span className="text-stone-400 font-bold uppercase tracking-wider text-sm">Deck</span>
            <span className="text-2xl font-black text-stone-200">{state.deck.length}</span>
          </div>
          <button
            onClick={handleRestart}
            className="p-3 bg-stone-800 hover:bg-stone-700 rounded-2xl transition-colors border border-stone-700 text-stone-300 shadow-sm hover:shadow-md"
            title="Restart Game"
          >
            <RefreshCw className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Main Board */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 lg:p-8 flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8 lg:gap-12 relative">
        {/* Left: Room */}
        <div className="flex-1 flex flex-col items-center w-full max-w-3xl">
          <div className="h-12 mb-4 text-xl font-medium text-stone-300 text-center flex items-center justify-center">
            {state.message}
          </div>

          <div className="flex gap-4 lg:gap-6 justify-center min-h-[280px] mb-8">
            <AnimatePresence mode="popLayout">
              {state.room.map((card) => (
                <PlayingCard
                  key={card.id}
                  card={card}
                  onClick={() => handleCardClick(card)}
                  disabled={state.status !== 'playing' || !!selectedMonster}
                />
              ))}
            </AnimatePresence>
          </div>

          <button
            onClick={handleAvoid}
            disabled={!state.canAvoid || state.cardsInteractedInRoom > 0 || state.status !== 'playing'}
            className="px-10 py-4 bg-stone-800 hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-full font-bold text-lg tracking-wide transition-all border border-stone-600 shadow-lg hover:shadow-xl active:scale-95"
          >
            Run Away (Avoid Room)
          </button>
        </div>

        {/* Right: Weapon Panel */}
        <div className="w-full lg:w-[500px] flex-shrink-0">
          <div className="bg-stone-900/80 p-6 rounded-3xl border border-stone-800 flex flex-col relative shadow-xl min-h-[280px]">
            <div className="text-stone-400 font-bold uppercase tracking-widest text-sm flex items-center gap-2 mb-4">
              <Sword className="w-4 h-4" /> Equipped Weapon
            </div>
            
            {state.weaponState ? (
              <div className="flex gap-6 items-center h-full">
                {/* Active Weapon Card */}
                <div className="w-[120px] h-[168px] shrink-0 relative z-10">
                  <PlayingCard card={state.weaponState.weapon} disabled className="scale-75 origin-top-left shadow-2xl" />
                </div>
                
                {/* Weapon Stats & History */}
                <div className="flex flex-col justify-center flex-1">
                  <div className="flex flex-col gap-1 mb-2">
                    <div className="text-3xl font-black text-stone-200">
                      Power: {state.weaponState.weapon.rank}
                    </div>
                    <div className="text-sm text-stone-400 font-medium">
                      Max Target: <span className="text-stone-300 font-bold">{state.weaponState.monstersDefeated.length > 0 
                        ? state.weaponState.monstersDefeated[state.weaponState.monstersDefeated.length - 1].rank 
                        : 'Any'}</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 w-full">
                    <div className="text-xs text-stone-500 font-bold uppercase tracking-widest mb-3">
                      Defeated Monsters
                    </div>
                    <div className="flex w-full pt-2">
                      {state.weaponState.monstersDefeated.map((m, i) => (
                        <div 
                          key={m.id} 
                          className="relative transition-transform hover:-translate-y-2 cursor-pointer flex-shrink-0" 
                          style={{ 
                            marginLeft: i === 0 ? '0' : '-48px',
                            zIndex: i 
                          }}
                        >
                          <div className="w-[80px] h-[112px]">
                            <PlayingCard 
                              card={m} 
                              disabled 
                              className="scale-50 origin-top-left shadow-2xl border-stone-700" 
                            />
                          </div>
                        </div>
                      ))}
                      {state.weaponState.monstersDefeated.length === 0 && (
                        <span className="text-stone-600 italic font-medium text-sm">No monsters defeated yet</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center text-stone-600 italic font-medium text-lg">
                No weapon equipped
              </div>
            )}
          </div>
        </div>

        {/* Game Over Overlay */}
        {state.status !== 'playing' && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-stone-950/80 backdrop-blur-sm z-40 rounded-3xl"
          >
            <h2 className="text-7xl font-black mb-8 text-transparent bg-clip-text bg-gradient-to-br from-stone-100 to-stone-500">
              {state.status === 'won' ? 'Victory!' : 'Game Over'}
            </h2>
            <button
              onClick={handleRestart}
              className="px-10 py-5 bg-stone-100 text-stone-900 hover:bg-white rounded-2xl font-black text-2xl transition-transform hover:scale-105 shadow-[0_0_40px_rgba(255,255,255,0.2)]"
            >
              Play Again
            </button>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full px-8 py-4 text-right text-stone-500 text-sm border-t border-stone-800 bg-stone-900/30">
        &copy; 2026 Stoney Scoundrel. All Rights Reserved. (v0.1.0)
      </footer>

      {/* Combat Modal */}
      <AnimatePresence>
        {selectedMonster && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-stone-800 p-8 rounded-3xl border border-stone-700 shadow-2xl max-w-md w-full"
            >
              <h3 className="text-2xl font-bold mb-6 text-center">Combat Choice</h3>
              <div className="flex justify-center mb-8">
                <PlayingCard card={selectedMonster} disabled />
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => handleMonsterCombat(true)}
                  disabled={!canUseWeapon(state, selectedMonster)}
                  className={cn(
                    "flex-1 py-4 rounded-xl font-semibold flex flex-col items-center gap-2 transition-colors",
                    canUseWeapon(state, selectedMonster)
                      ? "bg-stone-700 hover:bg-stone-600"
                      : "bg-stone-800/50 opacity-50 cursor-not-allowed text-stone-500"
                  )}
                >
                  <Sword className="w-6 h-6" />
                  Use Weapon
                  {!canUseWeapon(state, selectedMonster) && (
                    <span className="text-xs text-red-400 mt-1">Monster too strong</span>
                  )}
                </button>
                <button
                  onClick={() => handleMonsterCombat(false)}
                  className="flex-1 py-4 bg-red-900/50 hover:bg-red-800/50 rounded-xl font-semibold flex flex-col items-center gap-2 transition-colors"
                >
                  <Shield className="w-6 h-6" />
                  Barehanded
                </button>
              </div>
              <button
                onClick={() => setSelectedMonster(null)}
                className="w-full mt-4 py-3 text-stone-400 hover:text-stone-200 transition-colors"
              >
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
