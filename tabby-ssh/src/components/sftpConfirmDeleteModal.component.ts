import { Component, Input } from '@angular/core'
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap'

/** Only presents the existing delete confirmation; no SFTP operations here. */
@Component({
    templateUrl: './sftpConfirmDeleteModal.component.pug',
    styleUrls: ['./sftpActionModal.component.scss'],
})
export class SFTPConfirmDeleteModalComponent {
    @Input() itemName: string
    @Input() fullPath: string

    constructor (public modal: NgbActiveModal) { }
}
