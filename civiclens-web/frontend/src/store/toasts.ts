import { create } from 'zustand'
import { errorMessage } from '@/services/api'

export interface Toast {
  id: number
  text: string
  tone: 'success' | 'error' | 'warning' | 'info'
}
interface ToastStore {
  toasts: Toast[]
  /** Open dialogs, newest last. Only their content can be seen and read, so messages appear inside. */
  dialogs: HTMLElement[]
  show: (text: string, tone?: Toast['tone']) => void
  dismiss: (id: number) => void
  /** Returns what to call when the dialog closes. */
  opened: (dialog: HTMLElement) => () => void
}

const LIFETIME_MS = 5000
let nextId = 1

export const useToasts = create<ToastStore>((set, get) => ({
  toasts: [],
  dialogs: [],
  show: (text, tone = 'info') => {
    const id = nextId++
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, tone }] }))
    setTimeout(() => get().dismiss(id), LIFETIME_MS)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  opened: (dialog) => {
    set((s) => ({ dialogs: [...s.dialogs, dialog] }))
    return () => set((s) => ({ dialogs: s.dialogs.filter((d) => d !== dialog) }))
  },
}))

export const toast = {
  success: (text: string) => useToasts.getState().show(text, 'success'),
  info: (text: string) => useToasts.getState().show(text),
  warning: (text: string) => useToasts.getState().show(text, 'warning'),
  error: (error: unknown) =>
    useToasts.getState().show(typeof error === 'string' ? error : errorMessage(error), 'error'),
}
