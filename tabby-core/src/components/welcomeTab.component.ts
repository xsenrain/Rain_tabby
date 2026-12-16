/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { Component, HostBinding, Injector } from '@angular/core'
import { TranslateService } from '@ngx-translate/core'
import { BaseTabComponent } from './baseTab.component'
import { ConfigService } from '../services/config.service'
import { LocaleService } from '../services/locale.service'
import { appleWelcomeWaves, startPageShortcut } from './startPage.util'

/** @hidden */
@Component({
    selector: 'welcome-page',
    templateUrl: './welcomeTab.component.pug',
    styleUrls: ['./welcomeTab.component.scss'],
})
export class WelcomeTabComponent extends BaseTabComponent {
    enableGlobalHotkey = true
    allLanguages = LocaleService.allLanguages
    readonly waves = appleWelcomeWaves
    readonly modeOptions = [
        { value: 'auto', label: 'Follow system' },
        { value: 'light', label: 'Always light' },
        { value: 'dark', label: 'Always dark' },
    ] as const

    @HostBinding('class.apple-welcome') get appleDesign (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    get globalShortcut (): string {
        return startPageShortcut(this.config.store.hotkeys, 'toggle-window')
    }

    chooseMode (mode: 'auto'|'light'|'dark'): void {
        this.config.store.appearance.interfaceMode = mode
        this.config.save()
    }

    constructor (
        public config: ConfigService,
        public locale: LocaleService,
        translate: TranslateService,
        injector: Injector,
    ) {
        super(injector)
        this.setTitle(translate.instant('Welcome'))
        if (this.appleDesign) {
            this.icon = 'fas fa-th-large'
        }
    }

    async closeAndDisable () {
        this.config.store.enableWelcomeTab = false
        this.config.store.pluginBlacklist = []
        if (!this.enableGlobalHotkey) {
            this.config.store.hotkeys['toggle-window'] = []
        }
        await this.config.save()
        this.destroy()
    }
}
