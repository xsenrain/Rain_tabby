import { Component, HostBinding } from '@angular/core'
import { ConfigService, HostAppService, Platform, PlatformService, altKeyName, metaKeyName } from 'tabby-core'

/** @hidden */
@Component({
    templateUrl: './terminalSettingsTab.component.pug',
})
export class TerminalSettingsTabComponent {
    Platform = Platform
    altKeyName = altKeyName
    metaKeyName = metaKeyName
    inputDetails = false

    @HostBinding('class.content-box') true

    constructor (
        public config: ConfigService,
        public hostApp: HostAppService,
        private platform: PlatformService,
    ) { }

    get appleDesign (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    setInputDetails (show: boolean, event: MouseEvent): void {
        this.inputDetails = show
        if (event.currentTarget instanceof HTMLElement) {
            event.currentTarget.closest('.tab-content')?.scrollTo({ top: 0 })
        }
    }

    openWSLVolumeMixer (): void {
        this.platform.openPath('sndvol.exe')
        this.platform.exec('wsl.exe', ['tput', 'bel'])
    }
}
