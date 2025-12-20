import { useMemo } from 'react'
import { useCrmStore } from '@/store'
import type { CustomerProfile } from '@/store/crmStore'

const FALLBACK_ID = 'unknown'

export const useCrmProfile = (fallbackProfile: Omit<CustomerProfile, 'id'>) => {
  const upsertProfile = useCrmStore((state) => state.upsertProfile)
  const appendNote = useCrmStore((state) => state.appendNote)
  const profiles = useCrmStore((state) => state.profiles)

  return useMemo(
    () => ({
      getOrCreateProfile: (preferredId?: string) => {
        const id = preferredId ?? FALLBACK_ID
        const profile = profiles[id]
        if (profile) {
          return profile
        }

        const newProfile: CustomerProfile = {
          id,
          ...fallbackProfile,
          notes: fallbackProfile.notes ?? [],
        }

        upsertProfile(newProfile)
        return newProfile
      },
      appendInteractionNote: (userId: string, message: string) => {
        appendNote(userId, {
          id: crypto.randomUUID(),
          message,
          createdAt: new Date().toISOString(),
        })
      },
    }),
    [appendNote, fallbackProfile, profiles, upsertProfile],
  )
}
