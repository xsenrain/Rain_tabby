import assert from 'node:assert/strict'
import test from 'node:test'
import { startPageShortcut } from '../src/components/startPage.util'

test('Start page uses configured shortcuts and preserves chords and literal minus keys', () => {
    const bindings = {
        settings: 'Ctrl-,',
        profile: { demo: [['Ctrl-K', 'Ctrl-T'], 'Alt-T'] },
        zoom: ['Ctrl--'],
        unbound: [],
    }
    assert.equal(startPageShortcut(bindings, 'settings'), 'Ctrl + ,')
    assert.equal(startPageShortcut(bindings, 'profile.demo'), 'Ctrl + K  Ctrl + T')
    assert.equal(startPageShortcut(bindings, 'zoom'), 'Ctrl + -')
    assert.equal(startPageShortcut(bindings, 'unbound'), '')
    assert.equal(startPageShortcut(bindings, 'missing.key'), '')
    assert.equal(startPageShortcut(bindings), '')
})
