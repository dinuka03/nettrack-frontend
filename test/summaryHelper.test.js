import test from 'node:test'
import assert from 'node:assert/strict'
import { formatPeriodTotals, formatUsageSummary } from '../src/utils/summaryHelper.js'

test('formatPeriodTotals: handles null, undefined, and invalid objects safely', () => {
  assert.deepEqual(formatPeriodTotals(null), {
    downloaded: '—',
    uploaded: '—',
    total: '—',
    intervalCount: 0,
  })
  assert.deepEqual(formatPeriodTotals(undefined), {
    downloaded: '—',
    uploaded: '—',
    total: '—',
    intervalCount: 0,
  })
})

test('formatPeriodTotals: formats zero usage and valid totals accurately', () => {
  const zero = formatPeriodTotals({
    rxBytes: 0,
    txBytes: 0,
    totalBytes: 0,
    intervalCount: 0,
  })
  assert.deepEqual(zero, {
    downloaded: '0 B',
    uploaded: '0 B',
    total: '0 B',
    intervalCount: 0,
  })

  const active = formatPeriodTotals({
    rxBytes: 2048,
    txBytes: 1024,
    totalBytes: 3072,
    intervalCount: 5,
  })
  assert.deepEqual(active, {
    downloaded: '2.0 KB',
    uploaded: '1.0 KB',
    total: '3.0 KB',
    intervalCount: 5,
  })
})

test('formatPeriodTotals: computes total from rxBytes and txBytes when totalBytes is omitted', () => {
  const res = formatPeriodTotals({
    rxBytes: 1048576,
    txBytes: 524288,
    intervalCount: 12,
  })
  assert.deepEqual(res, {
    downloaded: '1.00 MB',
    uploaded: '512.0 KB',
    total: '1.50 MB',
    intervalCount: 12,
  })
})

test('formatUsageSummary: preserves reporting timezone and formats both periods', () => {
  const formatted = formatUsageSummary({
    timezone: 'Asia/Colombo',
    today: { rxBytes: 1024, txBytes: 512, totalBytes: 1536, intervalCount: 2 },
    thisMonth: { rxBytes: 10485760, txBytes: 2097152, totalBytes: 12582912, intervalCount: 150 },
  })

  assert.equal(formatted.timezone, 'Asia/Colombo')
  assert.equal(formatted.today.downloaded, '1.0 KB')
  assert.equal(formatted.today.uploaded, '512 B')
  assert.equal(formatted.today.total, '1.5 KB')
  assert.equal(formatted.today.intervalCount, 2)
  assert.equal(formatted.thisMonth.downloaded, '10.00 MB')
  assert.equal(formatted.thisMonth.uploaded, '2.00 MB')
  assert.equal(formatted.thisMonth.total, '12.00 MB')
  assert.equal(formatted.thisMonth.intervalCount, 150)
})
