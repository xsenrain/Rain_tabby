import type { Profile, PartialProfile } from '../api/profileProvider'

export interface TreeEntry {
    profile: PartialProfile<Profile>
    address: string
    group: string
}

export function profileAddress (type: string, options: Record<string, any>): string {
    const host = options.host
    if (typeof host !== 'string' || !host) {
        return ''
    }
    const port = options.port ?? (type === 'ssh' ? 22 : type === 'telnet' ? 23 : null)
    const address = host.includes(':') && !host.startsWith('[') ? '[' + host + ']' : host
    return port ? address + ':' + port : host
}

export function searchEntries (entries: TreeEntry[], query: string): TreeEntry[] {
    const terms = query.trim().toLowerCase().split(/\s+/)
    return entries.filter(({ profile, address, group }) => {
        const fields = [profile.name, address, profile.notes, group, profile.type].join(' ').toLowerCase()
        return terms.every(term => fields.includes(term))
    })
}

export function moveSelection (index: number, delta: number, count: number): number {
    return count ? (index + delta + count) % count : 0
}

export type ConnectionState = 'online'|'connecting'|'offline'

export function addConnection (states: Map<string, ConnectionState>, id: string, state: ConnectionState): void {
    // Multiple tabs or split panes can use the same saved profile.
    const current = states.get(id)
    if (!current || current === 'offline' || state === 'online') {
        states.set(id, state)
    }
}
