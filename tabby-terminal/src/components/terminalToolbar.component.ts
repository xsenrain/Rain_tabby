/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { marker as _ } from '@biesbjerg/ngx-translate-extract-marker'
import { Component, HostBinding, HostListener, Input } from '@angular/core'
import { AppService, CommandLocation, CommandService, PlatformService, SplitTabComponent, TranslateService } from 'tabby-core'
import { BaseTerminalTabComponent } from '../api/baseTerminalTab.component'

/** @hidden */
@Component({
    selector: 'terminal-toolbar',
    templateUrl: './terminalToolbar.component.pug',
    styleUrls: ['./terminalToolbar.component.scss'],
})
export class TerminalToolbarComponent {
    @Input() tab: BaseTerminalTabComponent<any>

    splitting = false
    closingPane = false

    constructor (
        private app: AppService,
        private commands: CommandService,
        private platform: PlatformService,
        private translate: TranslateService,
    ) { }

    @HostBinding('class.apple-terminal') get appleDesign (): boolean {
        return this.tab.config.store.appearance.theme === 'Apple Design'
    }

    get splitParent (): SplitTabComponent|null {
        return this.tab.parent instanceof SplitTabComponent ? this.tab.parent : null
    }

    async splitRight (): Promise<void> {
        const parent = this.splitParent
        if (!parent || this.splitting) {
            return
        }

        this.splitting = true
        try {
            await parent.splitTab(this.tab, 'r')
        } finally {
            this.splitting = false
        }
    }

    async showMore (event: MouseEvent): Promise<void> {
        // Use the same commands as the tab header, scoped to the pane that was clicked.
        const parent = this.tab.topmostParent
        const contexts = parent ? [{ tab: parent }, { tab: this.tab }] : [{ tab: this.tab }]
        const menu = await this.commands.buildContextMenu(contexts, CommandLocation.TabHeaderMenu)
        if (this.tab.enableToolbar) {
            menu.unshift({
                label: this.tab.pinToolbar ? this.translate.instant('Unpin toolbar') : this.translate.instant('Pin toolbar'),
                click: () => this.tab.togglePinToolbar(),
            }, { type: 'separator' })
        }
        this.platform.popupContextMenu(menu, event)
    }

    get maximizePaneLabel (): string {
        return this.translate.instant(this.splitParent?.getMaximizedTab() === this.tab ? _('Restore pane') : _('Maximize the active pane'))
    }

    togglePaneMaximize (event: MouseEvent): void {
        event.stopPropagation()
        const parent = this.splitParent
        if (parent && this.shouldShowDragHandle) {
            parent.focus(this.tab)
            parent.maximize(parent.getMaximizedTab() === this.tab ? null : this.tab)
        }
    }

    private isPaneClosable (): boolean {
        return !this.tab.effectivelyPinned && this.shouldShowDragHandle
    }

    async closePane (event: MouseEvent): Promise<void> {
        event.stopPropagation()
        if (this.closingPane || !this.isPaneClosable()) {
            return
        }

        this.closingPane = true
        try {
            if (await this.tab.canClose() && this.isPaneClosable()) {
                this.tab.destroy()
            }
        } finally {
            this.closingPane = false
        }
    }

    onTabDragStart (): void {
        this.app.emitTabDragStarted(this.tab)
    }

    onTabDragEnd (): void {
        setTimeout(() => {
            this.app.emitTabDragEnded()
            this.app.emitTabsChanged()
        })
    }

    get shouldShowDragHandle (): boolean {
        return this.tab.topmostParent instanceof SplitTabComponent && this.tab.topmostParent.getAllTabs().length > 1
    }

    @HostListener('mouseenter') onMouseEnter () {
        this.tab.showToolbar()
    }

    @HostListener('mouseleave') onMouseLeave () {
        this.tab.hideToolbar()
    }
}
