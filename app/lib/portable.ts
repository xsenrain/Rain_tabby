import * as path from 'path'
import * as fs from 'fs'
import * as electron from 'electron'

const appPath = path.dirname(electron.app.getPath('exe'))

const portableData = path.join(appPath, 'data')
const directory = process.env.RAINTABBY_CONFIG_DIRECTORY
    ? path.resolve(process.env.RAINTABBY_CONFIG_DIRECTORY)
    : fs.existsSync(portableData) ? portableData : null

if (directory === portableData) {
    process.env.PORTABLE_EXECUTABLE_FILE = electron.app.getPath('exe')
}
if (directory) {
    fs.mkdirSync(directory, { recursive: true })
    electron.app.setPath('userData', directory)
    electron.app.setPath('sessionData', directory)
}

// The renderer imports config.ts too, so resolve the directory in the main process only.
process.env.TABBY_CONFIG_DIRECTORY = electron.app.getPath('userData')
