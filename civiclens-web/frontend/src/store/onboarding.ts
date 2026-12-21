import { readStored, writeStored } from './storage'

const KEY = 'civiclens.onboarding'

/** The step a person has reached, or null when there is nothing (left) to show. */
export function onboardingStep(userId: string): number | null {
  const step = readStored(KEY)[userId]
  return typeof step === 'number' ? step : null
}

export const saveOnboardingStep = (userId: string, step: number) => writeStored(KEY, { ...readStored(KEY), [userId]: step })

export function finishOnboarding(userId: string): void {
  writeStored(KEY, Object.fromEntries(Object.entries(readStored(KEY)).filter(([id]) => id !== userId)))
}
