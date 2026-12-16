import { Component, Input, Output, EventEmitter, HostBinding } from '@angular/core'
import { TranslateService } from '@ngx-translate/core'
import { ConfigService } from '../services/config.service'
import { DirectoryDownload, FileDownload, FileTransfer, PlatformService } from '../api/platform'

/** @hidden */
@Component({
    selector: 'transfers-menu',
    templateUrl: './transfersMenu.component.pug',
    styleUrls: ['./transfersMenu.component.scss'],
})
export class TransfersMenuComponent {
    @Input() transfers: FileTransfer[]
    @Output() transfersChange = new EventEmitter<FileTransfer[]>()
    @HostBinding('class.vibrant') get isVibrant (): boolean {
        return this.config.store.appearance.vibrancy
    }

    @HostBinding('class.apple-transfer-menu') get appleDesign (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    constructor (
        private config: ConfigService,
        private platform: PlatformService,
        private translate: TranslateService,
    ) { }

    isDownload (transfer: FileTransfer): boolean {
        return transfer instanceof FileDownload || (transfer instanceof DirectoryDownload && this.appleDesign)
    }

    getProgress (transfer: FileTransfer): number {
        const size = transfer.getSize()
        if (size <= 0) {
            return transfer.isComplete() ? 100 : 0
        }
        return Math.round(100 * transfer.getCompletedBytes() / size)
    }

    isActive (transfer: FileTransfer): boolean {
        return !transfer.isCancelled() && !transfer.isComplete()
    }

    showTransfer (transfer: FileTransfer): void {
        const fp = transfer['filePath']
        if (fp) {
            this.platform.showItemInFolder(fp)
        }
    }

    removeTransfer (transfer: FileTransfer): void {
        if (this.isActive(transfer)) {
            transfer.cancel()
        }
        this.transfers = this.transfers.filter(x => x !== transfer)
        this.transfersChange.emit(this.transfers)
    }

    async removeAll (): Promise<void> {
        // A new transfer may start while the confirmation dialog is open.
        const transfers = [...this.transfers]
        if (transfers.some(x => this.isActive(x))) {
            if ((await this.platform.showMessageBox({
                type: 'warning',
                message: this.translate.instant('There are active file transfers'),
                buttons: [
                    this.translate.instant('Abort all'),
                    this.translate.instant('Do not abort'),
                ],
                defaultId: 1,
                cancelId: 1,
            })).response !== 0) {
                return
            }
        }
        for (const t of transfers) {
            this.removeTransfer(t)
        }
    }
}
