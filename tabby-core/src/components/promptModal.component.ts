import { Component, Input, ViewChild, ElementRef } from '@angular/core'
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap'
import { ConfigService } from '../services/config.service'

/** @hidden */
@Component({
    templateUrl: './promptModal.component.pug',
    styleUrls: ['./promptModal.component.scss'],
})
export class PromptModalComponent {
    @Input() appearance?: { title: string; account?: string; fieldLabel: string; submitLabel: string; labelHidden?: boolean }

    @Input() value: string
    @Input() prompt: string|undefined
    @Input() password: boolean
    @Input() remember: boolean
    @Input() showRememberCheckbox: boolean
    @ViewChild('input') input: ElementRef

    constructor (
        private modalInstance: NgbActiveModal,
        private config: ConfigService,
    ) { }

    get presentation (): PromptModalComponent['appearance'] {
        return this.config.store.appearance.theme === 'Apple Design' ? this.appearance : undefined
    }

    ngOnInit (): void {
        setTimeout(() => {
            this.input.nativeElement.focus()
        })
    }

    ok (): void {
        this.modalInstance.close({
            value: this.value,
            remember: this.remember,
        })
    }

    cancel (): void {
        this.modalInstance.close(null)
    }
}
