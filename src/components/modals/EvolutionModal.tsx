import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePlayerStore } from '../../store/playerStore';
import Card from '../shared/Card';
import { StarIcon, ZapIcon, CoinsIcon, XIcon, PlusIcon, MinusIcon } from '../shared/Icons';
import type { LibraryCard } from '../../hooks/useDecksLogic';
import type { Rarity } from '../../types/game';

interface EvolutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetCard: LibraryCard;
  targetKey: string;
  onConfirm: (materials: Record<string, number>, cost: number, pointsToAdd: number) => void;
  neededPoints: number;
  currentBankPoints: number;
  cost: number;
}

const RARITY_ORDER: Rarity[] = ['normal', 'rare', 'super', 'ultra'];

const EvolutionModal: React.FC<EvolutionModalProps> = ({
  isOpen, onClose, targetCard, targetKey, onConfirm, neededPoints, currentBankPoints, cost
}) => {
  const { collection, coins } = usePlayerStore();
  const [selectedMaterials, setSelectedMaterials] = useState<Record<string, number>>({});

  const targetIdx = RARITY_ORDER.indexOf(targetCard.rarity);

  const fodderOptions = useMemo(() => {
    return Object.entries(collection)
      .filter(([, card]) => card.value === targetCard.value && card.rarity !== 'normal')
      .map(([key, card]) => ({
        key, ...card, isOwned: true,
        available: key === targetKey ? Math.max(0, card.count - 1) : card.count,
        weight: Math.pow(10, RARITY_ORDER.indexOf(card.rarity) - targetIdx)
      }))
      .filter(f => f.available > 0);
  }, [collection, targetCard.value, targetKey, targetIdx]);

  const pointsToAdd = useMemo(() => {
    return Object.entries(selectedMaterials).reduce((acc, [key, count]) => {
      const fodder = fodderOptions.find(f => f.key === key);
      return acc + (fodder ? fodder.weight * count : 0);
    }, 0);
  }, [selectedMaterials, fodderOptions]);

  const totalAfterInjection = currentBankPoints + pointsToAdd;
  const isBreakthrough = totalAfterInjection >= neededPoints;
  const isHalfStarPreview = totalAfterInjection >= neededPoints * 0.5 && currentBankPoints < neededPoints * 0.5;

  const handleAdjustMaterial = (key: string, delta: number) => {
    const fodder = fodderOptions.find(f => f.key === key);
    if (!fodder) return;
    setSelectedMaterials(prev => {
      const current = prev[key] || 0;
      const next = Math.max(0, Math.min(fodder.available, current + delta));
      return { ...prev, [key]: next };
    });
  };

  const canConfirm = pointsToAdd > 0 && coins >= cost;
  const progressPct = Math.min(100, (currentBankPoints / neededPoints) * 100);
  const addedPct = Math.min(100 - progressPct, (pointsToAdd / neededPoints) * 100);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-200 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ scale: 0.92, y: 24, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 24, opacity: 0 }}
            transition={{ type: 'spring', damping: 22, stiffness: 300 }}
            className="bg-white rounded-[32px] w-full max-w-lg shadow-2xl flex flex-col"
            style={{ maxHeight: 'calc(100vh - 2rem)' }}
          >

            {/* ── HEADER ── */}
            <div className="bg-primary rounded-t-[32px] px-6 py-4 flex items-center justify-between shrink-0">
              <div className="w-8" /> {/* spacer */}
              <div className="text-center">
                <h3 className="text-base font-black uppercase tracking-widest text-white m-0 leading-none">
                  Lễ Thăng Hoa
                </h3>
                <p className="text-[9px] font-semibold text-white/50 uppercase tracking-[0.15em] mt-1 m-0">
                  Hiến tế phôi để tích lũy tinh hoa sao
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/15 transition-colors"
              >
                <XIcon size={18} className="text-white" />
              </button>
            </div>

            {/* ── SCROLLABLE BODY ── */}
            <div className="overflow-y-auto flex-1 px-5 pt-5 pb-4 flex flex-col gap-6">

              {/* TARGET CARD SECTION */}
              <div className="bg-gray-50 rounded-[12px] border border-gray-100 px-4 pt-5 pb-5 flex flex-col items-center gap-6">

                {/* Card — fully visible, no overflow clipping */}
                <div className="flex justify-center -mt-2">
                  <div className="scale-[0.9] origin-center">
                    <Card id="target-preview" {...targetCard} isDraggable={false} />
                  </div>
                </div>

                {/* Stars row */}
                <div className="flex items-center justify-center gap-1.5 -mt-4">
                  {Array.from({ length: 5 }).map((_, i) => {
                    const isFull = i < targetCard.stars;
                    const isHalf = !isFull && i === targetCard.stars && currentBankPoints >= neededPoints * 0.5;
                    const isHalfPreview = !isFull && i === targetCard.stars && !isHalf && isHalfStarPreview;
                    return (
                      <div key={i} className="relative">
                        <StarIcon
                          size={24}
                          className={isFull ? 'text-amber-400' : 'text-gray-200'}
                          fill="currentColor"
                        />
                        {(isHalf || isHalfPreview) && (
                          <div className={`absolute inset-0 overflow-hidden w-1/2 ${isHalfPreview ? 'animate-pulse' : ''}`}>
                            <StarIcon size={24} className="text-amber-400" fill="currentColor" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {isBreakthrough && (
                    <div className="flex items-center gap-1 ml-1">
                      <span className="text-primary/40 font-black text-[10px]">→</span>
                      <StarIcon size={16} className="text-amber-400 animate-bounce" fill="currentColor" />
                    </div>
                  )}
                </div>

                {/* Progress */}
                <div className="w-full flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tiến trình tích lũy</span>
                    <span className="text-[11px] font-black text-primary">
                      {currentBankPoints.toFixed(1)}
                      {pointsToAdd > 0 && <span className="text-green-500"> +{pointsToAdd.toFixed(1)}</span>}
                      <span className="text-gray-400 font-semibold"> / {neededPoints} PT</span>
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden flex shadow-inner">
                    <div
                      style={{ width: `${progressPct}%` }}
                      className="h-full bg-primary rounded-full transition-all duration-300"
                    />
                    {addedPct > 0 && (
                      <motion.div
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                        style={{ width: `${addedPct}%` }}
                        className="h-full bg-green-400 rounded-full"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* FODDER SELECTION */}
              <div className="flex flex-col gap-1.5">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">
                  Nguyên liệu có sẵn (Cùng số {targetCard.value})
                </p>

                {fodderOptions.length > 0 ? (
                  /* 
                    Dùng grid-cols-3 nhưng mỗi ô nhỏ gọn hơn.
                    Card fodder hiển thị ở scale nhỏ trong vùng cố định.
                  */
                  <div className="grid grid-cols-3 gap-3">
                    {fodderOptions.map(f => {
                      const selected = selectedMaterials[f.key] || 0;
                      return (
                        <div
                          key={f.key}
                          className="flex flex-col items-center bg-white border border-gray-100 rounded-[18px] p-2 shadow-sm hover:border-primary/20 transition-all"
                        >
                          {/* Card thumbnail — fixed height container prevents overflow */}
                          <div className="w-full h-[72px] flex items-center justify-center overflow-hidden">
                            <div className="scale-[0.55] origin-center">
                              <Card id={`fodder-${f.key}`} {...(f as LibraryCard)} isDraggable={false} />
                            </div>
                          </div>

                          {/* Label */}
                          <div className="text-center mt-0.5 mb-2 w-full px-1">

                            <p className="text-[9px] font-black text-primary/70">
                              {f.weight} PT / lá
                            </p>
                          </div>

                          {/* Counter */}
                          <div className="flex items-center justify-between w-full bg-gray-50 rounded-xl px-1.5 py-1 border border-gray-100">
                            <button
                              onClick={() => handleAdjustMaterial(f.key, -1)}
                              disabled={!selected}
                              className="w-4 h-4 flex items-center justify-center rounded-lg bg-white shadow-sm text-primary hover:text-red-500 hover:bg-red-50 transition-all disabled:opacity-25"
                            >
                              <MinusIcon size={12} />
                            </button>
                            <div className="flex flex-col items-center leading-none">
                              <span className="text-sm font-black text-primary">{selected}</span>
                              <span className="text-[8px] text-gray-400 font-semibold">/{f.available}</span>
                            </div>
                            <button
                              onClick={() => handleAdjustMaterial(f.key, 1)}
                              disabled={selected >= f.available}
                              className="w-4 h-4 flex items-center justify-center rounded-lg bg-white shadow-sm text-primary hover:text-green-500 hover:bg-green-50 transition-all disabled:opacity-25"
                            >
                              <PlusIcon size={12} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center bg-gray-50 rounded-[20px] border-2 border-dashed border-gray-200">
                    <p className="text-xs font-semibold text-gray-400 italic">
                      Không tìm thấy thẻ phôi cùng giá trị ({targetCard.value}).
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* ── FOOTER ── always visible, never floating over content */}
            <div className="shrink-0 border-t border-gray-100 bg-white rounded-b-[32px] px-5 py-4 flex items-center justify-between gap-3">
              {/* Stats */}
              <div className="flex items-center gap-5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Chi phí vàng</span>
                  <div className="flex items-center gap-1.5">
                    <CoinsIcon size={14} className="text-amber-500" />
                    <span className={`text-lg font-black leading-none ${coins < cost ? 'text-red-500' : 'text-primary'}`}>
                      {cost.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="w-px h-8 bg-gray-100" />
                <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Tổng EXP nạp</span>
                  <div className="flex items-center gap-1.5">
                    <ZapIcon size={14} className="text-green-500" />
                    <span className="text-lg font-black leading-none text-green-600">
                      +{pointsToAdd.toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>

              {/* CTA */}
              <button
                onClick={() => onConfirm(selectedMaterials, cost, pointsToAdd)}
                disabled={!canConfirm}
                className="px-6 py-3 bg-primary text-white rounded-2xl font-black uppercase tracking-wider text-sm shadow-lg shadow-primary/25 disabled:grayscale disabled:opacity-30 hover:scale-[1.03] active:scale-[0.97] transition-all"
              >
                Tiến hành tế lễ
              </button>
            </div>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EvolutionModal;