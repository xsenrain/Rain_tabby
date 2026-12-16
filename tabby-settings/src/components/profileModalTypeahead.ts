import { Provider, SkipSelf } from '@angular/core'
import { NgbTypeaheadConfig } from '@ng-bootstrap/ng-bootstrap'
import { ConfigService } from 'tabby-core'

/** Keep autocomplete menus outside scrollable Apple form bodies, including provider fields. */
export const PROFILE_MODAL_TYPEAHEAD: Provider = {
    provide: NgbTypeaheadConfig,
    deps: [[new SkipSelf(), NgbTypeaheadConfig], ConfigService],
    useFactory: (defaults: NgbTypeaheadConfig, config: ConfigService): NgbTypeaheadConfig => {
        if (config.store.appearance.theme !== 'Apple Design') {
            return defaults
        }
        return Object.assign(new NgbTypeaheadConfig(), defaults, { container: 'body' })
    },
}
