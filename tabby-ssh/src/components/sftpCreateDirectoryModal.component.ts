import { Component, Input } from '@angular/core'
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap'
import { BaseComponent, ConfigService } from 'tabby-core'

/** @hidden */
@Component({
    templateUrl: './sftpCreateDirectoryModal.component.pug',
    styleUrls: ['./sftpActionModal.component.scss'],
})
export class SFTPCreateDirectoryModalComponent extends BaseComponent {
    directoryName: string
    @Input() parentPath: string

    constructor (
        private modalInstance: NgbActiveModal,
        private config: ConfigService,
    ) {
        super()
    }

    get appleDesign (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    create (): void {
        this.modalInstance.close(this.directoryName)
    }

    cancel (): void {
        this.modalInstance.close('')
    }
}
