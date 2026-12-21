import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatNumber, formatDuration } from '../js/format.js';

test('一萬以下顯示整數（無條件捨去）', () => {
  assert.equal(formatNumber(0), '0');
  assert.equal(formatNumber(9999.9), '9999');
});

test('中文大數單位：<10 兩位小數、<100 一位小數、其餘整數，一律捨去', () => {
  assert.equal(formatNumber(12345), '1.23 萬');
  assert.equal(formatNumber(123456), '12.3 萬');
  assert.equal(formatNumber(1234567), '123 萬');
  assert.equal(formatNumber(99999999), '9999 萬');
  assert.equal(formatNumber(1e8), '1.00 億');
  assert.equal(formatNumber(115000000), '1.15 億'); // 浮點誤差不能捨成 1.14
  assert.equal(formatNumber(1.5e44), '1.50 載');
});

test('超過「載」用科學記號；Infinity、NaN 不當掉', () => {
  assert.equal(formatNumber(1.234e48), '1.23e48');
  assert.equal(formatNumber(1e60), '1.00e60');
  assert.equal(formatNumber(Infinity), '∞');
  assert.equal(formatNumber(NaN), '0');
});

test('formatDuration', () => {
  assert.equal(formatDuration(45_000), '45 秒');
  assert.equal(formatDuration(90_000), '1 分');
  assert.equal(formatDuration(3_723_000), '1 小時 2 分');
});
