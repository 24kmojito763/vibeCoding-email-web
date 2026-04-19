import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi, type User } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<User | null>(null)

  const isLoggedIn = computed(() => !!token.value)
  const userEmail = computed(() =>
    user.value ? `${user.value.username}@${user.value.domain}` : ''
  )

  async function login(username: string, password: string) {
    const res = await authApi.login({ username, password })
    token.value = res.token.access_token
    user.value = res.user
    localStorage.setItem('token', res.token.access_token)
    return res
  }

  async function register(username: string, password: string, confirmPassword: string, nickname?: string) {
    const res = await authApi.register({
      username,
      password,
      confirm_password: confirmPassword,
      nickname,
    })
    return res
  }

  async function fetchProfile() {
    if (!token.value) return
    try {
      const res = await authApi.profile()
      user.value = res.user
    } catch {
      logout()
    }
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
  }

  function setToken(t: string) {
    token.value = t
    localStorage.setItem('token', t)
  }

  return {
    token,
    user,
    isLoggedIn,
    userEmail,
    login,
    register,
    logout,
    fetchProfile,
    setToken,
  }
})
