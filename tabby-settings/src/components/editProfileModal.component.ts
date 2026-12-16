/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { Observable, OperatorFunction, debounceTime, map, distinctUntilChanged } from 'rxjs'
import { Component, Input, ViewChild, ViewContainerRef, ComponentFactoryResolver, Injector, TemplateRef, HostBinding } from '@angular/core'
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { ConfigService, PartialProfileGroup, Profile, ProfileProvider, ProfileSettingsComponent, ProfilesService, TAB_COLORS, ProfileGroup, ConnectableProfileProvider, FullyDefined, ConfigProxy } from 'tabby-core'

import { PROFILE_MODAL_TYPEAHEAD } from './profileModalTypeahead'

const iconsData = require('../../../tabby-core/src/icons.json')
const iconsClassList = Array.from(Object.keys(iconsData)).sort().map(
    icon => iconsData[icon].map(
        style => `fa${style[0]} fa-${icon}`,
    ),
).flat()

const popularProfileIcons = [
    'fas fa-desktop', 'fas fa-terminal', 'fas fa-globe', 'fas fa-server', 'far fa-folder', 'far fa-star',
    'fas fa-cube', 'fas fa-paperclip', 'far fa-keyboard', 'fas fa-cog', 'fas fa-key', 'fas fa-shield-alt',
    'fas fa-cloud', 'far fa-window-maximize', 'far fa-file-alt', 'fas fa-lock', 'fas fa-code', 'fas fa-bolt',
    'fas fa-plug', 'fas fa-network-wired', 'fas fa-palette', 'fas fa-exchange-alt', 'fas fa-th-large', 'far fa-sun',
].filter(icon => iconsClassList.includes(icon))

/** @hidden */
@Component({
    templateUrl: './editProfileModal.component.pug',
    styleUrls: ['./editProfileModal.component.scss'],
    providers: [PROFILE_MODAL_TYPEAHEAD],
})
export class EditProfileModalComponent<P extends Profile, PP extends ProfileProvider<P>> {
    @Input('profile') partialProfile: P
    @Input() profileProvider: PP
    @Input() title = 'Edit profile'
    @Input() settingsComponent: new () => ProfileSettingsComponent<P, PP>
    @Input() defaultsMode: 'enabled'|'group'|'disabled' = 'disabled'
    @Input() profileGroup: PartialProfileGroup<ProfileGroup> | undefined
    groups: PartialProfileGroup<ProfileGroup>[]
    @ViewChild('placeholder', { read: ViewContainerRef }) placeholder: ViewContainerRef

    iconBrowserOpen = false
    iconBrowserSearch = ''
    visibleIcons: string[] = iconsClassList
    readonly iconColors = TAB_COLORS
    draftIcon: string | null = null
    draftColor: string | null = null
    draftIconSearch = ''
    draftVisibleIcons = popularProfileIcons
    allDraftIcons = false

    protected profile: FullyDefined<P> & ConfigProxy<FullyDefined<P>>
    private settingsComponentInstance?: ProfileSettingsComponent<P, PP>

    constructor (
        private injector: Injector,
        private componentFactoryResolver: ComponentFactoryResolver,
        private profilesService: ProfilesService,
        private modalInstance: NgbActiveModal,
        private config: ConfigService,
        private ngbModal: NgbModal,
    ) {
        if (this.defaultsMode === 'disabled') {
            this.profilesService.getProfileGroups().then(groups => {
                this.groups = groups
                this.profileGroup = groups.find(g => g.id === this.partialProfile.group)
            })
        }
    }

    @HostBinding('class.apple-profile-form-modal')
    get appleDesign (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    async openAppleIconPicker (content: TemplateRef<unknown>): Promise<void> {
        this.draftIcon = this.profile.icon
        this.draftColor = this.profile.color
        this.draftIconSearch = ''
        this.allDraftIcons = false
        this.filterDraftIcons()
        const modal = this.ngbModal.open(content, { centered: true, scrollable: true, windowClass: 'apple-profile-icon-window', ariaLabelledBy: 'profile-icon-title' })
        if (await modal.result.catch(() => false)) {
            this.profile.icon = this.draftIcon
            this.profile.color = this.draftColor
        }
    }

    filterDraftIcons (): void {
        const query = this.draftIconSearch.trim().toLowerCase()
        this.draftVisibleIcons = query
            ? iconsClassList.filter(icon => icon.toLowerCase().includes(query))
            : this.allDraftIcons ? iconsClassList : popularProfileIcons
    }

    get previewProfileIcon (): string {
        return this.profile.icon && !this.profile.icon.startsWith('<') ? this.profile.icon : this.providerIcon
    }

    get providerIcon (): string {
        switch (this.profileProvider.id) {
            case 'ssh': return 'fas fa-desktop'
            case 'telnet': return 'fas fa-globe'
            case 'serial': return 'fas fa-plug'
            default: return 'fas fa-terminal'
        }
    }

    colorsAutocomplete = text$ => text$.pipe(
        debounceTime(200),
        distinctUntilChanged(),
        map((q: string) =>
            TAB_COLORS
                .filter(x => !q || x.name.toLowerCase().startsWith(q.toLowerCase()))
                .map(x => x.value),
        ),
    )

    colorsFormatter = value => {
        return TAB_COLORS.find(x => x.value === value)?.name ?? value
    }

    ngOnInit () {
        this.profile = this.profilesService.getConfigProxyForProfile<P>(this.partialProfile, { skipGlobalDefaults: this.defaultsMode === 'enabled', skipGroupDefaults: this.defaultsMode === 'group' })
    }

    ngAfterViewInit () {
        const componentType = this.profileProvider.settingsComponent
        if (componentType) {
            setTimeout(() => {
                const componentFactory = this.componentFactoryResolver.resolveComponentFactory(componentType)
                const componentRef = componentFactory.create(this.injector)
                this.settingsComponentInstance = componentRef.instance
                this.settingsComponentInstance.profile = this.profile
                this.placeholder.insert(componentRef.hostView)
            })
        }
    }

    groupTypeahead: OperatorFunction<string, readonly PartialProfileGroup<ProfileGroup>[]> = (text$: Observable<string>) =>
        text$.pipe(
            debounceTime(200),
            distinctUntilChanged(),
            map(q => this.groups.filter(g => !q || g.name.toLowerCase().includes(q.toLowerCase()))),
        )

    groupFormatter = (g: PartialProfileGroup<ProfileGroup>) => g.name

    iconSearch: OperatorFunction<string, string[]> = (text$: Observable<string>) =>
        text$.pipe(
            debounceTime(200),
            map(term => iconsClassList.filter(v => v.toLowerCase().includes(term.toLowerCase())).slice(0, 10)),
        )

    toggleIconBrowser () {
        this.iconBrowserOpen = !this.iconBrowserOpen
    }

    filterIcons () {
        const query = this.iconBrowserSearch.trim().toLowerCase()
        this.visibleIcons = query
            ? iconsClassList.filter(icon => icon.toLowerCase().includes(query))
            : iconsClassList
    }

    selectIcon (icon: string) {
        this.profile.icon = icon
        this.iconBrowserOpen = false
    }

    save () {
        if (!this.profileGroup) {
            this.profile.group = ''
        } else {
            this.profile.group = this.profileGroup.id
        }

        this.settingsComponentInstance?.save?.()
        this.profile.__cleanup()
        this.modalInstance.close(this.partialProfile)
    }

    cancel () {
        this.modalInstance.dismiss()
    }

    isConnectable (): boolean {
        return this.profileProvider instanceof ConnectableProfileProvider
    }

}
