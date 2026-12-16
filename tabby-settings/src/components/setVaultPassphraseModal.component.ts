import { Component, Input, ViewChild, ElementRef } from '@angular/core'
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap'

/** @hidden */
@Component({
    templateUrl: './setVaultPassphraseModal.component.pug',
})
export class SetVaultPassphraseModalComponent {
    @Input() appleDesign = false
    @Input() changingPassphrase = false
    passphrase: string
    confirmation = ''
    showPassphrase = false
    @ViewChild('input') input: ElementRef

    constructor (
        private modalInstance: NgbActiveModal,
    ) { }

    ngOnInit (): void {
        setTimeout(() => {
            this.input.nativeElement.focus()
        })
    }

    get canSubmit (): boolean {
        return !!this.passphrase && (!this.appleDesign || this.passphrase === this.confirmation)
    }

    ok (): void {
        if (this.appleDesign && !this.canSubmit) {
            return
        }
        this.modalInstance.close(this.passphrase)
    }

    cancel (): void {
        this.modalInstance.close(null)
    }
}
