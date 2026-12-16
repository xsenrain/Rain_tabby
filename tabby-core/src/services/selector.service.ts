
import { Injectable } from '@angular/core'
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap'

import { SelectorModalComponent } from '../components/selectorModal.component'
import { SelectorOption } from '../api/selector'

@Injectable({ providedIn: 'root' })
export class SelectorService {
    private current: NgbModalRef|null = null

    get active (): boolean {
        return !!this.current
    }

    /** @hidden */
    private constructor (
        private ngbModal: NgbModal,
    ) { }

    show <T> (name: string, options: SelectorOption<T>[], appearance: 'standard' | 'profile-templates' | 'command-palette' = 'standard'): Promise<T> {
        const modal = this.ngbModal.open(SelectorModalComponent, appearance === 'profile-templates'
            ? { centered: true, scrollable: true, ariaLabelledBy: 'profile-template-title', windowClass: 'apple-profile-template-window' }
            : appearance === 'command-palette' ? { centered: true, ariaLabelledBy: 'command-palette-title', windowClass: 'apple-command-palette-window' } : undefined)
        this.current = modal
        const clearCurrent = () => {
            if (this.current === modal) {
                this.current = null
            }
        }
        modal.result.then(clearCurrent, clearCurrent)
        const instance: SelectorModalComponent<T> = modal.componentInstance
        instance.name = name
        instance.profileTemplates = appearance === 'profile-templates'
        instance.commandPalette = appearance === 'command-palette'
        instance.options = options
        return modal.result as Promise<T>
    }
}
