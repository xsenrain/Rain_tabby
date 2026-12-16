import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { posix } from 'node:path'
import { test } from 'node:test'
import ts from 'typescript'

// The actual handler with stubbed modal and SFTP; no remote connections.
const source = ts.createSourceFile('sftpPanel.component.ts', readFileSync(new URL('../../tabby-ssh/src/components/sftpPanel.component.ts', import.meta.url), 'utf8'), ts.ScriptTarget.Latest, true)
const owner = source.statements.find(s => ts.isClassDeclaration(s) && s.name?.text === 'SFTPPanelComponent')
const methods = owner.members.filter(member => ['ngOnDestroy', 'openCreateDirectoryModal'].includes(member.name?.getText(source)))
const js = ts.transpileModule(`class Harness { ${methods.map(m => m.getText(source)).join('\n')} }; return Harness`, {
    compilerOptions: { target: ts.ScriptTarget.ES2020 },
}).outputText
const Harness = new Function('path', 'SFTPCreateDirectoryModalComponent', js)(posix, {})

function harness (theme = 'Apple Design') {
    let accept, dismiss, finish
    const result = new Promise((resolve, reject) => { accept = resolve; dismiss = reject })
    const mkdir = new Promise(resolve => { finish = resolve })
    const history = { opened: [], mkdir: [], navigate: [], notice: [], error: [] }
    const modal = { componentInstance: {}, result }
    const panel = Object.assign(new Harness(), {
        path: '/fixture/parent',
        navigationGeneration: 1,
        destroyed: false,
        session: {},
        sftp: { mkdir: target => { history.mkdir.push(target); return mkdir } },
        config: { store: { appearance: { theme } } },
        ngbModal: { open: (_, options) => { history.opened.push(options); return modal } },
        translate: { instant: key => key },
        notifications: {
            notice: message => history.notice.push(message),
            error: message => history.error.push(message),
        },
        navigate: target => history.navigate.push(target),
    })
    const done = panel.openCreateDirectoryModal()
    return { panel, modal, history, accept, dismiss, finish, done }
}

test('directory creation stays in the folder shown when the dialog opened', async () => {
    const { panel, modal, history, accept, finish, done } = harness()
    assert.equal(modal.componentInstance.parentPath, '/fixture/parent')
    panel.path = '/fixture/unrelated'
    panel.navigationGeneration++
    accept('new-folder')
    finish()
    await done
    assert.deepEqual(history.mkdir, ['/fixture/parent/new-folder'])
    assert.deepEqual(history.navigate, [])
})

test('an Escape dismissal or blank input performs no SFTP work', async () => {
    for (const cancel of [h => h.dismiss('escape'), h => h.accept('   ')]) {
        const h = harness()
        cancel(h)
        await h.done
        assert.deepEqual(h.history.mkdir, [])
        assert.deepEqual(h.history.navigate, [])
    }
})

test('a replaced SSH connection or closed panel invalidates a pending dialog', async () => {
    for (const replace of [panel => { panel.session = {} }, panel => panel.ngOnDestroy()]) {
        const { panel, history, accept, done } = harness()
        replace(panel)
        accept('new-folder')
        await done
        assert.deepEqual(history.mkdir, [])
        assert.deepEqual(history.navigate, [])
    }
})

test('a newer navigation while MKDIR is pending prevents automatic re-navigation', async () => {
    const { panel, history, accept, finish, done } = harness()
    accept('new-folder')
    await new Promise(resolve => setImmediate(resolve))
    assert.deepEqual(history.mkdir, ['/fixture/parent/new-folder'])
    panel.navigationGeneration++
    finish()
    await done
    assert.deepEqual(history.navigate, [])
})

test('classic keeps its modal options and normal create-and-enter behavior', async () => {
    const { history, accept, finish, done } = harness('Follow the color scheme')
    accept('new-folder')
    finish()
    await done
    assert.deepEqual(history.opened, [undefined])
    assert.deepEqual(history.mkdir, ['/fixture/parent/new-folder'])
    assert.deepEqual(history.navigate, ['/fixture/parent/new-folder'])
})
