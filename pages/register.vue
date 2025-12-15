<template>
  <div class="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-emerald-50 flex items-center justify-center p-6">
    <div class="w-full max-w-md">
      <div class="bg-white rounded-3xl shadow-2xl p-8">
        <div class="text-center mb-8">
          <img src="/full_logo.png" alt="Clear Lakes Photos" class="h-16 w-auto mx-auto mb-4" />
          <h1 class="text-2xl font-bold text-slate-800">Create account</h1>
          <p class="text-slate-500 mt-1">Join Clear Lakes Photos</p>
        </div>
        
        <form @submit.prevent="handleRegister" class="space-y-5">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">Email</label>
            <input v-model="email" type="email" required class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition" placeholder="you@example.com" />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">Password</label>
            <input v-model="password" type="password" required minlength="6" class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition" placeholder="••••••••" />
            <p class="text-xs text-slate-400 mt-1">Must be at least 6 characters</p>
          </div>
          
          <div v-if="error" class="bg-red-50 border border-red-200 text-red-600 text-sm p-4 rounded-xl">{{ error }}</div>
          <div v-if="success" class="bg-green-50 border border-green-200 text-green-600 text-sm p-4 rounded-xl">{{ success }}</div>
          
          <button type="submit" :disabled="loading" class="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3.5 rounded-xl transition disabled:opacity-50">
            {{ loading ? 'Creating account...' : 'Create Account' }}
          </button>
        </form>
        
        <div class="mt-8 text-center">
          <p class="text-slate-500">Already have an account? <NuxtLink to="/login" class="text-teal-600 hover:text-teal-700 font-semibold ml-1">Sign in</NuxtLink></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ ssr: false })

const client = useSupabaseClient()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const success = ref('')

const handleRegister = async () => {
  loading.value = true
  error.value = ''
  success.value = ''
  
  try {
    const { data, error: authError } = await client.auth.signUp({
      email: email.value,
      password: password.value,
      options: {
        emailRedirectTo: window.location.origin + '/confirm'
      }
    })
    
    if (authError) {
      error.value = authError.message
      return
    }
    
    if (data.user) {
      success.value = 'Account created! Please check your email to confirm.'
    }
  } catch (e: any) {
    error.value = 'An unexpected error occurred'
  } finally {
    loading.value = false
  }
}
</script>

