"use client"

import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

type SessionState<TUser> = {
    accessToken: string | null
    user: TUser | null
    hydrated: boolean
    setSession: (accessToken: string, user: TUser) => void
    clearSession: () => void
    setHydrated: (hydrated: boolean) => void
}

type SessionStoreOptions = {
    storageKey: string
}

export function createSessionStore<TUser>({ storageKey }: SessionStoreOptions) {
    return create<SessionState<TUser>>()(
        persist(
            (set) => ({
                accessToken: null,
                user: null,
                hydrated: false,
                setSession: (accessToken, user) => set({ accessToken, user }),
                clearSession: () => set({ accessToken: null, user: null }),
                setHydrated: (hydrated) => set({ hydrated }),
            }),
            {
                name: storageKey,
                storage: createJSONStorage(() => localStorage),
                partialize: (state) => ({
                    accessToken: state.accessToken,
                    user: state.user,
                }),
                onRehydrateStorage: () => (state) => state?.setHydrated(true),
            }
        )
    )
}
