'use client'

import { AreasInput } from '@/components/AreasInput'
import { Form } from '@/components/Form'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DatePicker } from '@/components/ui/date-picker'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/toast'
import { useRouter } from '@/i18n/navigation'
import { organizationClientApi } from '@/services/organizations/client'
import type { Organization } from '@/services/organizations/types'
import { zodResolver } from '@hookform/resolvers/zod'
import { Camera, ImageIcon, Plus, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { z } from 'zod'

function editOrgSchema(t: (key: string) => string) {
  return z.object({
    legalName: z.string().min(1, t('required')).max(255, t('nameMax')),
    mission: z.string().optional().or(z.literal('')),
    description: z.string().optional().or(z.literal('')),
    areasOfWork: z.array(z.string()),
    country: z.string().optional().or(z.literal('')),
    city: z.string().optional().or(z.literal('')),
    foundationDate: z.string().optional().or(z.literal('')),
    websiteUrl: z.string().url(t('invalidUrl')).optional().or(z.literal('')),
    socialLinks: z.array(z.string()),
  })
}

type EditOrgValues = z.infer<ReturnType<typeof editOrgSchema>>

function SubmitButton({
  label,
  savingLabel,
  hasNewImages,
}: {
  label: string
  savingLabel: string
  hasNewImages: boolean
}) {
  const { formState } = useFormContext<EditOrgValues>()
  const { isDirty, isValid, isSubmitting } = formState
  const hasChanges = isDirty || hasNewImages

  return (
    <Button
      type="submit"
      disabled={!hasChanges || !isValid || isSubmitting}
      className="w-full sm:w-auto"
    >
      {isSubmitting ? savingLabel : label}
    </Button>
  )
}

type Props = {
  organization: Organization
}

export function EditOrganizationForm({ organization }: Props) {
  const t = useTranslations('editOrganization')
  const router = useRouter()
  const logoInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  const schema = editOrgSchema(t)

  const socialLinksArray = organization.socialLinks
    ? Object.values(organization.socialLinks).filter(Boolean)
    : []

  const defaultValues: EditOrgValues = {
    legalName: organization.legalName,
    mission: organization.mission ?? '',
    description: organization.description ?? '',
    areasOfWork: organization.areasOfWork ?? [],
    country: organization.country ?? '',
    city: organization.city ?? '',
    foundationDate: organization.foundationDate?.slice(0, 10) ?? '',
    websiteUrl: organization.websiteUrl ?? '',
    socialLinks: socialLinksArray,
  }

  const handleSubmit = async (data: EditOrgValues) => {
    try {
      const orgId = organization.organizationId

      if (logoFile) {
        await organizationClientApi.uploadLogo(orgId, logoFile)
      }
      if (coverFile) {
        await organizationClientApi.uploadCover(orgId, coverFile)
      }

      const socialLinksObj: Record<string, string> = {}
      data.socialLinks.forEach((link, i) => {
        if (link) socialLinksObj[`link_${i}`] = link
      })

      await organizationClientApi.update(orgId, {
        legalName: data.legalName,
        mission: data.mission || undefined,
        description: data.description || undefined,
        areasOfWork: data.areasOfWork.length > 0 ? data.areasOfWork : undefined,
        country: data.country || undefined,
        city: data.city || undefined,
        foundationDate: data.foundationDate || undefined,
        websiteUrl: data.websiteUrl || undefined,
        socialLinks: Object.keys(socialLinksObj).length > 0 ? socialLinksObj : undefined,
      })

      toast.add({ title: t('saved') })
      router.push(`/organization/${orgId}`)
    } catch {
      toast.add({ title: t('error') })
    }
  }

  return (
    <Card className="bg-surface p-7">
      <div className="mb-7 space-y-5">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => logoInputRef.current?.click()}
            className="group relative cursor-pointer"
            aria-label={t('changeLogo')}
          >
            <Avatar color="gold" size="xl" effect="3d" shape="square" className="size-24 border-3">
              <AvatarImage
                src={logoPreview ?? organization.logoUrl ?? ''}
                alt={organization.legalName}
              />
              <AvatarFallback className="font-display text-4xl">
                {organization.legalName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="absolute inset-0 flex items-center justify-center rounded-panel bg-ink/40 opacity-0 transition-opacity group-hover:opacity-100">
              <Camera className="size-7 text-surface" strokeWidth={2.5} />
            </span>
          </button>
          <input
            ref={logoInputRef}
            type="file"
            accept="image/*"
            onChange={handleLogoChange}
            className="hidden"
          />
          <div>
            <p className="font-display text-xl leading-tight">{organization.legalName}</p>
            <button
              type="button"
              onClick={() => logoInputRef.current?.click()}
              className="mt-1 font-body text-sm font-bold text-red hover:underline"
            >
              {t('changeLogo')}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => coverInputRef.current?.click()}
          className="group relative h-32 w-full cursor-pointer overflow-hidden rounded-panel border-3 border-ink bg-blue"
          aria-label={t('changeCover')}
        >
          {coverPreview || organization.coverImageUrl ? (
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url(${coverPreview ?? organization.coverImageUrl})`,
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <ImageIcon className="size-10 text-surface/60" />
            </div>
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-ink/40 opacity-0 transition-opacity group-hover:opacity-100">
            <Camera className="size-8 text-surface" strokeWidth={2.5} />
          </span>
        </button>
        <input
          ref={coverInputRef}
          type="file"
          accept="image/*"
          onChange={handleCoverChange}
          className="hidden"
        />
      </div>

      <Form
        resolver={zodResolver(schema)}
        defaultValues={defaultValues}
        mode="onChange"
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <Form.Control name="legalName" label={t('legalName')}>
          {(field) => (
            <Input
              id="edit-legal-name"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        </Form.Control>

        <Form.Control name="description" label={t('description')}>
          {(field) => (
            <Textarea
              id="edit-description"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder={t('descriptionPlaceholder')}
            />
          )}
        </Form.Control>

        <Form.Control name="mission" label={t('mission')}>
          {(field) => (
            <Textarea
              id="edit-mission"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder={t('missionPlaceholder')}
            />
          )}
        </Form.Control>

        <Form.Control name="areasOfWork" label={t('areasOfWork')}>
          {(field) => (
            <AreasInput
              value={field.value}
              onChange={field.onChange}
              placeholder={t('areasPlaceholder')}
              removeLabel={(tag) => t('removeTag', { tag })}
            />
          )}
        </Form.Control>

        <div className="grid gap-6 sm:grid-cols-2">
          <Form.Control name="country" label={t('country')}>
            {(field) => (
              <Input
                id="edit-country"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder={t('countryPlaceholder')}
              />
            )}
          </Form.Control>

          <Form.Control name="city" label={t('city')}>
            {(field) => (
              <Input
                id="edit-city"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                placeholder={t('cityPlaceholder')}
              />
            )}
          </Form.Control>
        </div>

        <Form.Control name="foundationDate" label={t('foundationDate')}>
          {(field, fieldState) => (
            <DatePicker
              id="edit-foundation-date"
              placeholder={t('foundationDatePlaceholder')}
              captionLayout="dropdown"
              startMonth={new Date(1900, 0)}
              endMonth={new Date()}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid}
            />
          )}
        </Form.Control>

        <Form.Control name="websiteUrl" label={t('websiteUrl')}>
          {(field) => (
            <Input
              id="edit-website"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder={t('websitePlaceholder')}
              dir="ltr"
            />
          )}
        </Form.Control>

        <SocialLinksField />

        <SubmitButton
          label={t('submit')}
          savingLabel={t('saving')}
          hasNewImages={!!logoFile || !!coverFile}
        />
      </Form>
    </Card>
  )
}

function SocialLinksField() {
  const t = useTranslations('editOrganization')
  const { watch, setValue } = useFormContext<EditOrgValues>()
  const links = watch('socialLinks')

  const addLink = () => {
    setValue('socialLinks', [...links, ''], { shouldDirty: true })
  }

  const removeLink = (index: number) => {
    setValue(
      'socialLinks',
      links.filter((_, i) => i !== index),
      { shouldDirty: true },
    )
  }

  const updateLink = (index: number, value: string) => {
    const updated = [...links]
    updated[index] = value
    setValue('socialLinks', updated, { shouldDirty: true })
  }

  return (
    <div className="space-y-3">
      <p className="font-body text-sm font-bold">{t('socialLinks')}</p>
      {links.map((link, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input
            value={link}
            onChange={(e) => updateLink(i, e.target.value)}
            placeholder={t('socialPlaceholder')}
            dir="ltr"
            className="flex-1"
          />
          <button
            type="button"
            onClick={() => removeLink(i)}
            className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-ink hover:bg-red hover:text-surface"
            aria-label={t('removeSocialLink')}
          >
            <X className="size-4" strokeWidth={3} />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={addLink}
        className="inline-flex items-center gap-1.5 font-body text-sm font-bold text-red hover:underline"
      >
        <Plus className="size-4" strokeWidth={3} />
        {t('addSocialLink')}
      </button>
    </div>
  )
}
