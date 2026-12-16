/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import deepEqual from 'deep-equal'
import { marker as _ } from '@biesbjerg/ngx-translate-extract-marker'

import { Component, Inject, Input, ChangeDetectionStrategy, ChangeDetectorRef, HostBinding } from '@angular/core'
import { ConfigService, PlatformService, TerminalColorScheme, TranslateService } from 'tabby-core'
import { TerminalColorSchemeProvider } from '../api/colorSchemeProvider'

_('Search color schemes')

/** @hidden */
@Component({
    selector: 'color-scheme-settings-for-mode',
    templateUrl: './colorSchemeSettingsForMode.component.pug',
    styleUrls: ['./colorSchemeSettingsForMode.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColorSchemeSettingsForModeComponent {
    @Input() configKey: 'colorScheme'|'lightColorScheme'

    @Input() stockColorSchemes: TerminalColorScheme[] = []
    @Input() customColorSchemes: TerminalColorScheme[] = []
    @Input() allColorSchemes: TerminalColorScheme[] = []
    @Input() filter = ''
    @Input() editing = false
    colorIndexes = [...new Array(16).keys()]
    readonly accentIndexes = [9, 10, 11, 12, 13, 14, 15]

    currentStockScheme: TerminalColorScheme|null = null
    currentCustomScheme: TerminalColorScheme|null = null
    private draft: TerminalColorScheme|null = null

    @HostBinding('class.content-box') true

    constructor (
        @Inject(TerminalColorSchemeProvider) private colorSchemeProviders: TerminalColorSchemeProvider[],
        private changeDetector: ChangeDetectorRef,
        private platform: PlatformService,
        private translate: TranslateService,
        public config: ConfigService,
    ) { }

    async ngOnInit () {
        this.stockColorSchemes = (await Promise.all(this.config.enabledServices(this.colorSchemeProviders).map(x => x.getSchemes()))).reduce((a, b) => a.concat(b))
        this.stockColorSchemes.sort((a, b) => a.name.localeCompare(b.name))
        this.customColorSchemes = this.config.store.terminal.customColorSchemes
        this.changeDetector.markForCheck()

        this.update()
    }

    ngOnChanges () {
        this.update()
    }

    selectScheme (scheme: TerminalColorScheme) {
        this.config.store.terminal[this.configKey] = this.appleDesign ? this.copyScheme(scheme) : { ...scheme }
        this.config.save()
        this.cancelEditing()
        this.update()
    }

    update () {
        this.currentCustomScheme = this.findMatchingScheme(this.config.store.terminal[this.configKey], this.customColorSchemes)
        this.currentStockScheme = this.findMatchingScheme(this.config.store.terminal[this.configKey], this.stockColorSchemes)
        this.allColorSchemes = this.customColorSchemes.concat(this.stockColorSchemes)
        this.changeDetector.markForCheck()
    }

    editScheme () {
        if (this.appleDesign) {
            this.draft = this.copyScheme(this.config.store.terminal[this.configKey])
        }
        this.editing = true
    }

    saveScheme () {
        const draft = this.draft
        const scheme = draft ?? this.config.store.terminal[this.configKey]
        this.customColorSchemes = this.customColorSchemes.filter(x => x.name !== scheme.name)
        this.customColorSchemes.push(scheme)
        if (draft) {
            this.config.store.terminal[this.configKey] = this.copyScheme(draft)
        }
        this.config.store.terminal.customColorSchemes = this.customColorSchemes
        this.config.save()
        this.cancelEditing()
        this.update()
    }

    cancelEditing () {
        this.draft = null
        this.editing = false
    }

    get appleDesign (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    get editableScheme (): TerminalColorScheme {
        return this.draft ?? this.config.store.terminal[this.configKey]
    }

    get currentColorScheme (): TerminalColorScheme {
        return this.currentCustomScheme ?? this.currentStockScheme ?? this.config.store.terminal[this.configKey]
    }

    get visibleColorSchemes (): TerminalColorScheme[] {
        const current = this.currentColorScheme
        const ordered = [current, ...this.allColorSchemes.filter(scheme => scheme !== current)]
        const query = this.filter.trim().toLowerCase()
        return query ? ordered.filter(scheme => scheme.name.toLowerCase().includes(query)) : ordered
    }

    onColorChange (): void {
        if (this.draft) {
            // Change the preview's OnPush input without saving unfinished changes.
            this.draft = this.copyScheme(this.draft)
        } else {
            this.config.save()
        }
    }

    private copyScheme (scheme: TerminalColorScheme): TerminalColorScheme {
        return { ...scheme, colors: [...scheme.colors] }
    }

    async deleteScheme (scheme: TerminalColorScheme) {
        if ((await this.platform.showMessageBox(
            {
                type: 'warning',
                message: this.translate.instant('Delete "{name}"?', scheme),
                buttons: [
                    this.translate.instant('Delete'),
                    this.translate.instant('Keep'),
                ],
                defaultId: 1,
                cancelId: 1,
            },
        )).response === 0) {
            this.customColorSchemes = this.customColorSchemes.filter(x => x.name !== scheme.name)
            this.config.store.terminal.customColorSchemes = this.customColorSchemes
            this.config.save()
            this.update()
        }
    }

    getCurrentSchemeName () {
        return (this.currentCustomScheme ?? this.currentStockScheme)?.name ?? 'Custom'
    }

    findMatchingScheme (scheme: TerminalColorScheme, schemes: TerminalColorScheme[]) {
        return schemes.find(x => deepEqual(x, scheme)) ?? null
    }

    colorsTrackBy (index) {
        return index
    }
}
