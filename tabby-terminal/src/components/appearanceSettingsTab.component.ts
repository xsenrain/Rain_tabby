/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { Observable, debounceTime, distinctUntilChanged, map } from 'rxjs'
import { debounce } from 'utils-decorators/dist/esm/debounce/debounce'

import { Component, ElementRef, HostBinding, ViewChild } from '@angular/core'
import { ConfigService, getCSSFontFamily, PlatformService, ThemesService } from 'tabby-core'

/** @hidden */
@Component({
    templateUrl: './appearanceSettingsTab.component.pug',
    styleUrls: ['./appearanceSettingsTab.component.scss'],
})
export class AppearanceSettingsTabComponent {
    fonts: string[] = []
    cssDraft = ''
    cssSaveFailed = false
    cssSaving = false
    private cssEditing = false
    private initialCss = ''
    private cssLineCache = { count: 0, numbers: '' }
    @ViewChild('cssDraftInput') cssDraftInput?: ElementRef<HTMLTextAreaElement>
    @ViewChild('cssEditButton') cssEditButton?: ElementRef<HTMLButtonElement>

    constructor (
        public config: ConfigService,
        public themes: ThemesService,
        private platform: PlatformService,
    ) { }

    get appleDesign (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    @HostBinding('class.apple-css-editing') get appleCssEditing (): boolean {
        return this.appleDesign && this.cssEditing
    }

    get cssLineNumbers (): string {
        const count = (this.cssDraft.match(/\n/g)?.length ?? 0) + 1
        if (count !== this.cssLineCache.count) {
            this.cssLineCache = {
                count,
                numbers: Array.from({ length: count }, (_, i) => i + 1).join('\n'),
            }
        }
        return this.cssLineCache.numbers
    }

    openCssEditor (): void {
        if (!this.appleDesign) {
            return
        }
        this.initialCss = this.config.store.appearance.css ?? ''
        this.cssDraft = this.initialCss
        this.cssSaveFailed = false
        this.cssEditing = true
        setTimeout(() => this.cssDraftInput?.nativeElement.focus())
    }

    closeCssEditor (): void {
        if (this.cssSaving) {
            return
        }
        this.cssEditing = false
        this.cssDraft = ''
        this.cssSaveFailed = false
        setTimeout(() => this.cssEditButton?.nativeElement.focus())
    }

    async saveCssDraft (): Promise<void> {
        if (!this.appleCssEditing || this.cssSaving) {
            return
        }
        const currentCss = this.config.store.appearance.css ?? ''
        if (currentCss !== this.initialCss) {
            this.cssSaveFailed = true
            return
        }
        if (this.cssDraft === currentCss) {
            this.closeCssEditor()
            return
        }
        const draft = this.cssDraft
        this.cssSaving = true
        this.config.store.appearance.css = draft
        try {
            await this.config.save()
        } catch {
            if (this.config.store.appearance.css === draft) {
                this.config.store.appearance.css = currentCss
            }
            this.cssSaveFailed = true
            return
        } finally {
            this.cssSaving = false
        }
        this.closeCssEditor()
    }

    async ngOnInit () {
        this.fonts = await this.platform.listFonts()
    }

    fontAutocomplete = (text$: Observable<string>) => {
        return text$.pipe(
            debounceTime(200),
            distinctUntilChanged(),
            map(query => this.fonts.filter(v => new RegExp(query, 'gi').test(v))),
            map(list => Array.from(new Set(list))),
        )
    }

    getPreviewFontFamily () {
        return getCSSFontFamily(this.config.store)
    }

    @debounce(500)
    saveConfiguration (requireRestart?: boolean) {
        this.config.save()
        if (requireRestart) {
            this.config.requestRestart()
        }
    }

    fixFontSize () {
        this.config.store.terminal.fontSize = Math.min(
            50,
            Math.max(
                5,
                this.config.store.terminal.fontSize,
            ),
        )
    }
}
