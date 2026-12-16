/* eslint-disable @typescript-eslint/explicit-module-boundary-types */
import { Component, HostBinding } from '@angular/core'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import { BaseComponent, VaultService, VaultSecret, Vault, PlatformService, ConfigService, VAULT_SECRET_TYPE_FILE, PromptModalComponent, VaultFileSecret, TranslateService } from 'tabby-core'
import { SetVaultPassphraseModalComponent } from './setVaultPassphraseModal.component'
import { ShowSecretModalComponent } from './showSecretModal.component'


/** @hidden */
@Component({
    selector: 'vault-settings-tab',
    templateUrl: './vaultSettingsTab.component.pug',
})
export class VaultSettingsTabComponent extends BaseComponent {
    vaultContents: Vault|null = null
    VAULT_SECRET_TYPE_FILE = VAULT_SECRET_TYPE_FILE
    searchTerm = ''
    vaultActionError: string|null = null
    private loadGeneration = 0
    @HostBinding('class.content-box') true

    constructor (
        public vault: VaultService,
        public config: ConfigService,
        private platform: PlatformService,
        private ngbModal: NgbModal,
        private translate: TranslateService,
    ) {
        super()
        if (vault.isOpen()) {
            this.loadVault()
        }
    }

    get appleDesign (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    async loadVault (): Promise<void> {
        const generation = ++this.loadGeneration
        this.vaultActionError = null
        try {
            const content = await this.vault.load()
            if (generation === this.loadGeneration) {
                this.vaultContents = content
            }
        } catch (error) {
            if (generation !== this.loadGeneration || (error instanceof Error && error.message === 'Vault unlock cancelled')) {
                return
            }
            this.vaultContents = null
            this.vaultActionError = this.translate.instant('Could not open the vault.')
        }
    }

    lockVault (): void {
        this.loadGeneration++
        this.vault.forgetPassphrase()
        this.vaultContents = null
        this.vaultActionError = null
        this.searchTerm = ''
    }

    get filteredSecrets (): VaultSecret[] {
        const term = this.searchTerm.toLowerCase()
        return this.vaultContents?.secrets.filter(
            secret => this.getSecretLabel(secret).toLowerCase().includes(term),
        ) ?? []
    }

    async enableVault () {
        const modal = this.ngbModal.open(SetVaultPassphraseModalComponent)
        modal.componentInstance.appleDesign = this.appleDesign
        const newPassphrase = await modal.result.catch(() => null)
        if (newPassphrase) {
            await this.vault.setEnabled(true, newPassphrase)
            this.vaultContents = await this.vault.load(newPassphrase)
        }
    }

    async disableVault () {
        if ((await this.platform.showMessageBox(
            {
                type: 'warning',
                message: this.translate.instant('Delete vault contents?'),
                buttons: [
                    this.translate.instant('Delete'),
                    this.translate.instant('Keep'),
                ],
                defaultId: 1,
                cancelId: 1,
            },
        )).response === 0) {
            await this.vault.setEnabled(false)
            this.lockVault()
        }
    }

    async changePassphrase () {
        if (!this.vaultContents) {
            await this.loadVault()
        }
        if (!this.vaultContents) {
            return
        }
        const contents = this.vaultContents
        const storage = this.vault.store
        const generation = this.loadGeneration
        this.vaultActionError = null
        const modal = this.ngbModal.open(SetVaultPassphraseModalComponent)
        modal.componentInstance.appleDesign = this.appleDesign
        modal.componentInstance.changingPassphrase = true
        const newPassphrase = await modal.result.catch(() => null)
        if (!newPassphrase) {
            return
        }
        if (generation !== this.loadGeneration || this.vaultContents !== contents || !storage || storage !== this.vault.store) {
            if (this.vaultContents === contents) {
                this.vaultContents = null
            }
            this.vaultActionError = this.translate.instant('The vault changed. Reopen it before changing the master passphrase.')
            return
        }
        try {
            await this.vault.save(contents, newPassphrase)
        } catch {
            this.vaultActionError = this.translate.instant('Could not change the master passphrase.')
        }
    }

    async toggleConfigEncrypted () {
        this.config.store.encrypted = !this.config.store.encrypted
        try {
            await this.config.save()
        } catch (e) {
            this.config.store.encrypted = !this.config.store.encrypted
            throw e
        }
    }

    getSecretLabel (secret: VaultSecret) {
        if (secret.type === 'ssh:password') {
            return this.translate.instant('SSH password for {user}@{host}:{port}', (secret as any).key)
        }
        if (secret.type === 'ssh:key-passphrase') {
            return this.translate.instant('Passphrase for a private key with hash {hash}...', { hash: (secret as any).key.hash.substring(0, 8) })
        }
        if (secret.type === VAULT_SECRET_TYPE_FILE) {
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
            return this.translate.instant('File: {description}', (secret as VaultFileSecret).key)
        }
        // A plugin's secret: listed by the description its key carries, when it has one
        if (typeof (secret.key as any).description === 'string' && (secret.key as any).description) {
            return (secret.key as any).description
        }
        return this.translate.instant('Unknown secret of type {type} for {key}', { type: secret.type, key: JSON.stringify(secret.key) })
    }

    showSecret (secret: VaultSecret) {
        if (!this.vaultContents) {
            return
        }
        const modal = this.ngbModal.open(ShowSecretModalComponent)
        modal.componentInstance.title = this.getSecretLabel(secret)
        modal.componentInstance.appleDesign = this.appleDesign
        modal.componentInstance.secret = secret

    }

    removeSecret (secret: VaultSecret) {
        if (!this.vaultContents) {
            return
        }
        this.vaultContents.secrets = this.vaultContents.secrets.filter(x => x !== secret)
        this.vault.removeSecret(secret.type, secret.key)
    }

    async replaceFileContent (secret: VaultFileSecret) {
        const transfers = await this.platform.startUpload()
        if (!transfers.length) {
            return
        }
        await this.vault.updateSecret(secret, {
            ...secret,
            value: Buffer.from(await transfers[0].readAll()).toString('base64'),
        })
        this.loadVault()
    }

    async renameFile (secret: VaultFileSecret) {
        const modal = this.ngbModal.open(PromptModalComponent)
        modal.componentInstance.prompt = this.translate.instant('New name')
        modal.componentInstance.value = secret.key.description

        const description = (await modal.result.catch(() => null))?.value
        if (!description) {
            return
        }

        await this.vault.updateSecret(secret, {
            ...secret,
            key: {
                ...secret.key,
                description,
            },
        })

        this.loadVault()
    }

    async exportFile (secret: VaultFileSecret) {
        this.vault.forgetPassphrase()

        // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion
        secret = (await this.vault.getSecret(secret.type, secret.key)) as VaultFileSecret

        const content = Buffer.from(secret.value, 'base64')
        const download = await this.platform.startDownload(secret.key.description, 0o600, content.length)

        if (download) {
            await download.write(content)
            download.close()
        }
    }

    castAny = (x: any) => x
}
