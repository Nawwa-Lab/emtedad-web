'use client'

import { AreasInput } from '@/components/AreasInput'
import { Form } from '@/components/Form'
import { UsernameField } from '@/components/UsernameField'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/toast'
import { useRouter } from '@/i18n/navigation'
import { authApi } from '@/services/auth'
import type { CurrentUserProfile } from '@/services/auth/types'
import type { Member } from '@/services/members/types'
import { zodResolver } from '@hookform/resolvers/zod'
import { Camera } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'
import { Controller, useFormContext } from 'react-hook-form'
import { z } from 'zod'

const usernamePattern = /^[a-z][a-z0-9._]{1,28}[a-z0-9]$/

function editProfileSchema(t: (key: string) => string) {
  return z.object({
    username: z
      .string()
      .refine((v) => !v || usernamePattern.test(v), { message: t('usernameInvalid') })
      .optional()
      .or(z.literal('')),
    firstName: z.string().min(1, t('required')).max(100, t('nameMax')),
    lastName: z.string().min(1, t('required')).max(100, t('nameMax')),
    headline: z.string().max(100).optional().or(z.literal('')),
    bio: z.string().optional().or(z.literal('')),
    skills: z.array(z.string()),
    areasOfExpertise: z.array(z.string()),
  })
}

type EditProfileValues = z.infer<ReturnType<typeof editProfileSchema>>

function SubmitButton({
  label,
  savingLabel,
  hasNewPhoto,
}: {
  label: string
  savingLabel: string
  hasNewPhoto: boolean
}) {
  const { formState } = useFormContext<EditProfileValues>()
  const { isDirty, isValid, isSubmitting } = formState
  const hasChanges = isDirty || hasNewPhoto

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
  member: Member
  user: CurrentUserProfile['account']
}

export function EditProfileForm({ member, user }: Props) {
  const t = useTranslations('editProfile')
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const schema = editProfileSchema(t)

  const [firstName, ...lastParts] = (member.name || '').split(' ')
  const lastName = lastParts.join(' ')

  const defaultValues: EditProfileValues = {
    username: user.username ?? '',
    firstName: user.first ?? firstName ?? '',
    lastName: user.last ?? lastName ?? '',
    headline: member.headline ?? '',
    bio: member.bio ?? '',
    skills: member.skills ?? [],
    areasOfExpertise: member.areasOfExpertise ?? [],
  }

  const handleSubmit = async (data: EditProfileValues) => {
    try {
      if (avatarFile) {
        await authApi.uploadProfilePhoto(avatarFile)
      }
      await authApi.updateProfile({
        username: data.username || undefined,
        firstName: data.firstName,
        lastName: data.lastName,
        headline: data.headline || undefined,
        bio: data.bio || undefined,
        skills: data.skills.length > 0 ? data.skills : undefined,
        areasOfExpertise: data.areasOfExpertise.length > 0 ? data.areasOfExpertise : undefined,
      })
      toast.add({ title: t('saved') })
      router.push(`/member/${user.uuid}`)
    } catch {
      toast.add({ title: t('error') })
    }
  }

  const displayName = member.name || user.first || ''

  return (
    <Card className="bg-surface p-7">
      <div className="mb-7 flex items-center gap-5">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="group relative cursor-pointer"
          aria-label={t('changeAvatar')}
        >
          <Avatar color="gold" size="xl" effect="3d" className="size-24 border-3">
            <AvatarImage src={avatarPreview ?? member.profilePhotoUrl ?? ''} alt={displayName} />
            <AvatarFallback className="font-display text-4xl">
              {displayName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-ink/40 opacity-0 transition-opacity group-hover:opacity-100">
            <Camera className="size-7 text-surface" strokeWidth={2.5} />
          </span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarChange}
          className="hidden"
        />
        <div>
          <p className="font-display text-xl leading-tight">{displayName}</p>
          {user.username && (
            <p className="mt-0.5 font-body text-sm font-semibold text-soft" dir="ltr">
              @{user.username}
            </p>
          )}
        </div>
      </div>

      <Form
        resolver={zodResolver(schema)}
        defaultValues={defaultValues}
        mode="onChange"
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        <Controller
          name="username"
          render={({ field }) => (
            <UsernameField
              value={field.value ?? ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              currentUsername={user.username}
              label={t('username')}
              placeholder={t('usernamePlaceholder')}
              hintText={t('usernameHint')}
              availableText={t('usernameAvailable')}
              takenText={t('usernameTaken')}
              inputId="edit-username"
            />
          )}
        />

        <div className="grid gap-6 sm:grid-cols-2">
          <Form.Control name="firstName" label={t('firstName')}>
            {(field) => (
              <Input
                id="edit-first-name"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          </Form.Control>

          <Form.Control name="lastName" label={t('lastName')}>
            {(field) => (
              <Input
                id="edit-last-name"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
              />
            )}
          </Form.Control>
        </div>

        <Form.Control name="headline" label={t('headline')}>
          {(field) => (
            <Input
              id="edit-headline"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder={t('headlinePlaceholder')}
            />
          )}
        </Form.Control>

        <Form.Control name="bio" label={t('bio')}>
          {(field) => (
            <Textarea
              id="edit-bio"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              placeholder={t('bioPlaceholder')}
            />
          )}
        </Form.Control>

        <Form.Control name="skills" label={t('skills')}>
          {(field) => (
            <AreasInput
              value={field.value}
              onChange={field.onChange}
              placeholder={t('skillsPlaceholder')}
              removeLabel={(tag) => t('removeTag', { tag })}
            />
          )}
        </Form.Control>

        <Form.Control name="areasOfExpertise" label={t('areasOfExpertise')}>
          {(field) => (
            <AreasInput
              value={field.value}
              onChange={field.onChange}
              placeholder={t('areasPlaceholder')}
              removeLabel={(tag) => t('removeTag', { tag })}
            />
          )}
        </Form.Control>

        <SubmitButton label={t('submit')} savingLabel={t('saving')} hasNewPhoto={!!avatarFile} />
      </Form>
    </Card>
  )
}
