import { Component } from '@angular/core'
import { DomSanitizer } from '@angular/platform-browser'
import { firstBy } from 'thenby'
import { HomeBaseService } from '../services/homeBase.service'
import { CommandService } from '../services/commands.service'
import { Command, CommandLocation } from '../api/commands'
import { HostAppService, Platform } from '../api/hostApp'
import { ConfigService } from '../services/config.service'
import { startPageShortcut } from './startPage.util'

/** @hidden */
@Component({
    selector: 'start-page',
    templateUrl: './startPage.component.pug',
    styleUrls: ['./startPage.component.scss'],
})
export class StartPageComponent {
    readonly system: string
    readonly waves = Array.from({ length: 35 }, (_, i) =>
        `M-20 ${143 + i * 4} C260 ${16 + i * 7} 353 ${405 - i * 6} 610 ${224 + i * 3} S920 ${92 + i * 6} 1120 ${136 + i * 4}`)

    commands: Command[] = []

    constructor (
        private domSanitizer: DomSanitizer,
        public homeBase: HomeBaseService,
        private config: ConfigService,
        host: HostAppService,
        commands: CommandService,
    ) {
        this.system = host.platform === Platform.Web ? host.platform : `${host.platform} ${process.arch}`
        commands.getCommands({}).then(c => {
            this.commands = c.filter(x => x.locations.includes(CommandLocation.StartPage))
            this.commands.sort(firstBy(x => x.weight ?? 0))
        })
    }

    get appleDesign (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    shortcut (command: Command): string {
        return startPageShortcut(this.config.store.hotkeys, command.hotkey)
    }

    sanitizeIcon (icon?: string): any {
        return this.domSanitizer.bypassSecurityTrustHtml(icon ?? '')
    }

    // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
    buttonsTrackBy (_, btn: Command): any {
        return btn.label + btn.icon
    }
}
