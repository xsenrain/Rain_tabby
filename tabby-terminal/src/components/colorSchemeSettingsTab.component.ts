import { Component } from '@angular/core'
import { ConfigService, PlatformService } from 'tabby-core'

/** @hidden */
@Component({
    templateUrl: './colorSchemeSettingsTab.component.pug',
    styleUrls: ['./colorSchemeSettingsTab.component.scss'],
})
export class ColorSchemeSettingsTabComponent {
    defaultTab: 'dark'|'light' = 'dark'
    applePaletteMode: 'dark'|'light' = 'dark'
    advancedOpen = false

    get appleDesign (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    constructor (
        platform: PlatformService,
        public config: ConfigService,
    ) {
        const mode = this.config.store.appearance.colorSchemeMode
        if (mode === 'dark' || mode === 'light') {
            this.defaultTab = mode
        } else {
            this.defaultTab = platform.getTheme()
        }
        this.applePaletteMode = this.defaultTab
    }
}
