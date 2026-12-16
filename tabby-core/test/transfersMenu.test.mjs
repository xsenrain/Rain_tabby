import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DirectoryDownload, FileDownload, FileTransfer } from '../src/api/platform.ts'
import { TransfersMenuComponent } from '../src/components/transfersMenu.component.ts'

class Transfer extends FileTransfer {
    closes = 0
    getSize () { return 10 }
    close () { this.closes++ }
}

function menuWith (transfers, showMessageBox = () => assert.fail('unexpected confirmation')) {
    const menu = new TransfersMenuComponent({}, { showMessageBox }, { instant: key => key })
    menu.transfers = transfers
    return menu
}

test('clearing completed and cancelled entries only removes the records', async () => {
    const done = new Transfer()
    done.setCompleted(true)
    const cancelled = new Transfer()
    cancelled.cancel()
    const menu = menuWith([done, cancelled])
    await menu.removeAll()
    assert.deepEqual(menu.transfers, [])
    assert.equal(done.closes, 0)
    assert.equal(cancelled.closes, 1)
})

test('clearing an active transfer requires explicit confirmation', async () => {
    const pending = new Transfer()
    const menu = menuWith([pending], async options => {
        assert.equal(options.defaultId, 1)
        assert.equal(options.cancelId, 1)
        return { response: 1 }
    })
    await menu.removeAll()
    assert.deepEqual(menu.transfers, [pending])
    assert.equal(pending.closes, 0)
})

test('clearing the list does not cancel transfers started during confirmation', async () => {
    const pending = new Transfer()
    const newer = new Transfer()
    const menu = menuWith([pending], async () => ({ response: 0 }))
    const clearing = menu.removeAll()
    menu.transfers.push(newer)
    await clearing
    assert.equal(pending.closes, 1)
    assert.equal(newer.closes, 0)
    assert.deepEqual(menu.transfers, [newer])
})

test('zero-byte progress stays numeric for both completed and cancelled transfers', () => {
    const empty = new Transfer()
    empty.getSize = () => 0
    const menu = menuWith([empty])
    assert.equal(menu.getProgress(empty), 100)
    empty.cancel()
    assert.equal(menu.getProgress(empty), 0)
})

test('Apple direction treats both downloaded files and folders as downloads', () => {
    const settings = { store: { appearance: { theme: 'Apple Design' } } }
    const menu = new TransfersMenuComponent(settings, {}, {})
    const file = Object.create(FileDownload.prototype)
    const folder = Object.create(DirectoryDownload.prototype)
    assert.equal(menu.isDownload(file), true)
    assert.equal(menu.isDownload(folder), true)
    assert.equal(menu.isDownload(new Transfer()), false)
    settings.store.appearance.theme = 'Follow the color scheme'
    assert.equal(menu.isDownload(file), true)
    assert.equal(menu.isDownload(folder), false)
})
