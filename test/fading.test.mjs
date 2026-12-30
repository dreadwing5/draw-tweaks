import assert from 'node:assert/strict'
import test from 'node:test'
import {FADE_MS, Fading, remaining, STAY_MS} from '../dist/drawing/domain/Fading.js'

const line = {eraser: false}
const eraser = {eraser: true}

test('a drawing stays, then fades, then is gone', () => {
  const fading = new Fading()
  fading.follow([line], 1000)
  assert.equal(fading.strength(line, 1000 + STAY_MS), 1)
  assert.equal(fading.strength(line, 1000 + STAY_MS + FADE_MS / 2), .5)
  assert.equal(fading.strength(line, 1000 + STAY_MS + FADE_MS), 0)
})

test('it says how long nothing will change', () => {
  const fading = new Fading()
  assert.equal(fading.wait(0), null)
  fading.follow([line], 0)
  assert.equal(fading.wait(1000), STAY_MS - 1000)
  assert.equal(fading.wait(STAY_MS + 500), 0)
})

test('following again keeps the time of a drawing, and forgets one that is gone', () => {
  const fading = new Fading()
  const later = {eraser: false}
  fading.follow([line], 0)
  fading.follow([line, later], 1000)
  assert.equal(fading.wait(1000), STAY_MS - 1000)
  fading.follow([later], 1000)
  assert.equal(fading.wait(1000), STAY_MS)
})

test('a pause does not count', () => {
  const fading = new Fading()
  fading.follow([line], 0)
  fading.pause(1000)
  fading.pause(3000)
  assert.ok(fading.isPaused)
  fading.resume(9000)
  assert.ok(!fading.isPaused)
  assert.equal(fading.wait(9000), STAY_MS - 1000)
})

test('an eraser stroke stays for as long as something under it does', () => {
  const other = {eraser: false}
  assert.deepEqual(remaining([line, eraser, other], drawing => drawing === other), [line, eraser])
  assert.deepEqual(remaining([line, eraser], () => true), [])
})
