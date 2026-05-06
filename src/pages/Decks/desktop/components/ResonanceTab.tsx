import React from 'react';
import { PackageIcon, GiftIcon, TargetIcon, StarIcon, AwardIcon, CoinIcon, GemIcon } from '../../../../components/shared/Icons';
import Card from '../../../../components/shared/Card';
import { RESONANCE_COMBOS } from '../../../../data/resonanceData';
import { CARD_METADATA } from '../../../../data/cardMetadata';
import { usePlayerStore } from '../../../../store/playerStore';
import type { LibraryCard } from '../../../../hooks/useDecksLogic';
import type { Rarity, CardType } from '../../../../types/game';

interface ResonanceTabProps {
  handleClaimResonanceReward: (id: string) => void;
}

const rarityOrder: Record<Rarity, number> = { 'normal': 0, 'rare': 1, 'super': 2, 'ultra': 3 };

const ResonanceTab: React.FC<ResonanceTabProps> = ({ handleClaimResonanceReward }) => {
  const collection = usePlayerStore(state => state.collection);
  const resonanceRewardsClaimed = usePlayerStore(state => state.resonanceRewardsClaimed);

  const energyCombos = RESONANCE_COMBOS.filter(c => c.category === 'energy');
  const collectionSets = RESONANCE_COMBOS.filter(c => c.category === 'collection');

  /**
   * Kiểm tra xem người chơi có sở hữu đủ các thẻ yêu cầu cho một Combo hay không.
   * Hỗ trợ cả kiểm tra theo danh sách thẻ cụ thể hoặc kiểm tra theo số lượng phẩm chất (Tam Hoa).
   */
  const checkIsOwned = (combo: typeof RESONANCE_COMBOS[0]) => {
    // Trường hợp "Tam Hoa": Kiểm tra xem có ít nhất 3 lá bất kỳ đạt yêu cầu về phẩm chất
    if (combo.requiredCards.length === 0) {
      return Object.values(collection).filter(c => 
        (c.count > 0) && 
        (combo.requiredRarity ? c.rarity === combo.requiredRarity : true) &&
        (combo.minRarity ? rarityOrder[c.rarity] >= rarityOrder[combo.minRarity] : true)
      ).length >= 3;
    }

    // Trường hợp Combo cụ thể: Tất cả các thẻ trong danh sách phải được sở hữu
    return combo.requiredCards.every((val: string) => 
      Object.values(collection).some(c => 
        c.value === val && 
        (c.count > 0) && 
        (combo.requiredRarity ? c.rarity === combo.requiredRarity : true) &&
        (combo.minRarity ? rarityOrder[c.rarity] >= rarityOrder[combo.minRarity] : true)
      )
    );
  };

  /**
   * Render một lá bài trong danh sách cộng hưởng năng lượng.
   */
  const renderComboCard = (val: string, combo: typeof RESONANCE_COMBOS[0]) => {
    const matchedCard = Object.values(collection).find(c => 
      c.value === val && 
      (c.count > 0) && 
      (combo.requiredRarity ? c.rarity === combo.requiredRarity : true) &&
      (combo.minRarity ? rarityOrder[c.rarity] >= rarityOrder[combo.minRarity] : true)
    ) as LibraryCard | undefined;
    
    const hasCard = !!matchedCard;
    const meta = CARD_METADATA[val] || {};
    
    const cardToRender = {
      value: val,
      type: (['+', '-', '*', '/'].includes(val) ? 'operator' : 'number') as CardType,
      rarity: matchedCard?.rarity || combo.requiredRarity || combo.minRarity || 'normal',
      stars: matchedCard?.stars || 1,
      level: matchedCard?.level || 1,
      ...meta
    };
    
    return (
      <div key={val} className={`relative transition-all duration-500 ${hasCard ? 'scale-105 z-10' : 'opacity-40 grayscale scale-95'}`}>
         <div className={`p-px rounded-[20px] bg-white border-2 transition-all ${hasCard ? 'border-amber-500 shadow-[0_8px_20px_rgba(245,158,11,0.3)]' : 'border-black/10 shadow-sm'}`}>
            <div className="w-[84px] h-[118px] overflow-hidden rounded-[18px]">
              <Card 
                id={val + "_" + combo.id} 
                {...cardToRender}
                isDraggable={false} 
              />
            </div>
         </div>
         {!hasCard && (
           <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
             <span className="text-2xl font-black text-black/10">?</span>
           </div>
         )}
      </div>
    );
  };

  /**
   * Render một ô tròn cho bộ sưu tập phẩm chất.
   */
  const renderCollectionSlot = (val: string | null, isOwned: boolean, rarity: Rarity) => {
    const rarityColor = rarity === 'rare' ? 'from-blue-400 to-indigo-600' : 
                        rarity === 'super' ? 'from-purple-400 to-pink-600' : 
                        rarity === 'ultra' ? 'from-amber-400 to-orange-600' : 'from-gray-400 to-gray-600';

    return (
      <div className={`relative group/slot`}>
        <div className={`size-14 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${isOwned ? `bg-linear-to-br ${rarityColor} border-white shadow-[0_0_20px_rgba(255,255,255,0.4)] scale-110` : 'bg-black/5 border-black/10 shadow-inner'}`}>
          {isOwned ? (
            <span className="text-white font-black text-lg italic">{val}</span>
          ) : (
            <span className="text-black/10 font-black text-xl">?</span>
          )}
        </div>
        
        {isOwned && (
          <div className="absolute inset-0 rounded-full bg-white/30 animate-pulse pointer-events-none"></div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-16 pb-32">
      {/* SECTION 1: CỘNG HƯỞNG NĂNG LƯỢNG */}
      <section className="space-y-10">
        <div className="flex items-center gap-4 mb-8 ml-2">
          <div className="size-10 bg-primary/10 rounded-2xl flex items-center justify-center border-2 border-primary/20">
            <TargetIcon size={20} className="text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-black text-primary uppercase italic tracking-tight">Cộng hưởng năng lượng</h3>
            <p className="text-[10px] font-bold text-primary/40 uppercase tracking-[0.3em]">Kết hợp thẻ bài kích hoạt sức mạnh</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {energyCombos.map(combo => {
            const isOwned = checkIsOwned(combo);
            const isClaimed = resonanceRewardsClaimed.includes(combo.id);
            const canClaim = isOwned && !isClaimed;

            return (
              <div 
                key={combo.id} 
                className={`group relative bg-white p-8 rounded-[48px] border-2 transition-all duration-500 flex flex-col gap-6 ${
                  isOwned 
                    ? combo.difficulty === 'very_hard' 
                      ? 'border-red-600 shadow-[0_20px_50px_rgba(220,38,38,0.2)]' 
                      : combo.difficulty === 'hard'
                        ? 'border-orange-500 shadow-[0_20px_40px_rgba(249,115,22,0.15)]'
                        : 'border-black shadow-[0_20px_40px_rgba(0,0,0,0.1)]' 
                    : 'border-black/5 bg-black/2 opacity-70'
                }`}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                      <div className={`size-12 rounded-2xl flex items-center justify-center border-2 transition-all ${
                        isOwned 
                          ? combo.difficulty === 'very_hard' ? 'bg-red-600 border-black text-white' : combo.difficulty === 'hard' ? 'bg-orange-500 border-black text-white' : 'bg-primary border-black text-white'
                          : 'bg-black/5 border-black/5 text-black/20'
                      }`}>
                        <PackageIcon size={20} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xl font-black text-primary uppercase italic tracking-tighter leading-none">{combo.name}</h4>
                          <span className={`text-[8px] font-black px-2 py-0.5 rounded-full border border-black/10 uppercase tracking-widest ${
                            combo.difficulty === 'very_hard' ? 'bg-red-100 text-red-600' : combo.difficulty === 'hard' ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500'
                          }`}>
                            {combo.difficulty.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-[10px] font-bold text-primary/30 uppercase mt-1">{combo.description}</p>
                      </div>
                  </div>
                  {isClaimed && (
                    <div className="px-4 py-2 bg-green-500 text-white rounded-2xl border-2 border-black shadow-[4px_4px_0_rgba(0,0,0,1)] -rotate-3">
                      <span className="text-[10px] font-black uppercase italic">Hoàn tất</span>
                    </div>
                  )}
                </div>

                <div className="bg-primary/3 p-6 rounded-[36px] border border-black/5 relative overflow-hidden">
                  <div className="flex flex-wrap gap-5 items-center justify-center py-4">
                    {combo.requiredCards.map(val => renderComboCard(val, combo))}
                  </div>

                  <div className="flex items-center justify-between mt-6 pt-6 border-t-2 border-dashed border-black/5">
                      <div className="flex gap-6">
                        <div className="flex flex-col">
                            <span className="text-[9px] font-black text-primary/30 uppercase">Tiền thưởng</span>
                             <span className="text-sm font-black text-primary flex items-center gap-1">
                               {combo.rewards.coins.toLocaleString()} 
                               <CoinIcon size={14} className="text-amber-600" />
                             </span>
                         </div>
                         <div className="flex flex-col">
                             <span className="text-[9px] font-black text-primary/30 uppercase">Kim cương</span>
                             <span className="text-sm font-black text-primary flex items-center gap-1">
                               {combo.rewards.gems} 
                               <GemIcon size={14} className="text-blue-500" />
                             </span>
                         </div>
                      </div>

                      {canClaim && (
                        <div className="relative">
                          <button 
                              onClick={() => handleClaimResonanceReward(combo.id)}
                              className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-3 rounded-2xl font-black uppercase text-xs shadow-[0_6px_0_rgba(0,0,0,1)] active:shadow-none hover:translate-y-0.5 active:translate-y-1.5 transition-all flex items-center gap-3 border-2 border-black"
                          >
                              <GiftIcon size={16} />
                              Nhận Thưởng
                          </button>
                          <div className="absolute -top-1.5 -right-1.5 size-4 bg-red-600 rounded-full border-2 border-white shadow-sm z-20" />
                        </div>
                      )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: BỘ SƯU TẬP PHẨM CHẤT */}
      <section className="space-y-10">
        <div className="flex items-center gap-4 mb-8 ml-2">
          <div className="size-10 bg-amber-500/10 rounded-2xl flex items-center justify-center border-2 border-amber-500/20">
            <StarIcon size={20} className="text-amber-600" />
          </div>
          <div>
            <h3 className="text-xl font-black text-primary uppercase italic tracking-tight">Bộ sưu tập phẩm chất</h3>
            <p className="text-[10px] font-bold text-primary/40 uppercase tracking-[0.3em]">Sưu tầm các loại thẻ quý hiếm</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-8">
          {collectionSets.map(set => {
            const isOwned = checkIsOwned(set);
            const isClaimed = resonanceRewardsClaimed.includes(set.id);
            const canClaim = isOwned && !isClaimed;

            // Logic determine which cards to show as slots
            const slotsToRender = set.requiredCards.length > 0 
              ? set.requiredCards 
              : ['?', '?', '?']; // Tam hoa fallback

            return (
              <div 
                key={set.id} 
                className={`group relative bg-white p-8 rounded-[40px] border-2 transition-all flex flex-col gap-6 ${
                  isOwned 
                    ? set.difficulty === 'very_hard'
                      ? 'border-red-600 shadow-[0_15px_40px_rgba(220,38,38,0.15)]'
                      : set.difficulty === 'hard'
                        ? 'border-orange-500 shadow-[0_15px_30px_rgba(249,115,22,0.1)]'
                        : 'border-black shadow-[0_15px_30px_rgba(0,0,0,0.1)]'
                    : 'border-black/5 opacity-60 bg-black/1'
                }`}
              >
                <div className="flex justify-between items-start relative z-10">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-lg font-black text-primary uppercase italic leading-none tracking-tight">{set.name}</h4>
                      <span className={`text-[7px] font-black px-1.5 py-0.5 rounded-full border border-black/10 uppercase tracking-widest ${
                        set.difficulty === 'very_hard' ? 'bg-red-100 text-red-600' : set.difficulty === 'hard' ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {set.difficulty.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-[9px] font-bold text-primary/30 uppercase tracking-widest">{set.description}</p>
                  </div>
                  {isClaimed && (
                    <div className="size-8 bg-green-500 text-white rounded-full flex items-center justify-center border-2 border-black shadow-[2px_2px_0_rgba(0,0,0,1)]">
                      <AwardIcon size={14} />
                    </div>
                  )}
                </div>

                <div className="bg-primary/3 p-6 rounded-[32px] border border-black/5 flex flex-wrap gap-4 items-center justify-center min-h-[100px] relative overflow-hidden">
                  {slotsToRender.map((val, idx) => {
                    const rarity = set.requiredRarity || set.minRarity || 'rare';
                    const hasThisCard = val !== '?' && Object.values(collection).some(c => 
                      c.value === val && (c.count > 0) && 
                      (set.requiredRarity ? c.rarity === set.requiredRarity : true) &&
                      (set.minRarity ? rarityOrder[c.rarity] >= rarityOrder[set.minRarity] : true)
                    );
                    
                    // For "Tam Hoa" (no specific cards), we check total count
                    const totalTargetOwned = Object.values(collection).filter(c => 
                      (c.count > 0) && 
                      (set.requiredRarity ? c.rarity === set.requiredRarity : true) &&
                      (set.minRarity ? rarityOrder[c.rarity] >= rarityOrder[set.minRarity] : true)
                    ).length;

                    const isSlotGlowing = val === '?' ? idx < totalTargetOwned : hasThisCard;

                    return (
                      <React.Fragment key={idx}>
                        {renderCollectionSlot(val === '?' ? null : val, isSlotGlowing, rarity)}
                      </React.Fragment>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between mt-auto bg-primary/3 p-5 rounded-2xl border border-black/5 relative z-10">
                  <div className="flex flex-col">
                    <span className="text-[8px] font-black text-primary/30 uppercase mb-1">Thưởng bộ</span>
                    <div className="flex gap-3">
                      {set.rewards.coins > 0 && (
                        <span className="text-xs font-black italic text-primary flex items-center gap-1">
                          {set.rewards.coins.toLocaleString()} 
                          <CoinIcon size={12} className="text-amber-600" />
                        </span>
                      )}
                      {set.rewards.gems > 0 && (
                        <span className="text-xs font-black italic text-primary flex items-center gap-1">
                          {set.rewards.gems} 
                          <GemIcon size={12} className="text-sky-500" />
                        </span>
                      )}
                    </div>
                  </div>

                  {canClaim && (
                    <div className="relative">
                      <button 
                        onClick={() => handleClaimResonanceReward(set.id)}
                        className="bg-amber-500 text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase shadow-[0_4px_0_rgba(0,0,0,1)] border-2 border-black hover:translate-y-0.5 active:translate-y-1 transition-all"
                      >
                        Nhận
                      </button>
                      <div className="absolute -top-1 -right-1 size-3.5 bg-red-600 rounded-full border-2 border-white shadow-sm z-20" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default ResonanceTab;
