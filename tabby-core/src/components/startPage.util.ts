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
