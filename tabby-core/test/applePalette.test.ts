import test from 'node:test'
import assert from 'node:assert/strict'
import { applePalette } from '../src/applePalette'

test('Apple Design respects the system only in automatic mode', () => {
    const dark = applePalette('dark', 'light')
    const light = applePalette('light', 'dark')
    assert.notEqual(light.background, dark.background)
    assert.deepEqual(applePalette('auto', 'light'), light)
    assert.deepEqual(applePalette('auto', 'dark'), dark)
    assert.deepEqual(applePalette('unknown', 'light'), dark)
})
