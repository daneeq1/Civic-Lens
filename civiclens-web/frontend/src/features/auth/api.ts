import { useMutation } from '@tanstack/react-query'
import type { LoginInput, RegisterInput, UserDto } from '@civiclens/shared'
import { switchUser } from '@/app/queryClient'
import { api } from '@/services/api'
import { saveOnboardingStep } from '@/store/onboarding'

const silent = { silent: true }

export const useLogin = () =>
  useMutation({ mutationFn: (data: LoginInput) => api.post<UserDto>('/auth/login', data), onSuccess: (user) => switchUser(user), meta: silent })

export const useRegister = () =>
  useMutation({
    mutationFn: (data: RegisterInput) => api.post<UserDto>('/auth/register', data),
    onSuccess: (user) => {
      saveOnboardingStep(user.id, 0)
      switchUser(user)
    },
    meta: silent,
  })

export const useForgotPassword = () =>
  useMutation({ mutationFn: (data: { email: string }) => api.post('/auth/forgot-password', data), meta: silent })

export const useResetPassword = () =>
  useMutation({ mutationFn: (data: { token: string; password: string }) => api.post('/auth/reset-password', data), meta: silent })
