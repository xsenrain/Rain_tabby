import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import ts from 'typescript'

// Exercise the real command methods without loading the Electron/SFTP host.
const file = new URL('../../tabby-ssh/src/sftpContextMenu.ts', import.meta.url)
const source = ts.createSourceFile(file.pathname, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true)
const owner = source.statements.find(s => ts.isClassDeclaration(s) && s.name?.text === 'CommonSFTPContextMenu')
const methods = owner.members.filter(member => ['provide', 'confirmDelete'].includes(member.name?.getText(source)))
const js = ts.transpileModule(`class Harness { ${methods.map(m => m.getText(source)).join('\n')} }; return Harness`, {
    compilerOptions: { target: ts.ScriptTarget.ES2020 },
}).outputText
const configModal = {}
const Harness = new Function('SFTPConfirmDeleteModalComponent', 'CommandLocation', js)(configModal, { SFTPItemMenu: 'sftp-item' })

const item = { name: 'README.md', fullPath: '/fixture/README.md', isDirectory: false }

function harness (theme, result = () => Promise.resolve(true), nativeResult = { response: 0 }) {
    const modalInstance = { componentInstance: {} }
    const calls = { modal: [], native: [], remove: [], navigate: [] }
    const panel = { path: '/fixture', sftp: Symbol('fixture sftp'), navigate: value => calls.navigate.push(value) }
    const instance = Object.assign(new Harness(), {
        hostApp: {},
        config: { store: { appearance: { theme } } },
        translate: { instant: key => key },
        ngbModal: { open: (type, setup) => {
            calls.modal.push({ type, setup })
            return { ...modalInstance, result: result() }
        }},
        platform: { showMessageBox: async setup => {
            calls.native.push(setup)
            return nativeResult
        }},
        deleteItem: async (...args) => calls.remove.push(args),
    })
    const action = async () => {
        const options = await instance.provide({ sftpItem: item, sftpPanel: panel })
        await options.find(x => x.id === 'ssh:sftp-delete').run()
    }
    return { action, calls, modalInstance, panel }
}

test('Apple confirmation passes the exact item and only explicit true allows deletion', async () => {
    const { action, calls, modalInstance, panel } = harness('Apple Design')
    await action()
    assert.deepEqual(modalInstance.componentInstance, { itemName: item.name, fullPath: item.fullPath })
    assert.equal(calls.modal[0].type, configModal)
    assert.equal(calls.modal[0].setup.ariaLabelledBy, 'apple-sftp-delete-title')
    assert.deepEqual(calls.remove, [[item, panel.sftp]])
    assert.deepEqual(calls.navigate, [panel.path])
    assert.deepEqual(calls.native, [])
})

test('Apple dismissal, cancellation or an unexpected modal value does not delete or navigate', async () => {
    for (const respond of [() => Promise.reject('escape'), () => Promise.resolve(false), () => Promise.resolve('true')]) {
        const { action, calls } = harness('Apple Design', respond)
        await action()
        assert.deepEqual(calls.remove, [])
        assert.deepEqual(calls.navigate, [])
    }
    const pug = readFileSync(new URL('../../tabby-ssh/src/components/sftpConfirmDeleteModal.component.pug', import.meta.url), 'utf8')
    assert.match(pug, /ngbAutofocus, \(click\)='modal\.dismiss\(\)', translate\) Cancel/)
})

test('classic preserves native cancellation and calls the existing delete path on approval', async () => {
    for (const response of [0, 1]) {
        const { action, calls } = harness('Follow the color scheme', undefined, { response })
        await action()
        assert.deepEqual(calls.modal, [])
        assert.equal(calls.native[0].defaultId, 0)
        assert.equal(calls.native[0].cancelId, 1)
        assert.equal(calls.remove.length, response === 0 ? 1 : 0)
    }
})
