import type { PlatformTheme } from './api/platform'
import type { TerminalColorScheme } from './api/theme'

// Only used to generate interface variables. Never persist these as terminal schemes.
export function applePalette (mode: string, system: PlatformTheme): TerminalColorScheme {
    const light = mode === 'light' || (mode === 'auto' && system === 'light')
    return {
        name: 'Apple Design',
        background: light ? '#f3f4f8' : '#1a1c21',
        foreground: light ? '#222631' : '#f3f4f7',
        cursor: light ? '#0064cf' : '#62acff',
        colors: [
            '#14161a', '#d9323b', '#21874a', '#ed9b14', '#0674e4',
            '#9959db', '#009cbf', '#b7bcc7', '#818895', '#ff6961',
            '#52d979', '#ffda59', '#6ab6ff', '#c59bff', '#71dcff', '#ffffff',
        ],
    }
}
