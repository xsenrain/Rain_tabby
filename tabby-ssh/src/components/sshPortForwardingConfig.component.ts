/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { Component, Input, Output, EventEmitter } from '@angular/core'
import { ConfigService } from 'tabby-core'
import { ForwardedPortConfig, PortForwardType } from '../api'

/** @hidden */
@Component({
    selector: 'ssh-port-forwarding-config',
    templateUrl: './sshPortForwardingConfig.component.pug',
    styleUrls: ['./sshPortForwardingConfig.component.scss'],
})
export class SSHPortForwardingConfigComponent {
    @Input() model: ForwardedPortConfig[]
    @Input() inModal = false
    @Output() forwardAdded = new EventEmitter<ForwardedPortConfig>()
    @Output() forwardRemoved = new EventEmitter<ForwardedPortConfig>()
    newForward: ForwardedPortConfig
    PortForwardType = PortForwardType
    forwardTypes = [PortForwardType.Local, PortForwardType.Remote, PortForwardType.Dynamic]
    showAppleForm = false

    constructor (
        private config: ConfigService,
    ) {
        this.reset()
    }

    get appleDesign (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    forwardsOfType (type: PortForwardType): ForwardedPortConfig[] {
        return this.model.filter(fw => fw.type === type)
    }

    openAppleForm (): void {
        this.reset()
        this.showAppleForm = true
    }

    reset () {
        this.newForward = {
            type: PortForwardType.Local,
            host: '127.0.0.1',
            port: 8000,
            targetAddress: '127.0.0.1',
            targetPort: 80,
            description: '',
        }
    }

    async addForward () {
        try {
            this.forwardAdded.emit(this.newForward)
            this.reset()
        } catch (e) {
            console.error(e)
        }
    }

    remove (fw: ForwardedPortConfig) {
        this.forwardRemoved.emit(fw)
        this.newForward = fw
    }
}
