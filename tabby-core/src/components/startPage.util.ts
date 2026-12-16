/** Show the first configured binding, including all strokes of a chord. */
export function startPageShortcut (bindings: unknown, id?: string): string {
    if (!id) {
        return ''
    }
    for (const key of id.split('.')) {
        if (!bindings || typeof bindings !== 'object') {
            return ''
        }
        bindings = (bindings as Record<string, unknown>)[key]
    }
    const first = Array.isArray(bindings) ? bindings[0] : bindings
    const strokes = Array.isArray(first) ? first : [first]
    return strokes.filter(s => typeof s === 'string').map(s => s.replace(/-(?=.)/g, ' + ')).join('  ')
}

export const appleWelcomeWaves = Array.from({ length: 35 }, (_, i) =>
    `M-20 ${143 + i * 4} C260 ${16 + i * 7} 353 ${405 - i * 6} 610 ${224 + i * 3} S920 ${92 + i * 6} 1120 ${136 + i * 4}`)
