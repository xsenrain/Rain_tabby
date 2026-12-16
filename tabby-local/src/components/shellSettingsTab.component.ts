import { Component, HostBinding } from '@angular/core'
import { WIN_BUILD_CONPTY_SUPPORTED, WIN_BUILD_BUNDLED_CONPTY_SUPPORTED, isWindowsBuild, ConfigService, PartialProfile, ProfilesService } from 'tabby-core'
import { LocalProfile } from '../api'
import { LocalProfilesService } from '../profiles'

/** @hidden */
@Component({
    templateUrl: './shellSettingsTab.component.pug',
})
export class ShellSettingsTabComponent {
    isConPTYAvailable: boolean
    isBundledConPTYAvailable: boolean
    builtinShells: PartialProfile<LocalProfile>[] = []

    @HostBinding('class.content-box') true

    constructor (
        public config: ConfigService,
        private localProfiles: LocalProfilesService,
        private profiles: ProfilesService,
    ) {
        this.isConPTYAvailable = isWindowsBuild(WIN_BUILD_CONPTY_SUPPORTED)
        this.isBundledConPTYAvailable = isWindowsBuild(WIN_BUILD_BUNDLED_CONPTY_SUPPORTED)
    }

    get appleDesign (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    async ngOnInit (): Promise<void> {
        if (this.appleDesign) {
            this.builtinShells = await this.localProfiles.getBuiltinProfiles().catch(() => [])
        }
    }

    openShell (profile: PartialProfile<LocalProfile>): void {
        this.profiles.openNewTabForProfile(profile)
    }
}
