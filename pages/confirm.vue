<template>
  <div class="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center p-6">
    <div class="w-full max-w-md">
      <div class="bg-white rounded-3xl shadow-2xl p-8 text-center">
        <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-slate-800 mb-2">{{ message }}</h1>
        <p class="text-slate-500 mb-6">{{ submessage }}</p>
        <NuxtLink to="/login" class="inline-block bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold py-3 px-8 rounded-xl transition shadow-lg">
          Go to Login
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ ssr: false })

const client = useSupabaseClient()
const router = useRouter()

const message = ref('Confirming your email...')
const submessage = ref('Please wait')

onMounted(async () => {
  try {
    await client.auth.getSession()
    message.value = 'Email confirmed!'
    submessage.value = 'You can now sign in to your account'
  } catch (e) {
    message.value = 'Confirmation complete'
    submessage.value = 'Please sign in to continue'
  }
})
</script>

