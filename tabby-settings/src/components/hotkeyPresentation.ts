// Match the modifier prefixes used by the recorder, without splitting a Minus key.
export function getKeycaps (stroke: string): string[] {
    const keys: string[] = []
    for (const modifier of ['Ctrl', 'Win', 'Super', '⌘', 'Alt', '⌥', 'Shift']) {
        if (stroke.startsWith(modifier + '-')) {
            keys.push(modifier)
            stroke = stroke.slice(modifier.length + 1)
        }
    }
    if (stroke) {
        keys.push(stroke)
    }
    return keys
}
