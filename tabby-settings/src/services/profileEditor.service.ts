import { Injectable } from '@angular/core'
import { NgbModal } from '@ng-bootstrap/ng-bootstrap'
import deepClone from 'clone-deep'
import { ConfigService, ProfileEditor, Profile, SelectorService, ProfilesService, PlatformService, PartialProfile, ProfileProvider, TranslateService, ProfileGroup, PartialProfileGroup } from 'tabby-core'
import { EditProfileModalComponent } from '../components/editProfileModal.component'
import { EditProfileGroupModalComponent, EditProfileGroupModalComponentResult } from '../components/editProfileGroupModal.component'

interface EditableGroup extends ProfileGroup {
    collapsed?: boolean
    children?: PartialProfileGroup<ProfileGroup>[]
}

@Injectable()
export class ProfileEditorService implements ProfileEditor {
    constructor (
        private config: ConfigService,
        private profilesService: ProfilesService,
        private selector: SelectorService,
        private ngbModal: NgbModal,
        private platform: PlatformService,
        private translate: TranslateService,
    ) { }

    private get appleDesign (): boolean {
        return this.config.store.appearance.theme === 'Apple Design'
    }

    async newProfile (base?: PartialProfile<Profile>, groupId?: string): Promise<void> {
        if (!base) {
            let profiles = await this.profilesService.getProfiles()
            profiles = profiles.filter(x => !x.id || !this.config.store.profileBlacklist.includes(x.id))
            base = await this.selector.show(
                this.translate.instant('Select a base profile to use as a template'),
                profiles.map(p => ({
                    icon: p.icon ?? undefined,
                    description: this.profilesService.getDescription(p) ?? undefined,
                    name: p.group ? `${this.profilesService.resolveProfileGroupName(p.group)} / ${p.name}` : p.name,
                    group: p.isTemplate ? this.translate.instant('Template') : this.translate.instant('Duplicate an existing profile'),
                    result: p,
                    weight: p.isTemplate ? 0 : 1,
                })),
                this.appleDesign ? 'profile-templates' : 'standard',
            ).catch(() => undefined)
            if (!base) {
                return
            }
        }
        const baseProfile: PartialProfile<Profile> = deepClone(base)
        delete baseProfile.id
        if (groupId !== undefined || base.isBuiltin) {
            baseProfile.group = groupId ?? ''
        }
        if (base.isTemplate) {
            baseProfile.name = ''
        } else if (!base.isBuiltin) {
            baseProfile.name = this.translate.instant('{name} copy', base)
        }
        baseProfile.isBuiltin = false
        baseProfile.isTemplate = false
        const result = await this.showProfileEditModal(baseProfile, base.isTemplate || base.isBuiltin ? 'New profile' : 'Duplicate profile')
        if (!result) {
            return
        }
        if (!result.name) {
            const cfgProxy = this.profilesService.getConfigProxyForProfile(result)
            result.name = this.profilesService.providerForProfile(result)?.getSuggestedName(cfgProxy) ?? this.translate.instant('{name} copy', base)
        }
        await this.profilesService.newProfile(result)
        await this.config.save()
    }

    async editProfile (profile: PartialProfile<Profile>): Promise<void> {
        const result = await this.showProfileEditModal(profile)
        if (!result) {
            return
        }
        await this.profilesService.writeProfile(result)
        await this.config.save()
    }

    async showProfileEditModal (profile: PartialProfile<Profile>, title = 'Edit profile'): Promise<PartialProfile<Profile>|null> {
        const modal = this.ngbModal.open(
            EditProfileModalComponent,
            this.appleDesign ? { size: 'xl', centered: true, scrollable: true, windowClass: 'apple-profile-form-window apple-connection-editor-window', ariaLabelledBy: 'edit-profile-title' } : { size: 'lg' },
        )
        const provider = this.profilesService.providerForProfile(profile)
        if (!provider) {
            throw new Error('Cannot edit a profile without a provider')
        }
        modal.componentInstance.partialProfile = deepClone(profile)
        modal.componentInstance.title = title
        modal.componentInstance.profileProvider = provider

        const result = await modal.result.catch(() => null)
        if (!result) {
            return null
        }

        result.type = provider.id
        return result
    }

    async deleteProfile (profile: PartialProfile<Profile>): Promise<void> {
        if ((await this.platform.showMessageBox(
            {
                type: 'warning',
                message: this.translate.instant('Delete "{name}"?', profile),
                buttons: [
                    this.translate.instant('Delete'),
                    this.translate.instant('Keep'),
                ],
                defaultId: 1,
                cancelId: 1,
            },
        )).response === 0) {
            await this.profilesService.deleteProfile(profile)
            await this.config.save()
        }
    }

    async newProfileGroup (parentGroupId?: string): Promise<void> {
        await this.editProfileGroup({
            parentGroupId,
            id: 'new',
            name: '',
            icon: 'far fa-folder',
        })
    }

    async editProfileGroup (group: PartialProfileGroup<EditableGroup>): Promise<void> {
        const model = { ...group }
        delete model.children
        delete model.collapsed
        delete model.profiles
        const result = await this.showProfileGroupEditModal(model)
        if (!result) {
            return
        }

        await this.profilesService.writeProfileGroup(result)
        await this.config.save()
    }

    async showProfileGroupEditModal (group: PartialProfileGroup<EditableGroup>): Promise<PartialProfileGroup<EditableGroup>|null> {
        const modal = this.ngbModal.open(
            EditProfileGroupModalComponent,
            this.appleDesign ? { centered: true, scrollable: true, windowClass: 'apple-profile-form-window', ariaLabelledBy: 'edit-profile-group-title' } : { size: 'lg' },
        )

        modal.componentInstance.group = deepClone(group)
        modal.componentInstance.providers = this.profilesService.getProviders()

        const result: EditProfileGroupModalComponentResult<EditableGroup> | null = await modal.result.catch(() => null)
        if (!result) {
            return null
        }

        if (result.provider) {
            return this.editProfileGroupDefaults(result.group, result.provider)
        }

        return result.group
    }

    private async editProfileGroupDefaults (group: PartialProfileGroup<EditableGroup>, provider: ProfileProvider<Profile>): Promise<PartialProfileGroup<EditableGroup>|null> {
        const modal = this.ngbModal.open(
            EditProfileModalComponent,
            this.appleDesign ? { size: 'lg', centered: true, scrollable: true, windowClass: 'apple-profile-form-window apple-connection-editor-window', ariaLabelledBy: 'edit-profile-title' } : { size: 'lg' },
        )
        const model = group.defaults?.[provider.id] ?? {}
        model.type = provider.id
        modal.componentInstance.partialProfile = Object.assign({}, model)
        modal.componentInstance.profileProvider = provider
        modal.componentInstance.defaultsMode = 'group'

        const result = await modal.result.catch(() => null)
        if (result) {
            // Fully replace the config
            for (const k in model) {
                // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
                delete model[k]
            }
            Object.assign(model, result)
            if (!group.defaults) {
                group.defaults = {}
            }
            group.defaults[provider.id] = model
        }
        return this.showProfileGroupEditModal(group)
    }
}
