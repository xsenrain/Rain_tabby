import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import yaml from 'js-yaml'

const read = path => readFileSync(new URL('../../' + path, import.meta.url), 'utf8')
const pkg = JSON.parse(read('app/package.json'))
const builder = yaml.load(read('electron-builder.yml'))

test('RainTabby has its own application, installer, URL scheme and update channel', () => {
    assert.equal(pkg.name, 'raintabby')
    assert.equal(builder.productName, pkg.productName)
    assert.equal(builder.appId, 'com.rain.tabby')
    assert.deepEqual(builder.protocols.flatMap(p => p.schemes), ['raintabby'])
    assert.equal(pkg.repository, 'https://github.com/' + builder.publish.owner + '/' + builder.publish.repo)
    assert.equal(builder.publish.owner, 'xsenrain')
    assert.equal(builder.publish.repo, 'Rain_tabby')
    assert.doesNotMatch(read('build/installer.nsh'), /\\tabby\\Update\.exe|\\shell\\Tabby"/i)
})

test('new profiles use simplified Chinese and do not opt into automatic updates or analytics', () => {
    const config = yaml.load(read('tabby-core/src/configDefaults.yaml'))
    assert.equal(config.language, 'zh-CN')
    assert.equal(config.showProfileTree, true)
    assert.equal(config.enableAutomaticUpdates, false)
    assert.equal(config.enableAnalytics, false)
})

test('the Windows packaging version comes from the desktop app even without git tags', async () => {
    const { version } = await import('../../scripts/vars.mjs')
    assert.equal(version, pkg.version)
})
