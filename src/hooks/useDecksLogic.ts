import { useState, useMemo } from 'react';
import { usePlayerStore } from '../store/playerStore';
import { useSound } from '../hooks/useSound';
import { CARD_METADATA } from '../data/cardMetadata';
import type { Rarity } from '../types/game';
import type { CollectionCard } from '../types/player.types';

export type LibraryCard = CollectionCard & { isOwned: boolean; [key: string]: unknown };

const rarityOrder = { 'normal': 0, 'rare': 1, 'super': 2, 'ultra': 3 };

export const useDecksLogic = () => {
  const { collection, upgradeCardLevel, injectEvoPoints } = usePlayerStore();
  const { playSound } = useSound();
  const [selectedCardKey, setSelectedCardKey] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const [isEvolving, setIsEvolving] = useState(false);

  const [isEvolutionModalOpen, setIsEvolutionModalOpen] = useState(false);

  const [sortBy, setSortBy] = useState<'rarity' | 'value' | 'level' | 'stars'>('value');
  const [filterRarity, setFilterRarity] = useState<'all' | Rarity>('all');
  const [filterOwnership, setFilterOwnership] = useState<'all' | 'owned'>('all');
  const [activeTab, setActiveTab] = useState<'owned' | 'library' | 'resonance' | 'achievements'>('owned');

  const fullLibrary = useMemo(() => {
    const ALL_RARITIES: Rarity[] = ['normal', 'rare', 'super', 'ultra'];
    const baseCards = Object.entries(CARD_METADATA);
    const library: [string, LibraryCard][] = [];

    baseCards.forEach(([value]) => {
      const type = ['+', '-', '*', '/'].includes(value) ? 'operator' : 'number';
      ALL_RARITIES.forEach(rarity => {
        const key = `${type}_${value}_${rarity}`;
        const owned = collection[key];
        
        // Backwards compatibility for old saves
        const oldKey = `${type}_${value}`;
        const fallback = collection[oldKey] && collection[oldKey].rarity === rarity ? collection[oldKey] : null;
        
        const cardData = owned || fallback;
        
        // Always enforce latest metadata from source of truth
        const latestMeta = CARD_METADATA[value] || {};

        if (cardData && cardData.count > 0) {
          library.push([key, { 
            ...cardData, 
            ...latestMeta, // Meta wins over persisted stale data
            isOwned: true 
          }]);
        } else {
          library.push([key, { 
            value, type, rarity, 
            ...latestMeta, 
            count: 0, level: 1, stars: 0, isOwned: false 
          }]);
        }
      });
    });

    return library;
  }, [collection]);

  const collectionList = useMemo(() => {
    let list = fullLibrary;
    if (activeTab === 'owned') {
      list = list.filter(([, card]) => card.isOwned);
    }
    if (filterRarity !== 'all') {
      list = list.filter(([, card]) => card.rarity === filterRarity);
    }

    return list.sort((a, b) => {
      const cardA = a[1];
      const cardB = b[1];
      
      if (sortBy === 'rarity') {
        if (cardA.rarity !== cardB.rarity) {
          return rarityOrder[cardB.rarity as keyof typeof rarityOrder] - rarityOrder[cardA.rarity as keyof typeof rarityOrder];
        }
        return cardA.value.localeCompare(cardB.value);
      }
      if (sortBy === 'level') return cardB.level - cardA.level;
      if (sortBy === 'stars') return cardB.stars - cardA.stars;
      
      if (cardA.type !== cardB.type) return cardA.type === 'number' ? -1 : 1;
      return cardA.value.localeCompare(cardB.value);
    });
  }, [fullLibrary, filterRarity, sortBy, activeTab]);

  const actualSelectedKey = selectedCardKey;
  const selectedCard = actualSelectedKey ? collectionList.find(c => c[0] === actualSelectedKey)?.[1] || null : null;

  const getLevelUpCost = (level: number) => level * 100;
  
  const getEvolutionProgress = useMemo(() => {
    return (card: LibraryCard | null) => {
      if (!card || card.rarity === 'normal' || card.stars >= 5) return { points: 0, needed: 1, percent: 0, hasHalfStar: false };
      
      const needed = [1, 2, 4, 8, 16][card.stars];
      const points = card.evoPoints || 0;

      const finalPoints = Math.min(points, needed);
      return { 
          points, 
          needed, 
          percent: (finalPoints / needed) * 100,
          hasHalfStar: points >= (needed * 0.5)
      };
    };
  }, []);

  const getStarMultiplier = (stars: number, hasHalfStar: boolean = false) => {
    const m = [1, 1.2, 1.5, 2.0, 2.5, 4.0];
    const base = m[stars] || 1;
    if (hasHalfStar && stars < 5) {
      const next = m[stars + 1] || base;
      return (base + next) / 2;
    }
    return base;
  };

  const getEvolutionCost = (stars: number) => {
    return [10000, 25000, 50000, 100000, 250000][stars] || 0;
  };

  const handleLevelUp = () => {
    if (!selectedCardKey || !selectedCard) return;
    if (selectedCard.rarity === 'normal') return;
    const cost = getLevelUpCost(selectedCard.level);
    if (upgradeCardLevel(selectedCardKey, cost)) {
      playSound('upgrade');
    } else {
      playSound('loss');
    }
  };

  const handleEvolve = () => {
    if (!selectedCardKey || !selectedCard) return;
    if (selectedCard.rarity === 'normal') return;
    
    // Check level req
    const requiredLevel = (selectedCard.stars + 1) * 10;
    if (selectedCard.level < requiredLevel) {
        playSound('loss');
        return;
    }

    // Instead of auto-evolve, open the modal
    setIsEvolutionModalOpen(true);
  };

  const executeInjection = (materials: Record<string, number>, cost: number, pointsToAdd: number) => {
    if (!selectedCardKey) return;
    if (injectEvoPoints(selectedCardKey, materials, cost, pointsToAdd)) {
      setIsEvolutionModalOpen(false);
      setIsEvolving(true);
      playSound('upgrade');
      
      setTimeout(() => {
        setIsEvolving(false);
        setShowConfetti(true);
        playSound('win');
        setTimeout(() => setShowConfetti(false), 5000);
      }, 3000); // Shorter for injection
    } else {
      playSound('loss');
    }
  };

  return {
    collectionList,
    selectedCard,
    selectedCardKey,
    setSelectedCardKey,
    sortBy,
    setSortBy,
    filterRarity,
    setFilterRarity,
    activeTab,
    setActiveTab,
    showConfetti,
    isEvolving,
    isEvolutionModalOpen,
    setIsEvolutionModalOpen,
    handleLevelUp,
    handleEvolve,
    executeInjection,
    getLevelUpCost,
    getEvolutionCost,
    getStarMultiplier,
    getEvolutionProgress,
    playSound,
    filterOwnership,
    setFilterOwnership
  };
};
