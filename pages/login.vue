<template>
  <div class="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-emerald-50 flex items-center justify-center p-6">
    <div class="w-full max-w-md">
      <div class="bg-white rounded-3xl shadow-2xl p-8">
        <div class="text-center mb-8">
          <img src="/full_logo.png" alt="Clear Lakes Photos" class="h-16 w-auto mx-auto mb-4" />
          <h1 class="text-2xl font-bold text-slate-800">Welcome back</h1>
          <p class="text-slate-500 mt-1">Sign in to your account</p>
        </div>

        <div v-if="bannedError" class="bg-red-50 border border-red-200 text-red-600 text-sm p-4 rounded-xl mb-6">
          Your account has been banned. Contact an administrator.
        </div>
        
        <form @submit.prevent="handleLogin" class="space-y-5">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">Email</label>
            <input v-model="email" type="email" required class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition" placeholder="you@example.com" />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">Password</label>
            <input v-model="password" type="password" required class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition" placeholder="••••••••" />
          </div>
          
          <div v-if="error" class="bg-red-50 border border-red-200 text-red-600 text-sm p-4 rounded-xl">{{ error }}</div>
          
          <button type="submit" :disabled="loading" class="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3.5 rounded-xl transition disabled:opacity-50">
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>
        
        <div class="mt-8 text-center">
          <p class="text-slate-500">Don't have an account? <NuxtLink to="/register" class="text-teal-600 hover:text-teal-700 font-semibold ml-1">Create one</NuxtLink></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ ssr: false })

const client = useSupabaseClient()
const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const bannedError = computed(() => route.query.error === 'banned')

const handleLogin = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const { data, error: authError } = await client.auth.signInWithPassword({
      email: email.value,
      password: password.value
    })
    
    if (authError) {
      error.value = authError.message
      return
    }
    
    if (data.user) {
      // Check if user is banned
      const response = await $fetch('/api/auth/profile')
      
      if (response.profile?.is_banned) {
        await client.auth.signOut()
        error.value = 'Your account has been banned. Contact an administrator.'
        return
      }
      
      router.push('/')
    }
  } catch (e: any) {
    error.value = 'An unexpected error occurred'
  } finally {
    loading.value = false
  }
}
</script>

