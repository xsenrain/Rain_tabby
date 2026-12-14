// Registers main-process error logging - must be first so it catches import-time errors
import { logMainError } from './errors'

import { app, ipcMain, Menu, dialog } from 'electron'
import { execFile } from 'child_process'

import 'dotenv/config'
import './portable'
process.env.TABBY_PLUGINS = process.env.RAINTABBY_PLUGINS ?? ''

process.setSourceMapsEnabled(true)
import './lru'
import { parseArgs } from './cli'
import { Application } from './app'
import electronDebug from 'electron-debug'
import { loadConfig } from './config'

// Must match appId in electron-builder.yml, which the installer writes into shortcuts. Set before
// any window or jump list, or Electron generates its own ID and windows split from the pinned icon.
// Dev builds keep the default so they don't take over the installed app's pin and jump list.
if (process.platform === 'win32' && !process.defaultApp) {
    app.setAppUserModelId('com.rain.tabby')
}

const argv = parseArgs(process.argv, process.cwd())

// eslint-disable-next-line @typescript-eslint/init-declarations
let configStore: any

try {
    configStore = loadConfig()
} catch (err) {
    dialog.showErrorBox('Could not read config', err.message)
    app.exit(1)
}

process.mainModule = module

const application = new Application(configStore)

// Register raintabby:// URL scheme
if (process.platform === 'linux') {
    // setAsDefaultProtocolClient runs `xdg-settings set default-url-scheme-handler`,
    // which in xdg-utils 1.1.3 also makes Tabby the text/html handler on GNOME-like desktops
    execFile('xdg-mime', ['default', process.env.CHROME_DESKTOP ?? 'raintabby.desktop', 'x-scheme-handler/raintabby'], () => null)
} else if (!process.defaultApp && !process.env.PORTABLE_EXECUTABLE_FILE && !process.env.RAINTABBY_CONFIG_DIRECTORY) {
    app.setAsDefaultProtocolClient('raintabby')
}

ipcMain.on('app:new-window', () => {
    application.newWindow()
})

process.on('uncaughtException', err => {
    application.broadcast('uncaughtException', err)
})

if (argv.d) {
    electronDebug({
        isEnabled: true,
        showDevTools: true,
        devToolsMode: 'undocked',
    })
}

app.on('activate', async () => {
    if (!application.hasWindows()) {
        application.newWindow()
    } else {
        application.focus()
    }
})

// Handle URL scheme on macOS
app.on('open-url', async (event, url) => {
    event.preventDefault()
    console.log('Received open-url event:', url)
    if (!application.hasWindows()) {
        process.argv.push(url)
    } else {
        await app.whenReady()
        application.handleSecondInstance([url], process.cwd())
    }
})

app.on('second-instance', async (_event, newArgv, cwd) => {
    application.handleSecondInstance(newArgv, cwd)
})

if (!app.requestSingleInstanceLock()) {
    app.quit()
    app.exit(0)
}

app.on('ready', async () => {
    if (process.platform === 'darwin') {
        app.dock?.setMenu(Menu.buildFromTemplate([
            {
                label: 'New window',
                click () {
                    this.app.newWindow()
                },
            },
        ]))
    }

    try {
        application.init()

        const window = await application.newWindow({ hidden: argv.hidden })
        await window.ready
        window.passCliArguments(process.argv, process.cwd(), false)
        window.focus()
    } catch (err) {
        logMainError('Failed to open window', err)
        dialog.showErrorBox('RainTabby failed to start', String(err?.stack ?? err))
        app.exit(1)
    }
})
