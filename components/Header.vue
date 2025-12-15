<template>
  <header class="bg-white border-b border-slate-200 shadow-sm">
    <div class="container mx-auto px-6 py-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-8">
          <NuxtLink to="/" class="flex items-center space-x-3">
            <img src="/full_logo.png" alt="Clear Lakes Photos" class="h-10 w-auto" />
          </NuxtLink>
          <nav class="flex space-x-1">
            <NuxtLink to="/" class="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition font-medium">Gallery</NuxtLink>
            <NuxtLink to="/upload" class="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition font-medium">Upload</NuxtLink>
            <NuxtLink v-if="isAdmin" to="/admin" class="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition font-medium">Admin</NuxtLink>
          </nav>
        </div>
        <div class="flex items-center space-x-4">
          <div class="flex items-center space-x-2">
            <div class="w-8 h-8 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center text-sm font-bold">
              {{ userInitial }}
            </div>
            <span class="text-sm text-slate-600">{{ userEmail }}</span>
          </div>
          <span v-if="isAdmin" class="bg-emerald-100 text-emerald-700 text-xs px-2 py-1 rounded-full font-semibold">Admin</span>
          <button @click="handleLogout" class="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg transition font-medium">
            Logout
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
const user = useSupabaseUser()
const client = useSupabaseClient()
const router = useRouter()

const userEmail = computed(() => user.value?.email || '')
const userInitial = computed(() => user.value?.email?.charAt(0).toUpperCase() || '?')
const isAdmin = ref(false)

async function checkAdminStatus() {
  if (!user.value) return
  
  try {
    const response = await $fetch('/api/auth/profile')
    isAdmin.value = response.profile?.role === 'admin'
  } catch (e) {
    isAdmin.value = false
  }
}

onMounted(() => {
  checkAdminStatus()
})

watch(user, () => {
  checkAdminStatus()
})

async function handleLogout() {
  await client.auth.signOut()
  router.push('/login')
}
</script>
