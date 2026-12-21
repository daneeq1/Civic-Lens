import { create } from 'zustand'

/** How the last session on this page ended: signed out by choice, or by the server. */
type Reason = 'left' | 'expired' | null

/** Read by the guards on the way to the sign-in, then forgotten. */
export const useSessionEnd = create<{ reason: Reason; set: (reason: Reason) => void }>((set) => ({
  reason: null,
  set: (reason) => set({ reason }),
}))
