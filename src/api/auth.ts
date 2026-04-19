import request from '@/utils/request'

export interface LoginParams {
  username: string
  password: string
}

export interface RegisterParams {
  username: string
  password: string
  confirm_password: string
  nickname?: string
}

export interface User {
  id: number
  username: string
  nickname: string
  avatar: string
  domain: string
  storage_used: number
  created_at: string
}

export interface TokenInfo {
  access_token: string
  expires_in: number
}

export interface LoginResult {
  message: string
  user: User
  token: TokenInfo
}

export const authApi = {
  login: (data: LoginParams) => request.post<LoginResult>('/auth/login', data),
  register: (data: RegisterParams) => request.post('/auth/register', data),
  logout: () => request.post('/auth/logout'),
  profile: () => request.get<{ user: User }>('/auth/profile'),
  changePassword: (data: { old_password: string; new_password: string }) =>
    request.put('/auth/password', data),
}
