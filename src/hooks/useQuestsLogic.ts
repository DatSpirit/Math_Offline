import { useState, useEffect } from 'react';
import { usePlayerStore } from '../store/playerStore';

export const useQuestsLogic = () => {
  const { activeQuests, claimQuestReward, lastQuestReset } = usePlayerStore();
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      const lastReset = new Date(lastQuestReset);
      const nextReset = new Date(lastReset.getTime() + 24 * 60 * 60 * 1000);
      const now = new Date();
      const diff = nextReset.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft('Đang làm mới...');
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [lastQuestReset]);

  const handleClaim = (id: string, title: string) => {
    const result = claimQuestReward(id);
    if (result.success) {
      alert(`🎉 Chúc mừng! Bạn đã nhận ${result.reward.toLocaleString()} vàng từ nhiệm vụ "${title}".`);
    }
  };

  return {
    quests: activeQuests,
    timeLeft,
    handleClaim
  };
};
