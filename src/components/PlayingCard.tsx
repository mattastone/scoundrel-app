import React from 'react';
import { Card as CardType } from '../game/types';
import { Heart, Diamond, Club, Spade, Sword, FlaskConical } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface PlayingCardProps {
  card: CardType;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
}

const rankToString = (rank: number) => {
  switch (rank) {
    case 11: return 'J';
    case 12: return 'Q';
    case 13: return 'K';
    case 14: return 'A';
    default: return rank.toString();
  }
};

export function PlayingCard({ card, onClick, className, disabled, style }: PlayingCardProps) {
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';
  const isMonster = card.suit === 'spades' || card.suit === 'clubs';
  const isWeapon = card.suit === 'diamonds';
  const isPotion = card.suit === 'hearts';

  const SuitIcon = {
    hearts: Heart,
    diamonds: Diamond,
    clubs: Club,
    spades: Spade,
  }[card.suit];

  // Calculate monster scale: rank 2 -> ~0.6, rank 14 -> ~1.2
  const monsterScale = 0.5 + (card.rank / 14) * 0.7;
  
  // Calculate intensity for background colors
  const intensity = card.rank / 14;

  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      whileHover={!disabled ? { scale: 1.05, y: -5 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      onClick={onClick}
      disabled={disabled}
      style={style}
      className={cn(
        "relative w-40 h-56 rounded-xl shadow-md border-2 flex flex-col justify-between p-3 select-none transition-colors overflow-hidden group",
        isMonster ? "bg-stone-800 border-stone-900 text-stone-300" : "",
        isWeapon ? "bg-slate-200 border-slate-400 text-slate-800" : "",
        isPotion ? "bg-red-50 border-red-200 text-red-800" : "",
        disabled && "opacity-50 cursor-not-allowed",
        !disabled && "hover:shadow-2xl hover:border-stone-400 cursor-pointer",
        className
      )}
    >
      {/* Background Effects */}
      {isMonster && (
        <div 
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-red-900 via-stone-900 to-black"
          style={{ opacity: 0.2 + intensity * 0.5 }}
        />
      )}
      {isWeapon && (
        <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-slate-300 to-slate-400 opacity-50" />
      )}
      {isPotion && (
        <div className="absolute inset-0 bg-gradient-to-t from-red-200 to-transparent opacity-50" />
      )}

      {/* Top Left */}
      <div className="relative z-10 flex flex-col items-center self-start">
        <span className={cn("text-2xl font-black leading-none whitespace-nowrap tracking-tighter", isRed ? "text-red-600" : "text-stone-100")}>
          {rankToString(card.rank)}
        </span>
        <SuitIcon className={cn("w-5 h-5 mt-1", isRed ? "text-red-600" : "text-stone-100")} fill="currentColor" />
      </div>
      
      {/* Center Art */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {isMonster && (
          <div 
            className="relative flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
            style={{ transform: `scale(${monsterScale})` }}
          >
            <img 
              src={`https://robohash.org/${card.suit}-${card.rank}.png?set=set2&size=150x150`} 
              alt="Monster"
              className="w-32 h-32 drop-shadow-[0_0_15px_rgba(220,38,38,0.5)]"
              referrerPolicy="no-referrer"
            />
          </div>
        )}
        {isWeapon && (
          <div className="relative flex items-center justify-center">
            <Sword 
              className="w-20 h-20 text-slate-600 drop-shadow-lg" 
              style={{ transform: `scale(${0.7 + (card.rank / 10) * 0.5})` }}
            />
          </div>
        )}
        {isPotion && (
          <div className="relative flex items-center justify-center">
            <FlaskConical 
              className="w-20 h-20 text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.6)]" 
              style={{ transform: `scale(${0.7 + (card.rank / 10) * 0.5})` }}
            />
          </div>
        )}
      </div>

      {/* Bottom Right */}
      <div className="relative z-10 flex flex-col items-center self-end rotate-180">
        <span className={cn("text-2xl font-black leading-none whitespace-nowrap tracking-tighter", isRed ? "text-red-600" : "text-stone-100")}>
          {rankToString(card.rank)}
        </span>
        <SuitIcon className={cn("w-5 h-5 mt-1", isRed ? "text-red-600" : "text-stone-100")} fill="currentColor" />
      </div>
    </motion.button>
  );
}
