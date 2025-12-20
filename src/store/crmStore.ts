import { create } from 'zustand'

export type CustomerNote = {
  id: string
  message: string
  createdAt: string
}

export type CustomerProfile = {
  id: string
  name: string
  email: string
  tags: string[]
  lifetimeValue: number
  notes: CustomerNote[]
  lastContactedAt?: string
}

type CRMStore = {
  profiles: Record<string, CustomerProfile>
  upsertProfile: (profile: CustomerProfile) => void
  appendNote: (userId: string, note: CustomerNote) => void
  markContact: (userId: string, isoDate: string) => void
}

export const useCrmStore = create<CRMStore>((set) => ({
  profiles: {},
  upsertProfile: (profile) =>
    set((state) => ({
      profiles: {
        ...state.profiles,
        [profile.id]: profile,
      },
    })),
  appendNote: (userId, note) =>
    set((state) => {
      const profile = state.profiles[userId]
      if (!profile) return state

      return {
        profiles: {
          ...state.profiles,
          [userId]: {
            ...profile,
            notes: [...profile.notes, note],
          },
        },
      }
    }),
  markContact: (userId, isoDate) =>
    set((state) => {
      const profile = state.profiles[userId]
      if (!profile) return state

      return {
        profiles: {
          ...state.profiles,
          [userId]: {
            ...profile,
            lastContactedAt: isoDate,
          },
        },
      }
    }),
}))
