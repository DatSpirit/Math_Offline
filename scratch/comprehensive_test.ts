import { ScoringPipeline } from '../src/engine/ScoringPipeline';
import { GameCard } from '../src/types/game';

const pipeline = new ScoringPipeline();

function runTest(name: string, p1Cards: GameCard[], p2Cards: GameCard[], turn = 1) {
  console.log(`\n>>> TEST: ${name}`);
  try {
    const result = pipeline.calculate({
      player1: { cards: p1Cards, poolPoints: 0, activeBonuses: 0 },
      player2: { cards: p2Cards, poolPoints: 0, activeBonuses: 0 },
      turn
    });
    console.log(`Result: P1=${result.player1Score} | P2=${result.player2Score} | Winner=${result.winner}`);
    result.events.forEach(e => console.log(`  [${e.type}] ${e.description}`));
    return result;
  } catch (err) {
    console.error(`  FAILED:`, err);
    throw err;
  }
}

// 1. Test Number Cards & Auto-Sum
runTest("Basic Numbers & Auto-Sum", 
  [{ id: '1', value: '7', type: 'number', rarity: 'normal' }, { id: '2', value: '8', type: 'number', rarity: 'normal' }],
  [{ id: '3', value: '9', type: 'number', rarity: 'normal' }]
);

// 2. Test Multipliers (Rarity impact)
runTest("Multipliers (Normal vs UR)", 
  [{ id: 'n1', value: '5', type: 'number', rarity: 'normal' }, { id: 'm1', value: '*', type: 'operator', rarity: 'ultra' }], // x2.5
  [{ id: 'n2', value: '5', type: 'number', rarity: 'normal' }, { id: 'm2', value: '*', type: 'operator', rarity: 'rare' }]  // x1.5
);

// 3. Test Neutralization (Card 0)
runTest("Neutralization (Gốc Tọa Độ)", 
  [{ id: 'z1', value: '0', type: 'number', rarity: 'ultra' }, { id: 'n1', value: '9', type: 'number', rarity: 'normal' }], // UR Zero disables opponent
  [{ id: 'n2', value: '9', type: 'number', rarity: 'normal' }, { id: 'm2', value: '*', type: 'operator', rarity: 'ultra' }]
);

// 4. Test Card 1 (Số Nguyên Tố - Pool points)
runTest("Card 1 (Pool Points)", 
  [{ id: 'p1', value: '1', type: 'number', rarity: 'ultra' }, { id: 'n1', value: '5', type: 'number', rarity: 'normal' }],
  [{ id: 'n2', value: '5', type: 'number', rarity: 'normal' }]
);

// 5. Test Card 2 (Đối Xứng)
runTest("Card 2 (Đối Xứng - Steal)", 
  [{ id: 's1', value: '2', type: 'number', rarity: 'ultra' }, { id: 'n1', value: '1', type: 'number', rarity: 'normal' }],
  [{ id: 'n2', value: '9', type: 'number', rarity: 'normal' }, { id: 'm2', value: '*', type: 'operator', rarity: 'ultra' }]
);

// 6. Test Card 3 (Tam Hợp - x3 value)
runTest("Card 3 (Tam Hợp)", 
  [{ id: 't1', value: '3', type: 'number', rarity: 'rare' }],
  [{ id: 'n2', value: '3', type: 'number', rarity: 'normal' }]
);

// 7. Test Card 6 (Biến Thiên)
runTest("Card 6 (Biến Thiên)", 
  [{ id: 'v1', value: '6', type: 'number', rarity: 'rare' }],
  [{ id: 'n2', value: '6', type: 'number', rarity: 'normal' }]
);

// 9. Test Card 1 vs Operators (UR)
runTest("Card 1 vs Operators (UR)", 
  [{ id: 'p1', value: '1', type: 'number', rarity: 'ultra' }, { id: 'n1', value: '5', type: 'number', rarity: 'normal' }],
  [{ id: 'n2', value: '5', type: 'number', rarity: 'normal' }, { id: 'm2', value: '*', type: 'operator', rarity: 'rare' }] // Operator should be neutralized
);

// 10. Test Card 7 vs Odd Numbers (UR)
runTest("Card 7 vs Odd Numbers (UR)", 
  [{ id: 'p7', value: '7', type: 'number', rarity: 'ultra' }, { id: 'n1', value: '2', type: 'number', rarity: 'normal' }], // P1 has 7
  [{ id: 'n2', value: '9', type: 'number', rarity: 'normal' }] // P2 has 9 (Odd) -> should be neutralized
);

// 11. Test Card 7 vs 7 Duel
runTest("Card 7 vs 7 Duel (UR vs Rare)", 
  [{ id: 'p7a', value: '7', type: 'number', rarity: 'ultra' }],
  [{ id: 'p7b', value: '7', type: 'number', rarity: 'rare' }] // Rare should be neutralized by Ultra
);

// 12. Test Card 8 (Infinity - Bonus Stacking)
runTest("Card 8 (Infinity - UR)", 
  [{ id: 'n1', value: '10', type: 'number', rarity: 'normal' }, { id: 'inf1', value: '8', type: 'number', rarity: 'ultra' }], // +40% bonus
  [{ id: 'n2', value: '10', type: 'number', rarity: 'normal' }]
);

// 8. Test Level & Stars (Potency impact)
runTest("Level & Stars Potency (Lv.10, 3 Stars)", 
  [{ id: 'n1', value: '10', type: 'number', rarity: 'normal' }, { id: 'm1', value: '*', type: 'operator', rarity: 'ultra', level: 10, stars: 3 }], // x2.5 * (1 + 0.09 + 0.3) = x2.5 * 1.39 = x3.475
  [{ id: 'n2', value: '10', type: 'number', rarity: 'normal' }]
);

// 13. MEGA FINAL BATTLE (Total Chaos)
// Player 1: Level 20, 5 Stars, UR Cards (Infinity, Triple, Multiplier)
// Player 2: Defense focus, Steal focus
runTest("MEGA FINAL BATTLE (Total Chaos)", 
  [
    { id: 'p1_3', value: '3', type: 'number', rarity: 'ultra', level: 20, stars: 5 },  // Triple: val * 3 * 1.69
    { id: 'p1_8', value: '8', type: 'number', rarity: 'ultra', level: 10, stars: 2 }, // Infinity: +40% * 1.29 = +51.6%
    { id: 'p1_m', value: '*', type: 'operator', rarity: 'ultra', level: 5, stars: 1 }, // Mult: x2.5 * 1.14 = x2.85
    { id: 'p1_n', value: '9', type: 'number', rarity: 'normal' }
  ],
  [
    { id: 'p2_0', value: '0', type: 'number', rarity: 'super' },                      // Neutralize P1's card
    { id: 'p2_2', value: '2', type: 'number', rarity: 'ultra', level: 15, stars: 3 }, // Steal 50% * 1.44 = 72%
    { id: 'p2_4', value: '4', type: 'number', rarity: 'rare', level: 10, stars: 2 },  // Defense +25% * 1.29 = +32%
    { id: 'p2_n', value: '10', type: 'number', rarity: 'normal' }
  ]
);

// 14. MULTI-ROUND SIMULATION (Pool Inheritance)
console.log("\n>>> TEST: Multi-Round Pool Simulation");
const round1 = pipeline.calculate({
  player1: { cards: [{ id: 'p1_9', value: '9', type: 'number', rarity: 'ultra' }, { id: 'n1', value: '10', type: 'number', rarity: 'normal' }], poolPoints: 0, activeBonuses: 0 },
  player2: { cards: [{ id: 'n2', value: '5', type: 'number', rarity: 'normal' }], poolPoints: 0, activeBonuses: 0 },
  turn: 1
});

const poolEvent = round1.events.find(e => e.type === 'POOL_TRANSFER' && e.targetPlayer === 'player1');
const poolAmount = poolEvent ? (poolEvent.valueTo || 0) : 0;
console.log(`Round 1: P1 Score=${round1.player1Score}, Pool Stored=${poolAmount}`);

const round2 = pipeline.calculate({
  player1: { cards: [{ id: 'n3', value: '10', type: 'number', rarity: 'normal' }], poolPoints: poolAmount, activeBonuses: 0 },
  player2: { cards: [{ id: 'n4', value: '10', type: 'number', rarity: 'normal' }], poolPoints: 0, activeBonuses: 0 },
  turn: 2
});

const inheritanceEvent = round2.events.find(e => e.type === 'POOL_TRANSFER' && e.description.includes('Nhận'));
if (inheritanceEvent) console.log(`  [INHERITED] ${inheritanceEvent.description}`);

console.log(`Round 2: P1 Score=${round2.player1Score} (Base 10 + Inherited ${poolAmount})`);
if (round2.player1Score >= 10 + poolAmount) {
  console.log("SUCCESS: Pool inheritance verified!");
} else {
  console.log("FAILED: Pool inheritance mismatch!");
}

function runComprehensiveTests() {
  const createCard = (value: string, type: 'number' | 'operator'): GameCard => ({
    id: Math.random().toString(),
    value,
    type,
    rarity: 'normal'
  });

  console.log("\n>>> TEST: Concatenation (17+2)");
  const testConcat1 = pipeline.calculate({
    player1: { cards: [createCard('1', 'number'), createCard('7', 'number'), createCard('+', 'operator'), createCard('2', 'number')], poolPoints: 0, activeBonuses: 0 },
    player2: { cards: [createCard('5', 'number')], poolPoints: 0, activeBonuses: 0 },
    turn: 3
  });
  console.log(`Result: P1=${testConcat1.player1Score} | P2=${testConcat1.player2Score} | Winner=${testConcat1.winner}`);
  testConcat1.events.forEach(e => console.log(`  [${e.type}] ${e.description}`));

  console.log("\n>>> TEST: Concatenation (5+98)");
  const testConcat2 = pipeline.calculate({
    player1: { cards: [createCard('5', 'number'), createCard('+', 'operator'), createCard('9', 'number'), createCard('8', 'number')], poolPoints: 0, activeBonuses: 0 },
    player2: { cards: [createCard('5', 'number')], poolPoints: 0, activeBonuses: 0 },
    turn: 4
  });
  console.log(`Result: P1=${testConcat2.player1Score} | P2=${testConcat2.player2Score} | Winner=${testConcat2.winner}`);
  testConcat2.events.forEach(e => console.log(`  [${e.type}] ${e.description}`));

  console.log("\n>>> TEST: Zeros & Large Concat (900 - 1)");
  const testZeros = pipeline.calculate({
    player1: { cards: [createCard('9', 'number'), createCard('0', 'number'), createCard('0', 'number'), createCard('-', 'operator'), createCard('1', 'number')], poolPoints: 0, activeBonuses: 0 },
    player2: { cards: [createCard('1', 'number')], poolPoints: 0, activeBonuses: 0 },
    turn: 5
  });
  console.log(`Result: P1=${testZeros.player1Score} | P2=${testZeros.player2Score} | Winner=${testZeros.winner}`);

  console.log("\n>>> TEST: Card 6 + Concat (6 + 7 = 12?)");
  const testCard6Concat = pipeline.calculate({
    player1: { cards: [createCard('6', 'number'), createCard('7', 'number')], poolPoints: 0, activeBonuses: 0 },
    player2: { cards: [createCard('1', 'number')], poolPoints: 0, activeBonuses: 0 },
    turn: 2
  });
  console.log(`Result: P1=${testCard6Concat.player1Score} | P2=${testCard6Concat.player2Score}`);
  testCard6Concat.events.forEach(e => console.log(`  [${e.type}] ${e.description}`));

  console.log("\n--- ALL TESTS COMPLETE (ENGINE v2.5 STABLE) ---");
}

runComprehensiveTests();
