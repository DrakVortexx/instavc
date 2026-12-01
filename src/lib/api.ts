const API_BASE = process.env.NEXT_PUBLIC_API_URL || ''

export async function apiRequest(
  endpoint: string,
  options: RequestInit = {}
) {
  const token = localStorage.getItem('token')

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (options.headers) {
    Object.assign(headers, options.headers)
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error || 'Request failed')
  }

  return response.json()
}

export const auth = {
  register: (username: string, email: string, password: string) =>
    apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    }),

  login: (email: string, password: string) =>
    apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
}

export const servers = {
  getAll: () => apiRequest('/api/servers'),
  create: (name: string, icon_url?: string) =>
    apiRequest('/api/servers', {
      method: 'POST',
      body: JSON.stringify({ name, icon_url }),
    }),
  getChannels: (serverId: string) =>
    apiRequest(`/api/servers/${serverId}/channels`),
}

export const messages = {
  get: (channelId: string) =>
    apiRequest(`/api/channels/${channelId}/messages`),
  create: (channelId: string, content: string) =>
    apiRequest(`/api/channels/${channelId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
}
