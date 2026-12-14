import { Component, ElementRef, HostBinding, HostListener, Inject, Input, Optional } from '@angular/core'
import { TranslateService } from '@ngx-translate/core'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { ConfigService } from '../services/config.service'
import { ProfilesService } from '../services/profiles.service'
import { AppService } from '../services/app.service'
import { PlatformService } from '../api/platform'
import { MenuItemOptions } from '../api/menu'
import { ProfileEditor, PartialProfileGroup, ProfileGroup, PartialProfile, Profile } from '../api/profileProvider'
import { BaseComponent } from './base.component'
import { SplitTabComponent } from './splitTab.component'
import { PromptModalComponent } from './promptModal.component'
import { addConnection, ConnectionState, moveSelection, profileAddress, searchEntries, TreeEntry } from './profileTree.util'

interface TreeGroup extends PartialProfileGroup<ProfileGroup> {
    collapsed?: boolean
    children?: TreeGroup[]
}

/** @hidden */
@Component({
    selector: 'profile-tree',
    styleUrls: ['./profileTree.component.scss'],
    templateUrl: './profileTree.component.pug',
})
export class ProfileTreeComponent extends BaseComponent {
    @Input() filter = ''
    rootGroups: TreeGroup[] = []
    favorites = new Set<string>()
    details = new Map<string, string>()
    activeId?: string
    states = new Map<string, ConnectionState>()
    selectedIndex = 0
    private entries = new Map<string, TreeEntry>()
    private groups: TreeGroup[] = []
    private roots: TreeGroup[] = []
    private generation = 0

    panelMinWidth = 200
    panelMaxWidth = 600
    panelInternalWidth: number = parseInt(window.localStorage.profileTreeWidth ?? '248')
    panelStartWidth = this.panelInternalWidth
    panelIsResizing = false
    panelStartX = 0

    constructor (
        private app: AppService,
        private platform: PlatformService,
        private config: ConfigService,
        private profilesService: ProfilesService,
        private translate: TranslateService,
        private ngbModal: NgbModal,
        private element: ElementRef<HTMLElement>,
        @Optional() @Inject(ProfileEditor) public editor: ProfileEditor|null,
    ) {
        super()
    }

    async ngOnInit (): Promise<void> {
        this.subscribeUntilDestroyed(this.config.changed$, () => this.loadTreeItems())
        this.subscribeUntilDestroyed(this.profilesService.recentProfilesChanged$, () => this.refreshGroups())
        await this.loadTreeItems()
    }

    @HostListener('window:storage', ['$event'])
    onStorage (event: StorageEvent): void {
        if (event.key === 'favoriteProfileIds' || event.key === 'recentProfiles') {
            this.refreshGroups()
        }
    }

    private async loadTreeItems (): Promise<void> {
        const generation = ++this.generation
        const groups = await this.profilesService.getProfileGroups({ includeNonUserGroup: true, includeProfiles: true })
        if (generation !== this.generation) {
            return
        }
        const collapsed = JSON.parse(window.localStorage.profileGroupCollapsed ?? '{}')
        this.entries.clear()
        this.details.clear()
        this.groups = groups.filter(g => this.config.store.terminal.showBuiltinProfiles || g.id !== 'built-in')
        const rank = (g: TreeGroup) => g.id === 'ungrouped' ? 0 : g.editable ? 1 : 2
        this.groups.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))
        for (const group of this.groups) {
            group.collapsed = collapsed[group.id] ?? false
            group.profiles = (group.profiles ?? []).filter(p => p.id && !p.isTemplate && !this.config.store.profileBlacklist.includes(p.id))
            for (const profile of group.profiles) {
                const options = this.profilesService.getConfigProxyForProfile({ ...profile }).options
                const address = profileAddress(profile.type, options)
                this.details.set(profile.id!, [...new Set([profile.name, address, profile.notes].filter(Boolean))].join('\n'))
                this.entries.set(profile.id!, { profile, address, group: group.name })
            }
        }
        this.roots = this.profilesService.buildGroupTree(this.groups)
        this.refreshGroups()
    }

    refreshGroups (): void {
        this.favorites = new Set(JSON.parse(window.localStorage.favoriteProfileIds ?? '[]'))
        this.selectedIndex = 0
        if (this.filter.trim()) {
            this.rootGroups = [{
                id: 'search',
                name: this.translate.instant('Filter results'),
                icon: 'fas fa-search',
                profiles: searchEntries([...this.entries.values()], this.filter).map(entry => entry.profile),
            }]
            return
        }
        const collapsed = JSON.parse(window.localStorage.profileGroupCollapsed ?? '{}')
        const favorites: TreeGroup = {
            id: 'favorites',
            name: this.translate.instant('Favorites'),
            icon: 'fas fa-star',
            collapsed: collapsed.favorites ?? false,
            profiles: [...this.favorites].flatMap(id => this.entries.get(id)?.profile ?? []),
        }
        const recent: TreeGroup = {
            id: 'recent',
            name: this.translate.instant('Recent'),
            icon: 'fas fa-history',
            collapsed: collapsed.recent ?? true,
            profiles: this.profilesService.getRecentProfiles().flatMap(p => p.id ? this.entries.get(p.id)?.profile ?? [] : p),
        }
        this.rootGroups = [...[favorites, recent].filter(group => group.profiles?.length), ...this.roots]
    }

    toggleFavorite (id: string): void {
        if (!this.favorites.delete(id)) {
            this.favorites.add(id)
        }
        window.localStorage.favoriteProfileIds = JSON.stringify([...this.favorites])
        this.refreshGroups()
    }

    // Only inspect open panes. No network probes or polling timers.
    ngDoCheck (): void {
        const active = this.app.activeTab
        this.activeId = (active instanceof SplitTabComponent ? active.getFocusedTab() : active)?.getProfileConnection()?.id
        this.states.clear()
        for (const tab of this.app.tabs) {
            for (const pane of tab instanceof SplitTabComponent ? tab.getAllTabs() : [tab]) {
                const connection = pane.getProfileConnection()
                if (connection) {
                    addConnection(this.states, connection.id, connection.state)
                }
            }
        }
    }

    onSearchKey (event: KeyboardEvent): void {
        if (event.isComposing || !this.filter.trim() || !['ArrowUp', 'ArrowDown', 'Enter', 'Escape'].includes(event.key)) {
            return
        }
        event.preventDefault()
        event.stopPropagation()
        const results = this.rootGroups[0].profiles ?? []
        if (event.key === 'Escape') {
            this.filter = ''
            this.refreshGroups()
        } else if (event.key === 'Enter') {
            if (results[this.selectedIndex] && !event.repeat) {
                this.launchProfile(results[this.selectedIndex])
            }
        } else if (results.length) {
            this.selectedIndex = moveSelection(this.selectedIndex, event.key === 'ArrowDown' ? 1 : -1, results.length)
            this.element.nativeElement.querySelectorAll('.profile-row')[this.selectedIndex].scrollIntoView({ block: 'nearest' })
        }
    }

    private async renameProfile (profile: PartialProfile<Profile>): Promise<void> {
        const modal = this.ngbModal.open(PromptModalComponent)
        modal.componentInstance.prompt = this.translate.instant('New profile name')
        modal.componentInstance.value = profile.name
        const result = await modal.result.catch(() => null)
        const name = result?.value?.trim()
        if (name && name !== profile.name) {
            await this.profilesService.writeProfile({ ...profile, name })
            await this.config.save()
        }
    }

    private creationItems (groupId = ''): MenuItemOptions[] {
        if (!this.editor) {
            return []
        }
        return [
            { label: this.translate.instant('New profile'), click: () => this.editor?.newProfile(undefined, groupId) },
            { label: this.translate.instant('New profile group'), click: () => this.editor?.newProfileGroup(groupId) },
        ]
    }

    showCreationMenu (event: MouseEvent): void {
        event.preventDefault()
        if (this.editor) {
            this.platform.popupContextMenu(this.creationItems(), event)
        }
    }

    profileContextMenu (profile: PartialProfile<Profile>, event: MouseEvent): void {
        event.preventDefault()
        event.stopPropagation()
        const menu: MenuItemOptions[] = [
            { label: this.translate.instant('Run'), click: () => this.launchProfile(profile) },
        ]
        if (profile.id) {
            const id = profile.id
            menu.push({
                label: this.translate.instant(this.favorites.has(id) ? 'Remove from favorites' : 'Add to favorites'),
                click: () => this.toggleFavorite(id),
            })
        }
        if (this.editor) {
            menu.push({ label: this.translate.instant('Duplicate profile'), click: () => this.editor?.newProfile(profile) })
            if (!profile.isBuiltin && profile.id) {
                menu.push(
                    { label: this.translate.instant('Edit profile'), click: () => this.editor?.editProfile(profile) },
                    { label: this.translate.instant('Rename profile'), click: () => this.renameProfile(profile) },
                    { type: 'separator' },
                    { label: this.translate.instant('Delete'), click: () => this.editor?.deleteProfile(profile) },
                )
            }
        }
        this.platform.popupContextMenu(menu, event)
    }

    groupContextMenu (group: TreeGroup, event: MouseEvent): void {
        event.preventDefault()
        event.stopPropagation()
        const menu = this.creationItems(group.editable ? group.id : '')
        if (group.id !== 'search') {
            menu.push({
                label: this.translate.instant(group.collapsed ? 'Expand group' : 'Collapse group'),
                click: () => this.toggleGroupCollapse(group),
            })
        }
        if (group.id === 'recent') {
            menu.push({ label: this.translate.instant('Clear recent profiles'), click: () => this.profilesService.clearRecentProfiles() })
        }
        if (group.editable && this.editor) {
            menu.push({ label: this.translate.instant('Edit group'), click: () => this.editor?.editProfileGroup(group) })
        }
        const profiles = this.getGroupProfiles(group)
        if (profiles.some(p => !p.isBuiltin)) {
            menu.push({ label: this.translate.instant('Open all in group'), click: () => this.profilesService.launchProfiles(profiles) })
        }
        this.platform.popupContextMenu(menu, event)
    }

    private getGroupProfiles (group: TreeGroup): PartialProfile<Profile>[] {
        return [...group.profiles ?? [], ...(group.children ?? []).flatMap(child => this.getGroupProfiles(child))]
    }

    launchProfile (profile: PartialProfile<Profile>): Promise<void> {
        return this.profilesService.launchProfile(profile)
    }

    toggleGroupCollapse (group: TreeGroup): void {
        if (group.id !== 'search') {
            this.setCollapsed(!group.collapsed, [group])
        }
    }

    setCollapsed (collapsed: boolean, groups = [...new Set([...this.groups, ...this.rootGroups])]): void {
        const saved = JSON.parse(window.localStorage.profileGroupCollapsed ?? '{}')
        for (const group of groups) {
            group.collapsed = collapsed
            saved[group.id] = collapsed
        }
        window.localStorage.profileGroupCollapsed = JSON.stringify(saved)
    }

    ////// RESIZING //////
    startResize (event: MouseEvent): void {
        this.panelIsResizing = true
        this.panelStartX = event.clientX
        this.panelStartWidth = this.panelWidth
        event.preventDefault()
    }

    @HostListener('document:mousemove', ['$event'])
    onMouseMove (event: MouseEvent): void {
        if (!this.panelIsResizing) { return }
        const delta = event.clientX - this.panelStartX
        const width = Math.min(Math.max(this.panelMinWidth, this.panelStartWidth + delta), this.panelMaxWidth)
        this.panelWidth = width
        window.localStorage.profileTreeWidth = width
    }

    @HostListener('document:mouseup')
    stopResize (): boolean {
        this.panelIsResizing = false
        return true
    }

    @HostBinding('style.width.px')
    get panelWidth (): number {
        return this.panelInternalWidth
    }

    set panelWidth (value: number) {
        this.panelInternalWidth = value
    }
}
