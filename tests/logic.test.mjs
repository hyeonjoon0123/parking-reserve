import { test } from 'node:test'
import assert from 'node:assert/strict'
import { statusOf, cancelRefund, spotState, startOf, isCarNumber, reservedCount, nextSlot, openSpots, hourlyLoad, moveError, feeFor, countdownText, upcoming, calendarFile, deadlineOf } from '../src/logic.ts'

const r = { id: '1', date: '2026-12-20', time: '14:00', hours: 2, floor: 'B1', spot: 1, car: '12가3456', status: 'reserved', refund: 0 }
const at = (t) => startOf('2026-12-20', t)

test('30분까지는 예약 유지, 넘으면 노쇼', () => {
  assert.equal(statusOf(r, at('14:30')), 'reserved')
  assert.equal(statusOf(r, at('14:31')), 'noshow')
})
test('취소 환급액', () => {
  assert.equal(cancelRefund(r, at('13:00')), 3000)
  assert.equal(cancelRefund(r, at('13:01')), 1500)
})
test('내 예약 자리는 mine, 노쇼 후에는 released', () => {
  assert.equal(spotState(1, 'B1', r.date, '15:00', 1, 30, [r], at('13:00')), 'mine')
  assert.equal(spotState(1, 'B1', r.date, '15:00', 1, 30, [r], at('14:31')), 'released')
})
test('예약 비율 밖은 현장 전용', () => {
  assert.equal(reservedCount(30), 12)
  assert.equal(spotState(13, 'B1', r.date, '15:00', 1, 30, [], at('13:00')), 'walkin')
})
test('차량번호 형식', () => {
  assert.ok(isCarNumber('123가 4567'))
  assert.ok(!isCarNumber('1234'))
})

test('다른 장소의 예약은 영향을 주지 않는다', () => {
  assert.notEqual(spotState(1, 'B1', r.date, '15:00', 1, 30, [r], at('13:00'), 'saebit'), 'mine')
})

test('지난 시각은 건너뛰고, 영업이 끝나면 내일 첫 시각', () => {
  assert.deepEqual(nextSlot(at('14:10')), { date: '2026-12-20', time: '14:30' })
  assert.deepEqual(nextSlot(at('21:00')), { date: '2026-12-21', time: '10:00' })
})
test('남은 자리 수는 예약 구역을 넘지 않는다', () => {
  const n = openSpots('hanbit', 30, [], at('13:00'))
  assert.ok(n > 0 && n <= 36)
})

test('시간대별 혼잡도는 0~100%', () => {
  const data = hourlyLoad('hanbit', r.date, 30, [], at('09:00'))
  assert.equal(data.length, 11)
  assert.ok(data.every((d) => d.load >= 0 && d.load <= 100))
})
test('예약 변경: 지난 시간·현장 구역은 거절, 빈 시간은 허용', () => {
  assert.match(moveError(r, r.date, '10:00', 1, [r], 30, at('12:00')), /지난 시간/)
  assert.match(moveError({ ...r, spot: 20 }, r.date, '15:00', 1, [r], 30, at('12:00')), /사용할 수 없/)
  const free = ['13:00', '15:00', '17:00', '19:00', '20:30'].some((t) => moveError(r, r.date, t, 1, [r], 30, at('12:00')) === '')
  assert.ok(free)
})

test('멤버십 예약비와 환급액', () => {
  assert.equal(feeFor(false), 3000)
  assert.equal(feeFor(true), 1000)
  const r = { date: '2026-12-20', time: '14:00', fee: 1000 }
  assert.equal(cancelRefund(r, startOf(r.date, r.time) - 2 * 3600_000), 1000)
  assert.equal(cancelRefund(r, startOf(r.date, r.time)), 500)
})

test('남은 시간 표기', () => {
  assert.equal(countdownText(2 * 86_400_000 + 3 * 3_600_000), '2일 3시간')
  assert.equal(countdownText(3_600_000 + 5 * 60_000), '1시간 5분')
  assert.equal(countdownText(12 * 60_000 + 34_000), '12:34')
  assert.equal(countdownText(-1), '00:00')
})
test('다음 예약은 끝나지 않은 것 중 가장 이른 것', () => {
  const early = { ...r, id: 'a', date: '2026-12-19' }
  const cancelled = { ...r, id: 'b', date: '2026-12-18', status: 'cancelled' }
  assert.equal(upcoming([r, early, cancelled], startOf('2026-12-18', '09:00')).id, 'a')
  assert.equal(upcoming([r], deadlineOf(r) + 1000), undefined)
})
test('캘린더 파일에 시작·종료 시각이 UTC로 들어간다', () => {
  const file = calendarFile(r, startOf(r.date, '09:00'))
  const utc = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '')
  assert.ok(file.includes(`DTSTART:${utc(startOf(r.date, r.time))}\r\n`))
  assert.ok(file.includes(`DTEND:${utc(startOf(r.date, r.time) + 2 * 3_600_000)}\r\n`))
})
