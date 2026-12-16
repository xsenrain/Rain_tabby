import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import loadPo from 'po-gettext-loader'

function catalog (name) {
    const text = readFileSync(new URL('../../locale/' + name, import.meta.url), 'utf8')
    return JSON.parse(loadPo.call({ cacheable () {} }, text)).translations['']
}

const zh = catalog('zh-CN.po')

test('Simplified Chinese covers the source catalog and session management labels', () => {
    const messages = [
        ...Object.keys(catalog('app.pot')).filter(Boolean),
        'Parent Group', 'Template', 'Duplicate an existing profile', 'OK', 'Direct',
        'Search icons', 'Ask every time', 'Custom Profiles', 'Built-in Profiles',
        'Password for {account}', 'No files match the filter "{filter}"',
        'id.port-forwarding.dynamic', 'Connecting to {host}', '{host}: session closed',
        'Host key fingerprint:', 'Port closed', 'Connection closed',
        'Start page', 'Toggle profile sidebar', 'Options', 'Close tab',
        'File transfers', 'No file transfers', 'Clear transfer list', 'Cancel transfer',
        'Remove from transfer list', 'There are active file transfers', 'Abort all', 'Do not abort',
        'Find', 'Split pane', 'More actions', 'Port forwarding', 'Pin toolbar', 'Unpin toolbar',
    ]
    for (const key of messages) {
        assert.ok(zh[key]?.msgstr[0]?.trim(), key)
    }
})

test('Simplified Chinese preserves named parameters in UI messages', () => {
    const parameters = text => (text.match(/{\w+}/g) ?? []).sort()
    for (const [key, value] of Object.entries(zh)) {
        assert.deepEqual(parameters(value.msgstr[0]), parameters(key), key)
    }
})
