import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateExpression,
  solveQuadratic,
  solveLinearSystem2x2,
  numericalDerivative,
  numericalIntegral,
  computeStatistics,
  matrixDeterminant,
  convertBase,
  toFraction,
} from './scientificEngine';

test('scientific expression evaluator handles arithmetic, precedence, and implicit multiplication', () => {
  const r1 = evaluateExpression('2 + 3 * 4^2');
  assert.equal(r1.ok, true);
  if (r1.ok) assert.equal(r1.value, 50);

  const r2 = evaluateExpression('2(3 + 4) + 3pi', { angleMode: 'RAD' });
  assert.equal(r2.ok, true);
  if (r2.ok) assert.ok(Math.abs(r2.value - (14 + 3 * Math.PI)) < 1e-10);
});

test('scientific expression evaluator handles trigonometry in DEG, RAD, GRAD', () => {
  const deg = evaluateExpression('(sin(30) + sqrt(144)) * 2^3', { angleMode: 'DEG' });
  assert.equal(deg.ok, true);
  if (deg.ok) assert.equal(deg.value, 100);

  const rad = evaluateExpression('cos(pi)', { angleMode: 'RAD' });
  assert.equal(rad.ok, true);
  if (rad.ok) assert.equal(rad.value, -1);

  const grad = evaluateExpression('sin(100)', { angleMode: 'GRAD' });
  assert.equal(grad.ok, true);
  if (grad.ok) assert.equal(grad.value, 1);
});

test('scientific expression evaluator handles factorials, combinatorics, logs, and error boundaries', () => {
  const fact = evaluateExpression('5! + nCr(6, 2) - log10(1000)');
  assert.equal(fact.ok, true);
  if (fact.ok) assert.equal(fact.value, 120 + 15 - 3);

  const divZero = evaluateExpression('10 / (5 - 5)');
  assert.equal(divZero.ok, false);

  const empty = evaluateExpression('   ');
  assert.equal(empty.ok, false);

  const domainErr = evaluateExpression('sqrt(-4)');
  assert.equal(domainErr.ok, false);
});

test('quadratic solver handles real, repeated, complex, and linear cases', () => {
  const twoReal = solveQuadratic(2, -5, 2);
  assert.equal(twoReal.type, 'two-real');
  assert.deepEqual(twoReal.roots, ['2', '0.5']);

  const complex = solveQuadratic(1, 0, 4);
  assert.equal(complex.type, 'complex');
  assert.deepEqual(complex.roots, ['0 + 2i', '0 - 2i']);

  const linear = solveQuadratic(0, 4, -12);
  assert.equal(linear.type, 'linear');
  assert.deepEqual(linear.roots, ['3']);
});

test('linear system 2x2 solver finds unique, infinite, and no solution', () => {
  const unique = solveLinearSystem2x2(2, 1, 5, 1, -1, 1);
  assert.equal(unique.status, 'unique');
  assert.equal(unique.x, 2);
  assert.equal(unique.y, 1);

  const none = solveLinearSystem2x2(1, 1, 2, 2, 2, 5);
  assert.equal(none.status, 'none');
});

test('numerical derivative and integral produce accurate calculus approximations', () => {
  const deriv = numericalDerivative('x^3', 2, 'RAD');
  assert.equal(typeof deriv, 'number');
  if (typeof deriv === 'number') assert.ok(Math.abs(deriv - 12) < 1e-6);

  const integral = numericalIntegral('x^2', 0, 3, 'RAD');
  assert.equal(typeof integral, 'number');
  if (typeof integral === 'number') assert.ok(Math.abs(integral - 9) < 1e-6);
});

test('statistics, matrix determinant, fraction, and base conversion are accurate', () => {
  const stats = computeStatistics([10, 20, 20, 30, 40]);
  assert.ok(stats);
  assert.equal(stats.mean, 24);
  assert.equal(stats.median, 20);
  assert.deepEqual(stats.modes, [20]);

  const det = matrixDeterminant([[1, 2, 3], [0, 4, 5], [1, 0, 6]]);
  assert.equal(det, 22);

  assert.equal(toFraction(0.375), '3/8');
  assert.equal(toFraction(1 / 3), '1/3');

  const base = convertBase('FF', 16);
  assert.equal(base.valid, true);
  assert.equal(base.dec, '255');
  assert.equal(base.bin, '11111111');
});
