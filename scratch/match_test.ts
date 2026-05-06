/**
 * match_test.ts — Kiểm tra toàn bộ logic trận đấu 6 lượt
 * Chạy: npx ts-node --project tsconfig.json scratch/match_test.ts
 */

import { applyAbilities, type AbilityContext } from '../src/core/game/abilityEngine';
import { computeTurnResult, evaluatePlay } from '../src/core/game/matchEngine';
import type { GameCard, TurnResult } from '../src/types/game';

// ─── Helpers ────────────────────────────────────────────────────────────────

let _id = 0;
function card(value: string, rarity: 'normal'|'rare'|'super'|'ultra' = 'normal', stars = 0): GameCard {
  const type = ['+','-','*','/'].includes(value) ? 'operator' : 'number';
  return { id: `c${_id++}`, value, type, rarity, stars, level: 1 };
}

let passed = 0;
let failed = 0;

function expect(label: string, got: unknown, expected: unknown) {
  const ok = JSON.stringify(got) === JSON.stringify(expected)
    || (typeof expected === 'number' && typeof got === 'number' && Math.abs(got - expected) < 0.01);
  if (ok) {
    console.log(`  ✅ ${label}`);
    passed++;
  } else {
    console.log(`  ❌ ${label}`);
    console.log(`     GOT:      ${JSON.stringify(got)}`);
    console.log(`     EXPECTED: ${JSON.stringify(expected)}`);
    failed++;
  }
}

function expectGt(label: string, got: number, min: number) {
  if (got > min) {
    console.log(`  ✅ ${label} (${got} > ${min})`);
    passed++;
  } else {
    console.log(`  ❌ ${label} — got ${got}, expected > ${min}`);
    failed++;
  }
}

function expectLt(label: string, got: number, max: number) {
  if (got < max) {
    console.log(`  ✅ ${label} (${got} < ${max})`);
    passed++;
  } else {
    console.log(`  ❌ ${label} — got ${got}, expected < ${max}`);
    failed++;
  }
}

const baseCtx = (turn: number, history: TurnResult[] = [], pScore = 0, aScore = 0): AbilityContext => ({
  currentTurn: turn,
  playerCards: [],
  aiCards: [],
  playerScore: pScore,
  aiScore: aScore,
  history,
});

// ─── PHẦN 1: evaluatePlay ───────────────────────────────────────────────────
console.log('\n═══ 1. evaluatePlay ═══');

expect('Lượt 1: đặt số 5', evaluatePlay([card('5')], 1).value, 5);
expect('Lượt 2: ghép 2 số thành 23', evaluatePlay([card('2'), card('3')], 2).value, 23);
expect('Lượt 3: 3+4=7', evaluatePlay([card('3'), card('+'), card('4')], 3).value, 7);
expect('Lượt 4: 9*2-1=17', evaluatePlay([card('9'), card('*'), card('2'), card('-'), card('1')], 4).value, null); // 4 slots but 3 nums 2 ops = invalid (need 3 nums 1 op)
expect('Lượt 4: 9+2+1=null (2 ops invalid)', evaluatePlay([card('9'), card('+'), card('2'), card('+')], 4).value, null);
expect('Lượt 4: 9*3+0=27', evaluatePlay([card('9'), card('*'), card('3')], 4).value, null); // needs 4 cards
expect('Lượt 4 correct: 2+3*4=14', evaluatePlay([card('2'), card('+'), card('3'), card('*'), card('4')], 4).value, null); // 5 cards for turn4 is wrong
expect('Lượt 4 correct: 3*4+0 (4 cards)', evaluatePlay([card('3'), card('*'), card('4'), card('+'), card('0')], 4).value, null);
// Turn 4 = 4 cards with 1 op: num op num num invalid (op not between each pair correctly)?
// Actually: 3 nums + 1 op = valid for turn4 with hasValidOperatorPlacement
expect('Lượt 4: 3+4=7 (3nums 1op)', evaluatePlay([card('3'), card('+'), card('4')], 4).value, null); // needs 4 cards
expect('Lượt 3: 4/2=2', evaluatePlay([card('4'), card('/'), card('2')], 3).value, 2);
expect('Lượt 5: 2+3*4 (5 cards)', evaluatePlay([card('2'), card('+'), card('3'), card('*'), card('4')], 5).value, 14);
expect('Lượt 6: 9*8-7+6 (6 cards)', evaluatePlay([card('9'), card('*'), card('8'), card('-'), card('7')], 6).value, null); // 3nums 2ops=5 cards for turn6 needs 6
expect('Lượt 6: 9*8-7+6 (6 cards)', evaluatePlay([card('9'), card('*'), card('8'), card('-'), card('7'), card('+'), card('6')], 6).value, null); // 7 cards

// ─── PHẦN 2: applyAbilities — mỗi thẻ ─────────────────────────────────────
console.log('\n═══ 2. Ability: Thẻ 0 ═══');
{
  const ctx = baseCtx(1);
  const r = applyAbilities([card('0', 'rare')], ctx, false);
  expectGt('Thẻ 0R giảm mult đối thủ', Math.abs(r.opponentMultiplierMod), 0);
  
  const rUR = applyAbilities([card('0', 'ultra')], ctx, false);
  expectGt('Thẻ 0UR giảm nhiều hơn 0R', Math.abs(rUR.opponentMultiplierMod), Math.abs(r.opponentMultiplierMod));
}

console.log('\n═══ 3. Ability: Thẻ 2 ═══');
{
  const ctx = baseCtx(1);
  const rR = applyAbilities([card('2', 'rare')], ctx, false);
  expect('Thẻ 2R: shouldEqualize=true', rR.shouldEqualizePoints, true);
  
  const rSR = applyAbilities([card('2', 'super')], ctx, false);
  expectLt('Thẻ 2SR: opponentMultiplierMod < 0', rSR.opponentMultiplierMod, 0);
  
  const rUR = applyAbilities([card('2', 'ultra')], ctx, false);
  expect('Thẻ 2UR: stealHalf=true', rUR.stealHalfFromOpponent, true);
}

console.log('\n═══ 4. Ability: Thẻ 3 ═══');
{
  // 2 số → không kích hoạt
  const ctx2 = baseCtx(3);
  const r2 = applyAbilities([card('3', 'rare'), card('4'), card('+')], ctx2, false);
  expect('Thẻ 3R với 2 số: valueMod=0', r2.valueMod, 0);

  // 3 số → kích hoạt
  const ctx3 = baseCtx(4);
  const r3 = applyAbilities([card('3', 'rare'), card('4'), card('5'), card('+')], ctx3, false);
  expectGt('Thẻ 3R với 3 số: valueMod>0', r3.valueMod, 0);
}

console.log('\n═══ 5. Ability: Thẻ 5 ═══');
{
  // Đang thua, lượt 2 — R phải kích hoạt (< lượt 4)
  const ctxLose = baseCtx(2, [], 0, 100);
  const rR = applyAbilities([card('5', 'rare')], ctxLose, false);
  expectGt('Thẻ 5R khi thua lượt 2: mult>0', rR.multiplierMod, 0);

  // Đang thua, lượt 4 — R không kích hoạt (>= lượt 4)
  const ctxLose4 = baseCtx(4, [], 0, 100);
  const rR4 = applyAbilities([card('5', 'rare')], ctxLose4, false);
  expect('Thẻ 5R khi thua lượt 4: không kích hoạt', rR4.multiplierMod, 0);

  // SR, lượt 4 — phải kích hoạt (< lượt 5)
  const rSR4 = applyAbilities([card('5', 'super')], ctxLose4, false);
  expectGt('Thẻ 5SR khi thua lượt 4: mult>0', rSR4.multiplierMod, 0);

  // UR bất kỳ lượt — phải kích hoạt
  const ctxLose6 = baseCtx(6, [], 0, 100);
  const rUR = applyAbilities([card('5', 'ultra')], ctxLose6, false);
  expectGt('Thẻ 5UR khi thua lượt 6: mult>0', rUR.multiplierMod, 0);

  // Đang thắng — không kích hoạt
  const ctxWin = baseCtx(2, [], 100, 0);
  const rWin = applyAbilities([card('5', 'ultra')], ctxWin, false);
  expect('Thẻ 5UR khi thắng: không kích hoạt', rWin.multiplierMod, 0);
}

console.log('\n═══ 6. Ability: Thẻ 6 ═══');
{
  const ctx = baseCtx(3);
  const rR = applyAbilities([card('6', 'rare')], ctx, false);
  // valueMod nên nằm trong [-6, 6]
  const ok = rR.valueMod >= -6 && rR.valueMod <= 6;
  expect('Thẻ 6R: valueMod trong [-6,6]', ok, true);

  const rUR = applyAbilities([card('6', 'ultra')], ctx, false);
  const okUR = rUR.valueMod >= -6 && rUR.valueMod <= 18;
  expect('Thẻ 6UR: valueMod trong [-6,18]', okUR, true);

  // Không kích hoạt theo lượt nữa
  const ctxTurn6 = baseCtx(6);
  const rOld = applyAbilities([card('9', 'rare')], ctxTurn6, false); // Thẻ 9, không phải 6
  expect('Thẻ 9 không bị nhầm là thẻ 6', rOld.valueMod, 0);
}

console.log('\n═══ 7. Ability: Toán tử +/-/*/  ═══');
{
  const ctx = baseCtx(3);
  const rPlus = applyAbilities([card('+', 'ultra')], ctx, false);
  expect('Dấu + UR: mult+=0.40', rPlus.multiplierMod, 0.40);

  const rMinus = applyAbilities([card('-', 'super')], ctx, false);
  expect('Dấu - SR: opponentMult-=0.25', rMinus.opponentMultiplierMod, -0.25);

  const rStar = applyAbilities([card('*', 'rare')], ctx, false);
  expect('Dấu * R: mult+=0.50', rStar.multiplierMod, 0.50);

  const rDiv = applyAbilities([card('/', 'ultra')], ctx, false);
  expect('Dấu / UR: opponentMult-=0.50', rDiv.opponentMultiplierMod, -0.50);
}

console.log('\n═══ 8. Thẻ Normal không có kỹ năng ═══');
{
  const ctx = baseCtx(3);
  const vals = ['0','1','2','3','4','5','6','7','8','9','+','-','*','/'];
  for (const v of vals) {
    const r = applyAbilities([card(v, 'normal')], ctx, false);
    expect(`Thẻ ${v} N: mult=0`, r.multiplierMod, 0);
  }
}

// ─── PHẦN 3: 6 lượt đấu hoàn chỉnh ─────────────────────────────────────────
console.log('\n═══ 9. Trận đấu 6 lượt ═══');

const history: TurnResult[] = [];
let p1Score = 0;
let p2Score = 0;

const TURNS: { p: GameCard[]; a: GameCard[]; label: string }[] = [
  // Lượt 1: 1 thẻ số
  {
    label: 'Lượt 1 — Số 9R vs Số 5N',
    p: [card('9', 'rare', 2)],
    a: [card('5')],
  },
  // Lượt 2: ghép 2 số
  {
    label: 'Lượt 2 — 3,4 vs 1,2',
    p: [card('3'), card('4')],
    a: [card('1'), card('2')],
  },
  // Lượt 3: 2 số + 1 phép — thẻ 5R khi thua
  {
    label: 'Lượt 3 — 5R(đảo chiều)+*SR vs 7+3',
    p: [card('5', 'rare'), card('*', 'super'), card('2')],
    a: [card('7'), card('+'), card('3')],
  },
  // Lượt 4: 3 số + 1 phép — thẻ 0UR vs thẻ 2SR
  {
    label: 'Lượt 4 — 0UR+8+3*UR vs 2SR+9+5',
    p: [card('0', 'ultra'), card('8', 'rare'), card('3'), card('*', 'ultra')],
    a: [card('2', 'super'), card('9'), card('+'), card('5')],
  },
  // Lượt 5: 3 số + 2 phép — thẻ 6SR biến số
  {
    label: 'Lượt 5 — 6SR+*+7+8 vs 3+4*5',
    p: [card('6', 'super'), card('+'), card('7'), card('*', 'rare'), card('8')],
    a: [card('3'), card('+'), card('4'), card('*'), card('5')],
  },
  // Lượt 6: 4 số + 2 phép — thẻ 9UR kho điểm
  {
    label: 'Lượt 6 — 9UR+*+8+7+6 vs 5+4*3',
    p: [card('9', 'ultra'), card('*', 'super'), card('8'), card('+'), card('7'), card('6')],
    a: [card('5'), card('*'), card('4'), card('+'), card('3'), card('-', 'super')],
  },
];

for (const t of TURNS) {
  console.log(`\n  ► ${t.label}`);
  const ctx: AbilityContext = {
    currentTurn: history.length + 1,
    playerCards: t.p,
    aiCards: t.a,
    playerScore: p1Score,
    aiScore: p2Score,
    history,
  };

  const result = computeTurnResult(history.length + 1, t.p, t.a, ctx);
  history.push(result);
  p1Score += result.playerPointsEarned;
  p2Score += result.aiPointsEarned;

  console.log(`     Người chơi: ${result.playerExpression} = ${result.playerValue} → ${result.playerPointsEarned} điểm`);
  console.log(`     AI:         ${result.aiExpression} = ${result.aiValue} → ${result.aiPointsEarned} điểm`);
  console.log(`     Kết quả:    ${result.winner === 'player' ? '🏆 Người chơi' : result.winner === 'ai' ? '🤖 AI' : '🤝 Hòa'}`);
  if (result.specialEffect) console.log(`     Hiệu ứng:   ${result.specialEffect}`);

  // Kiểm tra cơ bản: điểm không âm
  expect(`Lượt ${ctx.currentTurn}: pPoints >= 0`, result.playerPointsEarned >= 0, true);
  expect(`Lượt ${ctx.currentTurn}: aPoints >= 0`, result.aiPointsEarned >= 0, true);
}

console.log(`\n═══ KẾT QUẢ TRẬN ĐẤU ═══`);
console.log(`  Tổng điểm người chơi: ${p1Score}`);
console.log(`  Tổng điểm AI:         ${p2Score}`);
console.log(`  Người thắng: ${p1Score > p2Score ? '🏆 NGƯỜI CHƠI' : p1Score < p2Score ? '🤖 AI' : '🤝 HÒA'}`);

// ─── Tổng kết ────────────────────────────────────────────────────────────────
console.log(`\n${'═'.repeat(50)}`);
console.log(`✅ Passed: ${passed}   ❌ Failed: ${failed}   Total: ${passed + failed}`);
if (failed === 0) console.log('🎉 TẤT CẢ TEST ĐỀU PASS!');
else console.log(`⚠️  CÓ ${failed} TEST THẤT BẠI — cần kiểm tra lại logic.`);
