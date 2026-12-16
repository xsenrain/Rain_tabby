/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { marker as _ } from '@biesbjerg/ngx-translate-extract-marker'
import * as yaml from 'js-yaml'
import { debounce } from 'utils-decorators/dist/esm/debounce/debounce'
import { Component, ElementRef, Inject, Input, HostBinding, Injector, ViewChild } from '@angular/core'
import {
    ConfigService,
    BaseTabComponent,
    HostAppService,
    Platform,
    HomeBaseService,
    UpdaterService,
    PlatformService,
    HostWindowService,
    AppService,
    LocaleService,
    TranslateService,
} from 'tabby-core'

import { SettingsTabProvider } from '../api'
import { ReleaseNotesComponent } from './releaseNotesTab.component'

const APPLE_NAV_GROUPS = [
    ['profiles', 'window', 'terminal-appearance', 'terminal-color-scheme', 'hotkeys'],
    ['terminal', 'terminal-shell', 'ssh'],
    ['vault', 'config-sync', 'plugins'],
]

/** @hidden */
@Component({
    selector: 'settings-tab',
    templateUrl: './settingsTab.component.pug',
    styleUrls: [
        './settingsTab.component.scss',
        './settingsConfigEditor.component.scss',
    ],
})
export class SettingsTabComponent extends BaseTabComponent {
    @Input() activeTab: string
    @ViewChild('settingsOutlet', { read: ElementRef }) settingsOutlet?: ElementRef<HTMLElement>
    Platform = Platform
    configDefaults: any
    configFile: string
    isShellIntegrationInstalled = false
    checkingForUpdate = false
    updateAvailable = false
    showConfigDefaults = false
    applyingAppleConfig = false
    appleConfigSaveError = false
    private configEditorCache?: {
        text: string
        validity: 'valid'|'syntax'|'structure'
        lineNumbers: string
    }

    allLanguages = LocaleService.allLanguages
    navigationFilter = ''
    private readonly classicNavigation: SettingsTabProvider[]
    private readonly appleNavigation: SettingsTabProvider[]
    @HostBinding('class.pad-window-controls') padWindowControls = false

    constructor (
        public config: ConfigService,
        public hostApp: HostAppService,
        public hostWindow: HostWindowService,
        public homeBase: HomeBaseService,
        public platform: PlatformService,
        public locale: LocaleService,
        public updater: UpdaterService,
        private app: AppService,
        @Inject(SettingsTabProvider) public settingsProviders: SettingsTabProvider[],
        private translate: TranslateService,
        injector: Injector,
    ) {
        super(injector)
        this.setTitle(translate.instant(_('Settings')))
        this.settingsProviders = config.enabledServices(this.settingsProviders)
        this.settingsProviders = this.settingsProviders.filter(x => !!x.getComponentType())
        this.settingsProviders.sort((a, b) => a.weight - b.weight + a.title.localeCompare(b.title))
        this.classicNavigation = [
            ...this.settingsProviders.filter(provider => provider.prioritized),
            ...this.settingsProviders.filter(provider => !provider.prioritized),
        ]
        const appleOrder = new Map(APPLE_NAV_GROUPS.flat().map((id, index) => [id, index]))
        this.appleNavigation = [...this.classicNavigation].sort((a, b) =>
            (appleOrder.get(a.id) ?? appleOrder.size) - (appleOrder.get(b.id) ?? appleOrder.size))

        this.configDefaults = yaml.dump(config.getDefaults())

        const onConfigChange = () => {
            this.configFile = config.readRaw()
            this.padWindowControls = hostApp.platform === Platform.macOS
                && config.store.appearance.tabsLocation !== 'top'
        }

        this.subscribeUntilDestroyed(config.changed$, onConfigChange)
        onConfigChange()
    }

    @HostBinding('class.apple-settings') get appleSettings (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    get standaloneSettings (): boolean {
        return this.app.tabs.includes(this)
    }

    closeSettings (): void {
        if (this.standaloneSettings) {
            this.app.closeTab(this, true)
        }
    }

    get previousTab (): BaseTabComponent|undefined {
        const parent = this.app.getParentTab(this)
        return this.app.mruTabs.find(tab => tab !== this && tab !== parent && this.app.tabs.includes(tab))
    }

    backToTerminal (): void {
        if (this.previousTab) {
            this.app.selectTab(this.previousTab)
        }
    }

    pageTitle (id: string): string {
        if (!id || id === 'application') {
            return this.appleSettings ? _('General') : _('Application')
        }
        if (id === 'config-file') {
            return _('Config file')
        }
        if (this.appleSettings) {
            switch (id) {
                case 'terminal-appearance': return _('Terminal appearance')
                case 'terminal': return _('Terminal behavior')
                case 'terminal-shell': return _('Local shell')
            }
        }
        return this.settingsProviders.find(provider => provider.id === id)?.title ?? id
    }

    navigationMatch (id: string): boolean {
        const filter = this.navigationFilter.trim().toLocaleLowerCase()
        return !this.appleSettings || !filter || this.translate.instant(this.pageTitle(id)).toLocaleLowerCase().includes(filter)
    }

    get navigationProviders (): SettingsTabProvider[] {
        return this.appleSettings ? this.appleNavigation : this.classicNavigation
    }

    navigationDividerBefore (index: number): boolean {
        const current = this.navigationProviders[index]
        const previous = index > 0 ? this.navigationProviders[index - 1] : undefined
        if (this.appleSettings) {
            const group = (provider?: SettingsTabProvider) => provider ? APPLE_NAV_GROUPS.findIndex(ids => ids.includes(provider.id)) : 0
            return !this.navigationFilter.trim() && group(previous) !== group(current)
        }
        return !current.prioritized && (!previous || previous.prioritized)
    }

    get navigationDividerBeforeConfig (): boolean {
        return this.appleSettings
            ? !this.navigationFilter.trim() && this.appleNavigation.length > 0
            : !this.classicNavigation.some(provider => !provider.prioritized)
    }

    get firstNavigationMatch (): string|undefined {
        return ['application', ...this.navigationProviders.map(provider => provider.id), 'config-file']
            .find(id => this.navigationMatch(id))
    }

    onSettingsPageChange (): void {
        if (this.appleSettings) {
            requestAnimationFrame(() => this.settingsOutlet?.nativeElement.scrollTo({ top: 0 }))
        }
    }

    async ngOnInit () {
        this.isShellIntegrationInstalled = await this.platform.isShellIntegrationInstalled()
    }

    async toggleShellIntegration () {
        if (!this.isShellIntegrationInstalled) {
            await this.platform.installShellIntegration()
        } else {
            await this.platform.uninstallShellIntegration()
        }
        this.isShellIntegrationInstalled = await this.platform.isShellIntegrationInstalled()
    }

    ngOnDestroy () {
        this.config.save()
    }

    restartApp () {
        this.hostApp.relaunch()
    }

    @debounce(500)
    saveConfiguration (requireRestart?: boolean) {
        this.config.save()
        if (requireRestart) {
            this.config.requestRestart()
        }
    }

    get configEditorFileName (): string {
        const path = this.platform.getConfigPath()
        return path ? path.split(/[\\/]/).pop() ?? 'config.yaml' : 'config.yaml'
    }

    get appleConfigValidation (): 'valid'|'syntax'|'structure' {
        return this.updateConfigEditorCache().validity
    }

    get configEditorLineNumbers (): string {
        return this.updateConfigEditorCache().lineNumbers
    }

    private updateConfigEditorCache () {
        const text = this.configFile
        if (this.configEditorCache?.text === text) {
            return this.configEditorCache
        }
        let validity: 'valid'|'syntax'|'structure' = 'syntax'
        try {
            const config = yaml.load(text)
            validity = config && typeof config === 'object' && Object.getPrototypeOf(config) === Object.prototype
                ? 'valid'
                : 'structure'
        } catch {
            validity = 'syntax'
        }
        const count = (text.match(/\n/g)?.length ?? 0) + 1
        const lineNumbers = Array.from({ length: count }, (_line, i) => i + 1).join('\n')
        return this.configEditorCache = { text, validity, lineNumbers }
    }

    async applyAppleConfigFile (): Promise<void> {
        if (this.applyingAppleConfig || this.appleConfigValidation !== 'valid') {
            return
        }
        this.appleConfigSaveError = false
        this.applyingAppleConfig = true
        try {
            await this.config.writeRaw(this.configFile)
        } catch {
            this.appleConfigSaveError = true
        } finally {
            this.applyingAppleConfig = false
        }
    }

    saveConfigFile () {
        if (this.isConfigFileValid()) {
            this.config.writeRaw(this.configFile)
        }
    }

    showConfigFile () {
        this.platform.showItemInFolder(this.platform.getConfigPath()!)
    }

    isConfigFileValid () {
        try {
            yaml.load(this.configFile)
            return true
        } catch {
            return false
        }
    }

    async checkForUpdates () {
        this.checkingForUpdate = true
        try {
            this.updateAvailable = await this.updater.check()
        } catch (e) {
            await this.platform.showMessageBox({ type: 'warning', message: String(e), buttons: ['OK'] })
        } finally {
            this.checkingForUpdate = false
        }
    }

    showReleaseNotes () {
        this.app.openNewTabRaw({
            type: ReleaseNotesComponent,
        })
    }
}
