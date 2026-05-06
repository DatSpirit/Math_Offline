
import { ScoringPipeline } from '../src/engine/ScoringPipeline';
import { GameCard } from '../src/types/game';

// Giả lập thẻ bài hợp lệ (Infix: 7 + 8)
const p1Cards: GameCard[] = [
  { id: 'c1', value: '7', type: 'number', rarity: 'normal' },
  { id: 'op1', value: '+', type: 'operator', rarity: 'normal' },
  { id: 'c2', value: '8', type: 'number', rarity: 'normal' },
  { id: 'c3', value: '*', type: 'operator', rarity: 'ultra' } // Multiplier x2.5
];

const p2Cards: GameCard[] = [
  { id: 'c4', value: '5', type: 'number', rarity: 'normal' },
  { id: 'op2', value: '+', type: 'operator', rarity: 'normal' },
  { id: 'c5', value: '6', type: 'number', rarity: 'normal' },
  { id: 'c6', value: '4', type: 'number', rarity: 'super' } // Defense: +25% total
];

const pipeline = new ScoringPipeline();
const result = pipeline.calculate({
  player1: {
    cards: p1Cards,
    poolPoints: 0,
    activeBonuses: 0
  },
  player2: {
    cards: p2Cards,
    poolPoints: 0,
    activeBonuses: 0
  },
  turn: 1
});

console.log('--- TEST MATCH RESULTS ---');
console.log('PLAYER 1:');
console.log(`- Base Value: ${result.player1Details.baseValue} (7 + 8 = 15)`);
console.log(`- Logic Score: ${result.player1Details.logicScore} (15 * 2.5 = 37.5 -> 37)`);
console.log(`- Bonus Score: ${result.player1Details.bonusScore}`);
console.log(`- Total: ${result.player1Score}`);

console.log('\nPLAYER 2:');
console.log(`- Base Value: ${result.player2Details.baseValue} (5 + 6 = 11)`);
console.log(`- Logic Score: ${result.player2Details.logicScore} (11 * 1.0 = 11)`);
console.log(`- Bonus Score: ${result.player2Details.bonusScore} (11 * 0.25 = 2.75 -> 2)`);
console.log(`- Total: ${result.player2Score}`);

console.log('\nEVENTS:');
result.events.forEach(e => {
  console.log(`[${e.type}] ${e.description} (Priority: ${e.priority})`);
});
