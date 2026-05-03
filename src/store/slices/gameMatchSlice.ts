import type { GameState } from './gameStoreTypes';
import type { GameCard, GameMode, AIDifficulty, TurnResult } from '../../types/game';
import type { MatchRecord } from '../../types/history.types';
import { TURN_INFO } from '../../types/game';
import { buildDeck, smartDraw, makeCard, HAND_SIZE } from '../../core/game/deckLogic';
import { getAIPlay, computeTurnResult, validatePlay } from '../../core/game/matchEngine';
import type { AbilityContext } from '../../core/game/abilityEngine';
import { usePlayerStore } from '../playerStore';
import { useHistoryStore } from '../historyStore';
import { useAuthStore } from '../authStore';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Capacitor } from '@capacitor/core';

import type { StoreApi } from 'zustand';


export const createGameMatchSlice = (
  set: StoreApi<GameState>['setState'],
  get: () => GameState
) => ({
  isTutorial: false,
  tutorialStep: 0,

  startGame: (mode: GameMode, difficulty: AIDifficulty = 'medium', isTutorial: boolean = false) => {
    const collection = usePlayerStore.getState().collection;
    
    let aiDiff: AIDifficulty = difficulty;
    let theme: string | undefined = undefined;
    let stageId: number | undefined = undefined;

    if (mode === 'campaign') {
      stageId = get().currentStageId || 1;
      const stage = get().stages.find(s => s.id === stageId);
      if (stage) {
        aiDiff = stage.type === 'boss' ? 'boss' : difficulty;
        theme = stage.theme;
      }
    }

    const p1Deck = buildDeck('p', collection, difficulty, mode, theme, stageId);
    const p2Deck = (mode === 'pass_play' && !isTutorial) 
      ? buildDeck('p', collection, difficulty, mode, theme, stageId) 
      : buildDeck('ai', undefined, aiDiff, mode, theme, stageId);
    
    set({
      phase: 'player1_placing',
      gameMode: mode,
      difficulty,
      isTutorial,
      tutorialStep: isTutorial ? 1 : 0,
      activePlayer: 1,
      currentTurn: 1,
      player1Hand: p1Deck.slice(0, HAND_SIZE),
      player1Reserve: p1Deck.slice(HAND_SIZE),
      player2Hand: p2Deck.slice(0, HAND_SIZE),
      player2Reserve: p2Deck.slice(HAND_SIZE),
      player1Score: 0,
      player2Score: 0,
      player1Slots: new Array(6).fill(null),
      player2Slots: new Array(6).fill(null),
      history: [],
      lastResult: null,
      timeLeft: isTutorial ? 999 : 60,
      hasUsedWildcard: false,
      hasUsedMulligan: false,
      skillMode: 'none',
      pendingWildcard: null,
      mulliganSelection: [],
      isScreenHidden: false,
      lastMatchRewards: null,
      usedCards: [],
    });
  },

  submitTurn: (isTimeout?: boolean) => {
    const state = get();
    if (state.phase !== 'player1_placing' && state.phase !== 'player2_placing') return;
    
    const turn = state.currentTurn;
    const slotsCount = TURN_INFO[turn - 1].slotsCount;
    
    const handKey = state.activePlayer === 1 ? 'player1Hand' : 'player2Hand';
    const slotsKey = state.activePlayer === 1 ? 'player1Slots' : 'player2Slots';
    
    let activeSlots = [...state[slotsKey]];
    const hand = [...state[handKey]];

    // --- NEW PRECISE WITHDRAWAL LOGIC ---
    if (isTimeout) {
      let numReq = 0;
      let opReq = 0;
      
      if (turn === 1) { numReq = 1; opReq = 0; }
      else if (turn === 2) { numReq = 2; opReq = 0; }
      else if (turn === 3) { numReq = 2; opReq = 1; }
      else if (turn === 4) { numReq = 3; opReq = 1; }
      else if (turn === 5) { numReq = 3; opReq = 2; }
      else if (turn === 6) { numReq = 4; opReq = 2; }

      const withdrawnCards: GameCard[] = [];

      const consume = (type: 'number' | 'operator') => {
        const slotIdx = activeSlots.findIndex(s => s?.type === type);
        if (slotIdx !== -1) {
          const card = activeSlots[slotIdx]!;
          activeSlots[slotIdx] = null;
          return card;
        }
        const handIdx = hand.findIndex(c => c.type === type);
        if (handIdx !== -1) {
          return hand.splice(handIdx, 1)[0];
        }
        return null;
      };

      for (let i = 0; i < numReq; i++) {
        const c = consume('number');
        if (c) withdrawnCards.push(c);
      }
      for (let i = 0; i < opReq; i++) {
        const c = consume('operator');
        if (c) withdrawnCards.push(c);
      }

      activeSlots = new Array(6).fill(null);
      withdrawnCards.forEach((c, i) => { activeSlots[i] = c; });

      // Update local hand for immediate use in the rest of the function
      set({ [handKey]: hand, [slotsKey]: activeSlots } as Partial<GameState>);
    }

    const { valid } = validatePlay(activeSlots, turn);
    if (!valid && !isTimeout) return;

    // Use placeholder card for engine if somehow slots are empty after timeout (rare)
    const finalSlots = activeSlots.slice(0, slotsCount).map(s => s || makeCard('0', 'number', 'normal', 'timeout'));
    const playedCards = finalSlots.filter(Boolean) as GameCard[];

    if (Capacitor.isNativePlatform()) {
      Haptics.impact({ style: ImpactStyle.Medium });
    }

    if (state.gameMode === 'pass_play' && !state.isTutorial) {
      if (state.activePlayer === 1) {
        const newUsedCards = [...state.usedCards];
        playedCards.forEach(c => {
          if (c.id && !newUsedCards.includes(c.id)) newUsedCards.push(c.id);
        });

        set({
          activePlayer: 2,
          phase: 'player2_placing',
          isScreenHidden: true,
          timeLeft: 60,
          usedCards: newUsedCards,
        });
      } else {
        // Player 2 submitting
        const p1Cards = state.player1Slots.filter(Boolean) as GameCard[];
        const p2Cards = playedCards;
        
        const context: AbilityContext = {
          currentTurn: turn,
          playerCards: p1Cards,
          aiCards: p2Cards,
          playerScore: state.player1Score,
          aiScore: state.player2Score,
          history: state.history
        };

        const result = computeTurnResult(turn, p1Cards, p2Cards, context, { 
          playerTimeout: false, 
          aiTimeout: isTimeout 
        });
        
        const drawCount = turn < 5 ? turn : turn + 1;

        // Use the updated 'hand' variable for Player 2
        const [newP1Hand, newP1Res] = (turn < 6) 
            ? smartDraw(state.player1Hand.filter(c => !p1Cards.some(p => p.id === c.id)), state.player1Reserve, drawCount, turn) 
            : [state.player1Hand.filter(c => !p1Cards.some(p => p.id === c.id)), state.player1Reserve];
        
        const [newP2Hand, newP2Res] = (turn < 6)
            ? smartDraw(hand.filter(c => !p2Cards.some(p => p.id === c.id)), state.player2Reserve, drawCount, turn)
            : [hand.filter(c => !p2Cards.some(p => p.id === c.id)), state.player2Reserve];

        const newPlayer1Score = state.player1Score + result.playerPointsEarned;
        const newPlayer2Score = state.player2Score + result.aiPointsEarned;

        const newUsedCards = [...state.usedCards];
        p2Cards.forEach(c => {
          if (c.id && !newUsedCards.includes(c.id)) newUsedCards.push(c.id);
        });

        set({
          phase: 'round_result',
          player1Hand: newP1Hand,
          player1Reserve: newP1Res,
          player2Hand: newP2Hand,
          player2Reserve: newP2Res,
          player1Score: newPlayer1Score,
          player2Score: newPlayer2Score,
          player1Slots: new Array(6).fill(null),
          player2Slots: new Array(6).fill(null),
          history: [...state.history, result],
          lastResult: result,
          activePlayer: 1,
          usedCards: newUsedCards,
        });

        if (turn === 6) {
          const finalWinner = newPlayer1Score > newPlayer2Score ? 'player' : newPlayer1Score < newPlayer2Score ? 'ai' : 'tie';
          const rewards = usePlayerStore.getState().processMatchResult(finalWinner, newUsedCards);
          set({ lastMatchRewards: rewards });
          useHistoryStore.getState().addMatch(createMatchRecord(state, newPlayer1Score, newPlayer2Score, finalWinner, [...state.history, result]));
        }
      }
    } else {
      // vs AI mode / Campaign mode
      let targetScore = 0;
      let aiDiff: AIDifficulty | 'boss' = state.difficulty;

      if (state.gameMode === 'campaign') {
        const stage = state.stages.find(s => s.id === state.currentStageId);
        if (stage) {
          targetScore = stage.targetScore;
          aiDiff = stage.type === 'boss' ? 'boss' : state.difficulty;
        }
      }

      const aiPlay = state.isTutorial 
        ? state.player2Hand.filter(c => c.type === 'number').sort((a,b) => Number(a.value) - Number(b.value)).slice(0, slotsCount)
        : getAIPlay(state.player2Hand, turn, aiDiff, targetScore);

      const context: AbilityContext = {
        currentTurn: turn,
        playerCards: playedCards,
        aiCards: aiPlay,
        playerScore: state.player1Score,
        aiScore: state.player2Score,
        history: state.history
      };

      const result = computeTurnResult(turn, playedCards, aiPlay, context, { playerTimeout: !!isTimeout });
      
      const drawCount = turn < 5 ? turn : turn + 1;

      // Use the updated 'hand' variable for Player 1
      const [newP1Hand, newP1Res] = (turn < 6) 
          ? smartDraw(hand.filter(c => !playedCards.some(p => p.id === c.id)), state.player1Reserve, drawCount, turn) 
          : [hand.filter(c => !playedCards.some(p => p.id === c.id)), state.player1Reserve];
      
      const [newP2Hand, newP2Res] = (turn < 6)
          ? smartDraw(state.player2Hand.filter(c => !aiPlay.some(a => a.id === c.id)), state.player2Reserve, drawCount, turn)
          : [state.player2Hand.filter(c => !aiPlay.some(a => a.id === c.id)), state.player2Reserve];

      const newPlayer1Score = state.player1Score + result.playerPointsEarned;
      const newPlayer2Score = state.player2Score + result.aiPointsEarned;

      // Update usedCards tracking
      const newUsedCards = [...state.usedCards];
      playedCards.forEach(c => {
         if (c.id && !newUsedCards.includes(c.id)) newUsedCards.push(c.id);
      });

      set({
        phase: 'round_result',
        player1Hand: newP1Hand,
        player1Reserve: newP1Res,
        player2Hand: newP2Hand,
        player2Reserve: newP2Res,
        player1Score: newPlayer1Score,
        player2Score: newPlayer2Score,
        player1Slots: new Array(6).fill(null),
        player2Slots: new Array(6).fill(null),
        history: [...state.history, result],
        lastResult: result,
        usedCards: newUsedCards,
        tutorialStep: state.isTutorial ? state.tutorialStep + 1 : 0
      });

      if (turn === 6) {
        const finalWinner = newPlayer1Score > newPlayer2Score ? 'player' : newPlayer1Score < newPlayer2Score ? 'ai' : 'tie';
        
        if (state.gameMode === 'campaign') {
          // New Star Calculation
          const diff = newPlayer1Score - newPlayer2Score;
          let stars = 0;
          if (finalWinner === 'player') {
            if (diff >= 1000) stars = 3;
            else if (diff >= 500) stars = 2;
            else stars = 1;
          }

          if (stars > 0 && state.currentStageId) {
            const stage = state.stages.find(s => s.id === state.currentStageId);
            const progress = state.progress[state.currentStageId] || { stars: 0 };
            const previousStars = progress.stars;

            if (stage) {
              const res = usePlayerStore.getState().processCampaignResult(
                state.currentStageId, 
                stars, 
                previousStars,
                stage.rewards.gold, 
                stage.rewards.gems, 
                stage.rewards.packType,
                newUsedCards // using the updated list
              );

              state.updateProgress(state.currentStageId, stars, newPlayer1Score);
              
              set({
                lastMatchRewards: {
                  coins: res.coins,
                  gems: res.gems,
                  xp: 100,
                  elo: 0,
                  streak: 0,
                  stars: stars,
                  pack: res.pack,
                  cards: res.cards
                }
              });
            }
          } else {
             set({
                lastMatchRewards: {
                  coins: 0,
                  gems: 0,
                  xp: 10,
                  elo: 0,
                  streak: 0,
                  stars: 0
                }
              });
          }
        } else {
          const rewards = usePlayerStore.getState().processMatchResult(finalWinner, newUsedCards);
          set({ lastMatchRewards: rewards });
        }
        
        if (state.isTutorial) {
            usePlayerStore.getState().completeTutorial();
            usePlayerStore.getState().addCoins(500);
            usePlayerStore.getState().addGems(10);
        }

        useHistoryStore.getState().addMatch(createMatchRecord(state, newPlayer1Score, newPlayer2Score, finalWinner, [...state.history, result]));
      }
    }
  },

  setTutorialStep: (step: number) => set({ tutorialStep: step }),

  nextTurn: () => {
    const state = get();
    if (state.phase !== 'round_result') return; 
    
    if (state.currentTurn >= 6) {
      set({ phase: 'game_over' });
      return;
    }
    set({
      phase: 'player1_placing',
      currentTurn: state.currentTurn + 1,
      player1Slots: new Array(6).fill(null),
      player2Slots: new Array(6).fill(null),
      timeLeft: state.isTutorial ? 999 : 60,
      skillMode: 'none',
      pendingWildcard: null,
      mulliganSelection: [],
      activePlayer: 1,
      isProcessing: false,
    });
  },

  playAgain: () => {
    const state = get();
    get().startGame(state.gameMode, state.difficulty, state.isTutorial);
  },

  tickTimer: () => {
    const state = get();
    if (state.isTutorial) return;
    if (state.phase !== 'player1_placing' && state.phase !== 'player2_placing') return;
    const newTime = state.timeLeft - 1;
    if (newTime < 0) {
      set({ timeLeft: 0 });
    } else {
      set({ timeLeft: newTime });
    }
  },

  surrenderGame: () => {
    set({ phase: 'start_screen' });
  },
});

function createMatchRecord(state: GameState, p1Score: number, p2Score: number, winner: 'player' | 'ai' | 'tie', history: TurnResult[]): MatchRecord {
    return {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        mode: state.gameMode,
        difficulty: state.difficulty,
        player1: {
            name: useAuthStore.getState().user?.name || 'Bạn',
            avatar: useAuthStore.getState().user?.avatar || '👤',
            score: p1Score,
        },
        player2: {
            name: (state.gameMode === 'pass_play' && !state.isTutorial) ? 'Người chơi 2' : 'Máy (AI)',
            avatar: (state.gameMode === 'pass_play' && !state.isTutorial) ? '👤' : '🤖',
            score: p2Score,
            isAI: !(state.gameMode === 'pass_play' && !state.isTutorial),
        },
        winner: winner === 'player' ? 'player1' : winner === 'ai' ? 'player2' : 'tie',
        turns: history,
        durationSeconds: 0,
    };
}
