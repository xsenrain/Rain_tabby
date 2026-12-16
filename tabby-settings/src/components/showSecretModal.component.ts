import { Component, Input } from '@angular/core'
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap'
import { TranslateService, NotificationsService, VaultFileSecret } from 'tabby-core'

/** @hidden */
@Component({
    templateUrl: './showSecretModal.component.pug',
})
export class ShowSecretModalComponent {
    @Input() appleDesign = false
    @Input() title: string
    @Input() secret: VaultFileSecret
    revealSecret = false

    constructor (
        public modalInstance: NgbActiveModal,
        private notifications: NotificationsService,
        private translate: TranslateService,
    ) { }

    close (): void {
        this.modalInstance.dismiss()
    }

    copySecret (): void {
        navigator.clipboard.writeText(this.secret.value)
        // Show a notification
        this.notifications.info(this.translate.instant('Copied to clipboard'))
    }
}
