import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ColorSchemeSettingsForModeComponent } from '../../tabby-terminal/src/components/colorSchemeSettingsForMode.component.ts'
import { HotkeySettingsTabComponent } from '../../tabby-settings/src/components/hotkeySettingsTab.component.ts'
import { getKeycaps } from '../../tabby-settings/src/components/hotkeyPresentation.ts'

const scheme = (name, first = '#000000') => ({
    name, foreground: '#ffffff', background: '#121212', cursor: '#ffffff', colors: Array(16).fill(first),
})

function setupPalette (theme = 'Apple Design', configKey = 'colorScheme') {
    const stock = scheme('Nord')
    const backup = scheme('Existing', '#110033')
    const store = {
        appearance: { theme },
        terminal: { colorScheme: stock, lightColorScheme: scheme('Light'), customColorSchemes: [backup] },
    }
    const saved = []
    const component = new ColorSchemeSettingsForModeComponent([], { markForCheck () {} }, {}, {}, {
        store, save () { saved.push(structuredClone(store)) },
    })
    Object.assign(component, { configKey, stockColorSchemes: [stock], customColorSchemes: [backup] })
    component.update()
    return { stock, backup, store, saved, component }
}

test('Apple palette edits refresh the preview without persisting or mutating the active scheme', () => {
    const { component, stock, store, saved } = setupPalette()
    component.editScheme()
    const previous = component.editableScheme
    component.editableScheme.colors[0] = '#ffd070'
    component.editableScheme.name = 'Discarded'
    component.onColorChange()
    assert.notEqual(component.editableScheme, previous)
    assert.equal(component.editableScheme.colors[0], '#ffd070')
    assert.deepEqual(store.terminal.colorScheme, scheme('Nord'))
    assert.equal(stock.colors[0], '#000000')
    assert.equal(saved.length, 0)
    component.cancelEditing()
    assert.equal(component.editableScheme, store.terminal.colorScheme)
    assert.equal(component.editableScheme.name, 'Nord')
})

test('Apple save preserves the opposite mode and stores one independent custom palette per name', () => {
    const { component, stock, store, saved } = setupPalette('Apple Design', 'lightColorScheme')
    component.editScheme()
    component.editableScheme.name = 'Existing'
    component.editableScheme.colors[0] = '#556677'
    component.onColorChange()
    component.saveScheme()
    assert.equal(saved.length, 1)
    assert.equal(component.editing, false)
    assert.equal(store.terminal.colorScheme, stock)
    assert.deepEqual(saved[0].terminal.lightColorScheme, store.terminal.customColorSchemes[0])
    assert.equal(store.terminal.customColorSchemes.length, 1)
    assert.notEqual(store.terminal.lightColorScheme.colors, store.terminal.customColorSchemes[0].colors)
})

test('selecting another scheme drops the unfinished Apple draft and does not alias provider palettes', () => {
    const { component, stock, saved, store } = setupPalette()
    component.editScheme()
    component.editableScheme.name = 'Unfinished'
    component.selectScheme(stock)
    assert.equal(component.editing, false)
    assert.equal(store.terminal.colorScheme.name, 'Nord')
    assert.notEqual(store.terminal.colorScheme.colors, stock.colors)
    assert.equal(saved.length, 1)
    component.filter = ' noRd '
    assert.deepEqual(component.visibleColorSchemes, [stock])
})

test('classic palette editing retains its existing immediate-save behavior', () => {
    const { component, stock, saved } = setupPalette('Follow the color scheme')
    component.editScheme()
    assert.equal(component.editableScheme, stock)
    component.onColorChange()
    assert.equal(saved.length, 1)
})

test('shortcut keycaps distinguish the minus key from modifier separators', () => {
    assert.deepEqual(getKeycaps('Ctrl-Shift-N'), ['Ctrl', 'Shift', 'N'])
    assert.deepEqual(getKeycaps('Ctrl--'), ['Ctrl', '-'])
    assert.deepEqual(getKeycaps('-'), ['-'])
    assert.deepEqual(getKeycaps('⌘-⌥-Left'), ['⌘', '⌥', 'Left'])
})

test('Apple shortcut search matches translated names, IDs and formatted key chords', async () => {
    const item = { id: 'new-tab', name: 'New tab' }
    const config = { store: { appearance: { theme: 'Apple Design' }, hotkeys: { 'new-tab': ['Ctrl-Shift-T'] } } }
    const component = new HotkeySettingsTabComponent(config, {}, {}, {}, { instant: () => '新建标签页' }, {
        async getHotkeyDescriptions () { return [item] },
    })
    await Promise.resolve()
    for (const query of ['标签页', 'new-tab', 'Ctrl + Shift + T']) {
        component.hotkeyFilter = query
        assert.deepEqual(component.appleHotkeys, [item])
    }
    component.hotkeyFilter = 'no matching hotkey'
    assert.deepEqual(component.appleHotkeys, [])
})
