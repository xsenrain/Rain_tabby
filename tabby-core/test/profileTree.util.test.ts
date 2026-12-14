import test from 'node:test'
import assert from 'node:assert/strict'
import { addConnection, ConnectionState, moveSelection, profileAddress, searchEntries } from '../src/components/profileTree.util'

test('Show host and effective port without credentials in the tooltip', () => {
    assert.equal(profileAddress('ssh', { host: 'example.org', user: 'demo' }), 'example.org:22')
    assert.equal(profileAddress('telnet', { host: '192.0.2.51' }), '192.0.2.51:23')
    assert.equal(profileAddress('local', {}), '')
})

test('Bracket IPv6 addresses once and respect custom ports', () => {
    assert.equal(profileAddress('ssh', { host: '2001:db8::1', port: 2222 }), '[2001:db8::1]:2222')
    assert.equal(profileAddress('ssh', { host: '[::1]' }), '[::1]:22')
})

test('Match all search terms across name, group, address, type and notes', () => {
    const entries = [
        { profile: { name: 'Core', notes: '核心交换机', type: 'ssh' }, address: '192.0.2.51:2222', group: '华东' },
        { profile: { name: 'Dev', type: 'ssh' }, address: '192.0.2.12:22', group: '华东' },
    ]
    assert.deepEqual(searchEntries(entries, '  华东  CORE 交换机 .51:2222 SSH '), [entries[0]])
    assert.deepEqual(searchEntries(entries, 'Dev 交换机'), [])
    assert.deepEqual(searchEntries(entries, ' '), entries)
})

test('Wrap selection in both directions and handle no matches', () => {
    assert.equal(moveSelection(0, -1, 3), 2)
    assert.equal(moveSelection(2, 1, 3), 0)
    assert.equal(moveSelection(0, -1, 0), 0)
})

test('A connected pane takes priority over connecting and disconnected panes', () => {
    const states = new Map<string, ConnectionState>()
    addConnection(states, 'one', 'offline')
    addConnection(states, 'one', 'connecting')
    addConnection(states, 'one', 'offline')
    assert.equal(states.get('one'), 'connecting')
    addConnection(states, 'one', 'online')
    addConnection(states, 'one', 'connecting')
    addConnection(states, 'two', 'offline')
    assert.equal(states.get('one'), 'online')
    assert.equal(states.get('two'), 'offline')
})
