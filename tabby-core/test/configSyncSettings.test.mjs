import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ConfigSyncSettingsTabComponent } from '../../tabby-settings/src/components/configSyncSettingsTab.component.ts'

function makeTab (state, api) {
    const config = { store: { configSync: state } }
    return new ConfigSyncSettingsTabComponent(config, {}, api, {}, {}, {}, {})
}

test('opening the default Config Sync page does not contact an unconfigured server', async () => {
    const tab = makeTab({ host: null, token: null }, {
        getUser () { assert.fail('must not request without credentials') },
        getConfigs () { assert.fail('must not list without credentials') },
    })
    await tab.ngOnInit()
    assert.equal(tab.connectionSuccessful, null)
    assert.equal(tab.configs, null)
})

test('opening a configured Config Sync page checks once and requests the list once', async () => {
    const calls = []
    const configs = [{ id: 1 }]
    const tab = makeTab({ host: 'https://fixture.invalid', token: 'fixture' }, {
        async getUser () { calls.push('user') },
        async getConfigs () { calls.push('configs'); return configs },
    })
    await tab.ngOnInit()
    assert.deepEqual(calls, ['user', 'configs'])
    assert.equal(tab.connectionSuccessful, true)
    assert.equal(tab.configs, configs)
})

test('a failed list becomes an inline connection error rather than an unhandled rejection', async () => {
    const state = { host: 'https://fixture.invalid', token: 'fixture' }
    const error = new Error('fixture listing error')
    const tab = makeTab(state, {
        async getUser () {},
        async getConfigs () { throw error },
    })
    await tab.ngOnInit()
    assert.equal(tab.connectionSuccessful, false)
    assert.equal(tab.connectionError, error)
    assert.equal(tab.configs, null)

    state.token = null
    await tab.testConnection()
    assert.equal(tab.connectionSuccessful, null)
    assert.equal(tab.connectionError, null)
})
