export default defineNuxtRouteMiddleware(async () => {
  const user = useSupabaseUser()
  
  if (!user.value) {
    return navigateTo('/login')
  }
  
  try {
    const response = await $fetch('/api/auth/profile')
    if (response.profile?.role !== 'admin') {
      return navigateTo('/')
    }
  } catch {
    return navigateTo('/')
  }
})
