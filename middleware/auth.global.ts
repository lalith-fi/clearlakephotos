export default defineNuxtRouteMiddleware((to) => {
  const user = useSupabaseUser()
  
  // Public pages that don't require auth
  const publicPages = ['/login', '/register', '/confirm']
  
  // If going to a public page, allow
  if (publicPages.includes(to.path)) {
    // If already logged in, redirect to home
    if (user.value) {
      return navigateTo('/')
    }
    return
  }
  
  // If not logged in, redirect to login
  if (!user.value) {
    return navigateTo('/login')
  }
})

