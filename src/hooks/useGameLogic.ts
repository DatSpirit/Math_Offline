import { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { useGameStore } from '../store/gameStore';
import { usePlayerStore } from '../store/playerStore';
import { useMathParser } from './useMathParser';
import { useSound } from './useSound';
import { useJuice } from './useJuice';
import { validatePlay } from '../core/game/matchEngine';
import type { GameMode, AIDifficulty, GameCard } from '../types/game';
import { TURN_INFO } from '../types/game';

export const useGameLogic = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const phase = useGameStore(s => s.phase);
  const currentTurn = useGameStore(s => s.currentTurn);
  const timeLeft = useGameStore(s => s.timeLeft);
  const player1Score = useGameStore(s => s.player1Score);
  const player2Score = useGameStore(s => s.player2Score);
  const player1Hand = useGameStore(s => s.player1Hand);
  const player2Hand = useGameStore(s => s.player2Hand);
  const player1Slots = useGameStore(s => s.player1Slots);
  const player2Slots = useGameStore(s => s.player2Slots);
  const history = useGameStore(s => s.history);
  const lastResult = useGameStore(s => s.lastResult);
  const skillMode = useGameStore(s => s.skillMode);
  const hasUsedMulligan = useGameStore(s => s.hasUsedMulligan);
  const hasUsedWildcard = useGameStore(s => s.hasUsedWildcard);
  const mulliganSelection = useGameStore(s => s.mulliganSelection);
  const pendingWildcard = useGameStore(s => s.pendingWildcard);
  const gameMode = useGameStore(s => s.gameMode);
  const activePlayer = useGameStore(s => s.activePlayer);
  const isScreenHidden = useGameStore(s => s.isScreenHidden);
  const isTutorial = useGameStore(s => s.isTutorial);
  const tutorialStep = useGameStore(s => s.tutorialStep);
  const difficulty = useGameStore(s => s.difficulty);
  const isProcessing = useGameStore(s => s.isProcessing);
  const activeEmote = useGameStore(s => s.activeEmote);
  const currentStageId = useGameStore(s => s.currentStageId);

  const startGameStore = useGameStore(s => s.startGame);
  const tickTimer = useGameStore(s => s.tickTimer);
  const submitTurn = useGameStore(s => s.submitTurn);
  const nextTurn = useGameStore(s => s.nextTurn);
  const placeCard = useGameStore(s => s.placeCard);
  const moveCardBetweenSlots = useGameStore(s => s.moveCardBetweenSlots);
  const removeCard = useGameStore(s => s.removeCard);
  const activateMulligan = useGameStore(s => s.activateMulligan);
  const activateWildcard = useGameStore(s => s.activateWildcard);
  const confirmMulligan = useGameStore(s => s.confirmMulligan);
  const confirmWildcard = useGameStore(s => s.confirmWildcard);
  const cancelSkill = useGameStore(s => s.cancelSkill);
  const toggleSkillCard = useGameStore(s => s.toggleSkillCard);
  const surrenderGame = useGameStore(s => s.surrenderGame);
  const playAgain = useGameStore(s => s.playAgain);
  const setScreenHidden = useGameStore(s => s.setScreenHidden);
  const setTutorialStep = useGameStore(s => s.setTutorialStep);
  const setProcessing = useGameStore(s => s.setProcessing);
  const sendEmote = useGameStore(s => s.sendEmote);

  const updateQuestProgress = usePlayerStore(s => s.updateQuestProgress);
  const updateAchievementProgress = usePlayerStore(s => s.updateAchievementProgress);
  const addCoins = usePlayerStore(s => s.addCoins);
  const { playSound, stopSound, fadeOutSound, stopBGM } = useSound();
  const { triggerShake, shakeIntensity } = useJuice();

  const [activePoints, setActivePoints] = useState<{ id: number; pts: number; x: number; y: number }[]>([]);
  const [showParticles, setShowParticles] = useState(false);
  const [inspectedCard, setInspectedCard] = useState<GameCard | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [attackAnimation, setAttackAnimation] = useState<{
    attacker: 'player' | 'ai';
    isCritical: boolean;
    score: number;
    id: number;
  } | null>(null);
  const [showResultModal, setShowResultModal] = useState(false);

  const processedRoundRef = useRef<number>(-1);
  const processedGameOverRef = useRef<boolean>(false);
  const isSubmittingRef = useRef(false);
  
  // Refs for cleanup
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const addTimer = (t: ReturnType<typeof setTimeout>) => {
    timersRef.current.push(t);
  };

  useEffect(() => {
    return () => {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      timersRef.current.forEach(t => clearTimeout(t));
    };
  }, []);

  // Auto-start game based on location state if needed
  useEffect(() => {
    if (phase === 'start_screen' && location.state) {
      const { mode, difficulty: diff, isTutorial: tutorialFlag } = location.state as { mode: GameMode; difficulty?: AIDifficulty; isTutorial?: boolean };
      startGameStore(mode, diff || 'medium', tutorialFlag || false);
      
      // Welcome Emote from AI
      if (mode === 'vs_ai') {
        addTimer(setTimeout(() => sendEmote(2, 'hello'), 1000));
      }
    }
  }, [phase, location.state, startGameStore, sendEmote]);

  useEffect(() => {
    if (phase === 'player1_placing' || phase === 'player2_placing') {
      if (currentTurn === 1) {
        processedRoundRef.current = -1;
        processedGameOverRef.current = false;
      }
      setProcessing(false);
      setTimeout(() => setShowResultModal(false), 0);
    }
  }, [phase, currentTurn, setProcessing]);

  // Handle Round Result Logic (SFX, Points, Quests, Achievements)
  useEffect(() => {
    if (phase === 'round_result' && lastResult && processedRoundRef.current !== currentTurn) {
      processedRoundRef.current = currentTurn;
      setProcessing(true); // Lock UI during results
      setTimeout(() => setShowResultModal(false), 0); // Hide modal initially to show attack effect
      
      // Handle Attack Animation
      if (lastResult.attacker) {
        const winnerScore = lastResult.attacker === 'player' ? lastResult.playerPointsEarned : lastResult.aiPointsEarned;
        const loserScore = lastResult.attacker === 'player' ? lastResult.aiPointsEarned : lastResult.playerPointsEarned;
        
        // Nuclear if score is 3x higher than opponent (min 1 to avoid /0)
        const isNuclear = winnerScore >= Math.max(loserScore, 1) * 3;

        setTimeout(() => {
          setAttackAnimation({
              attacker: lastResult.attacker!,
              isCritical: isNuclear || !!lastResult.isCritical,
              score: winnerScore,
              id: Date.now()
          });
        }, 0);
        
        if (isNuclear) {
            triggerShake(400); // Massive shake for nuclear
            playSound('combo'); 
        } else if (lastResult.isCritical) {
            triggerShake(250);
            playSound('combo');
        } else {
            triggerShake(80);
            playSound('win');
        }
      }

      // Delay showing the result modal - Increased for longer sequence
      addTimer(setTimeout(() => {
        setShowResultModal(true);
      }, 3500));

      if (lastResult.winner === 'player') {
        const points = lastResult.playerPointsEarned;
        
        if (points >= 100) updateAchievementProgress('perfect_round', 1);
        
        addTimer(setTimeout(() => {
            setActivePoints(prev => [...prev, { id: Date.now(), pts: points, x: window.innerWidth / 2, y: window.innerHeight / 2 }]);
        }, 0));
        
        if (points >= 50) updateQuestProgress('q2', 1);

        if (currentTurn === 6) {
          addTimer(setTimeout(() => setShowParticles(true), 0));
          playSound('combo');
        }
      } else if (lastResult.winner === 'ai') {
        playSound('loss');
        // AI Teases
        addTimer(setTimeout(() => sendEmote(2, 'laugh'), 500));
      }

      // Cleanup attack animation after 3.5s
      addTimer(setTimeout(() => setAttackAnimation(null), 3500));
    }
  }, [phase, lastResult, currentTurn, playSound, updateQuestProgress, updateAchievementProgress, triggerShake, setProcessing, sendEmote]);

  // Timer logic
  useEffect(() => {
    if ((phase === 'player1_placing' || phase === 'player2_placing') && !isScreenHidden && timeLeft > 0 && !isTutorial) {
      if (timeLeft <= 5) playSound('timer');
      const timerId = setInterval(() => tickTimer(), 1000);
      return () => clearInterval(timerId);
    } else if ((phase === 'player1_placing' || phase === 'player2_placing') && !isScreenHidden && timeLeft === 0 && !isSubmittingRef.current && !isTutorial) {
      isSubmittingRef.current = true;
      setProcessing(true);
      submitTurn(true);
      addTimer(setTimeout(() => { isSubmittingRef.current = false; }, 2000));
    }
  }, [phase, timeLeft, tickTimer, submitTurn, playSound, isScreenHidden, isTutorial, setProcessing]);

  // Game Over logic
  useEffect(() => {
    if (phase === 'game_over' && !processedGameOverRef.current) {
       processedGameOverRef.current = true;
       setProcessing(false); // Game over, no more locking needed for main flow
       stopBGM();
       stopSound('timer');
       
       updateQuestProgress('q9', 1);
       updateQuestProgress('q5', 1);

       if (player1Score > player2Score) {
          updateQuestProgress('q1', 1);
          if (difficulty === 'hard' && gameMode === 'vs_ai') updateQuestProgress('q10', 1);
          playSound('win', 0.8);
       } else if (player1Score < player2Score) {
          playSound('loss', 0.8);
          if (gameMode === 'vs_ai') sendEmote(2, 'victory');
       }
    }
  }, [phase, player1Score, player2Score, updateQuestProgress, addCoins, playSound, stopBGM, stopSound, difficulty, gameMode, setProcessing, sendEmote]);

  useEffect(() => {
    if (phase === 'round_result') {
      const clearT = setTimeout(() => setInspectedCard(null), 0);
      addTimer(clearT);
      
      const timer = setTimeout(() => {
        fadeOutSound('win', 500);
        fadeOutSound('loss', 500);
        setProcessing(false); // Unlock before moving to next turn
        nextTurn();
      }, 3500);
      
      return () => {
        clearTimeout(timer);
        clearTimeout(clearT);
      };
    }
  }, [phase, nextTurn, fadeOutSound, setInspectedCard, setProcessing]);

  const currentTurnInfo = useMemo(() => TURN_INFO[Math.max(0, Math.min(currentTurn - 1, 5))], [currentTurn]);
  const slotsCount = currentTurnInfo.slotsCount;
  
  const activeSlots = useMemo(() => 
    activePlayer === 1 ? player1Slots.slice(0, slotsCount) : player2Slots.slice(0, slotsCount), 
    [activePlayer, player1Slots, player2Slots, slotsCount]
  );
  
  const activeHand = useMemo(() => 
    activePlayer === 1 ? player1Hand : player2Hand, 
    [activePlayer, player1Hand, player2Hand]
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { 
      activationConstraint: { distance: 8 } 
    })
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    if (isProcessing) return;
    setActiveId(String(event.active.id));
  }, [isProcessing]);

  const activeCardData = useMemo(() => {
    if (!activeId) return undefined;
    let card = activeHand.find(c => c.id === activeId);
    if (!card) {
      card = activeSlots.find((c): c is GameCard => c?.id === activeId);
    }
    return card;
  }, [activeId, activeHand, activeSlots]);

  const handleCardClick = useCallback((cardId: string) => {
    if (isProcessing) return;
    playSound('click');
    if (skillMode !== 'none') {
      toggleSkillCard(cardId);
    } else {
      const card = activeHand.find(c => c.id === cardId) || activeSlots.find((c): c is GameCard => c?.id === cardId);
      if (card) setInspectedCard(card);
    }
  }, [skillMode, toggleSkillCard, playSound, activeHand, activeSlots, isProcessing]);

  const placedCards = useMemo(() => activeSlots.filter(Boolean), [activeSlots]);
  const placedValues = useMemo(() => placedCards.map(c => c!.value), [placedCards]);
  
  const { result: liveResult, error: mathError } = useMathParser(placedValues, currentTurn);
  const { valid: playValid, message: ruleError } = useMemo(() => validatePlay(activeSlots, currentTurn), [activeSlots, currentTurn]);
  
  const handleCardDoubleClick = useCallback((cardId: string) => {
    if (isProcessing) return;
    const firstEmptyIndex = activeSlots.findIndex(slot => slot === null);
    if (firstEmptyIndex !== -1) {
      placeCard(cardId, firstEmptyIndex);
      playSound('place');
    }
  }, [activeSlots, placeCard, playSound, isProcessing]);

  const lastTapRef = useRef<{ id: string; time: number } | null>(null);

  const handleCardInteraction = useCallback((cardId: string) => {
    if (isProcessing) return;
    const now = Date.now();
    const lastTap = lastTapRef.current;

    if (lastTap && lastTap.id === cardId && (now - lastTap.time) < 300) {
      lastTapRef.current = null;
      handleCardDoubleClick(cardId);
    } else {
      lastTapRef.current = { id: cardId, time: now };
      addTimer(setTimeout(() => {
        if (lastTapRef.current?.id === cardId && lastTapRef.current?.time === now) {
          lastTapRef.current = null;
          handleCardClick(cardId);
        }
      }, 300));
    }
  }, [handleCardClick, handleCardDoubleClick, isProcessing]);

  const displayError = placedCards.length === slotsCount ? (playValid ? mathError : ruleError) : mathError;

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    setActiveId(null);
    if (isProcessing) return;
    const { active, over } = event;
    if (!over) return;
    const overId = String(over.id);
    if (overId.startsWith('slot-')) {
      const toIndex = parseInt(overId.split('-')[1]);
      const activeData = active.data.current;
      if (activeData?.sourceSlot !== undefined) {
        moveCardBetweenSlots(activeData.sourceSlot, toIndex);
      } else {
        placeCard(String(active.id), toIndex);
      }
      playSound('place');
    }
  }, [moveCardBetweenSlots, placeCard, playSound, isProcessing]);

  const handleNextStage = useCallback(() => {
    if (gameMode === 'campaign' && currentStageId) {
      const nextId = currentStageId + 1;
      // Check if next stage exists in campaignSlice (stages is in store)
      startGameStore('campaign', 'medium', false);
      useGameStore.getState().setCurrentStage(nextId);
    }
  }, [gameMode, currentStageId, startGameStore]);

  const handleGoToMap = useCallback(() => {
    surrenderGame();
    navigate('/campaign');
  }, [surrenderGame, navigate]);

  const handleSubmit = useCallback(() => {
    if (isProcessing) return;
    setProcessing(true);
    submitTurn();
  }, [isProcessing, setProcessing, submitTurn]);

  return {
    navigate, sensors, handleDragStart, handleDragEnd, handleCardInteraction, handleCardClick, handleCardDoubleClick,
    phase, currentTurn, timeLeft, player1Score, player2Score, activeHand, player1Slots, player2Slots, activeSlots, history, lastResult,
    skillMode, hasUsedMulligan, hasUsedWildcard, mulliganSelection, pendingWildcard, gameMode, activePlayer, isScreenHidden,
    isTutorial, tutorialStep, difficulty, inspectedCard, activeId, activeCardData, isProcessing, activeEmote, attackAnimation, showResultModal,
    startGame: startGameStore, submitTurn: handleSubmit, nextTurn, removeCard, activateMulligan, activateWildcard, confirmMulligan, confirmWildcard, cancelSkill, surrenderGame, playAgain, setScreenHidden, setTutorialStep, setInspectedCard, sendEmote,
    activePoints, showParticles, setActivePoints, setShowParticles, shakeIntensity,
    displayError, liveResult, slotsCount, placedCards, playValid,
    nextStage: handleNextStage, goToMap: handleGoToMap
  };
};
