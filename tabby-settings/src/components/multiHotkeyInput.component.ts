import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { HotkeyInputModalComponent } from './hotkeyInputModal.component'
import { Hotkey } from 'tabby-core'
import { getKeycaps } from './hotkeyPresentation'

/** @hidden */
@Component({
    selector: 'multi-hotkey-input',
    templateUrl: './multiHotkeyInput.component.pug',
    styleUrls: ['./multiHotkeyInput.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MultiHotkeyInputComponent {
    @Input() hotkeys: Hotkey[] = []
    @Input() appleDesign = false
    @Output() hotkeysChange = new EventEmitter()
    getKeycaps = getKeycaps

    constructor (
        private ngbModal: NgbModal,
    ) { }

    ngOnChanges (): void {
        this.hotkeys = this.hotkeys.map(hotkey => typeof hotkey.strokes === 'string' ? { ...hotkey, strokes: [hotkey.strokes] } : hotkey)
    }

    editItem (index: number, event?: MouseEvent): void {
        if (event && event.button !== 0) { return } // Ignore non-left clicks
        this.ngbModal.open(HotkeyInputModalComponent, this.appleDesign ? { centered: true } : {}).result.then((newStrokes: string[]) => {
            if (this.hotkeys[index]) {
                this.hotkeys[index].strokes = newStrokes
                this.storeUpdatedHotkeys()
            }
        }, () => undefined)
    }

    addItem (): void {
        this.ngbModal.open(HotkeyInputModalComponent, this.appleDesign ? { centered: true } : {}).result.then((value: string[]) => {
            this.hotkeys = [...this.hotkeys, { strokes: value, isDuplicate: false }]
            this.storeUpdatedHotkeys()
        }, () => undefined)
    }

    removeItem (index: number, event?: MouseEvent): void {
        if (event && event.button !== 0) { return } // Ignore non-left clicks
        this.hotkeys = this.hotkeys.filter((_, i) => i !== index)
        this.storeUpdatedHotkeys()
    }

    private storeUpdatedHotkeys () {
        this.hotkeysChange.emit(this.hotkeys)
    }

    // eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
    protected castAny = (x: any): any => x
}
