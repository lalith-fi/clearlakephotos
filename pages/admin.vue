<template>
  <div class="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-emerald-50">
    <Header />
    
    <div class="container mx-auto px-6 py-8">
      <div class="mb-8">
        <h2 class="text-3xl font-bold text-slate-800">User Management</h2>
        <p class="text-slate-500 mt-1">Manage user accounts and permissions</p>
      </div>
      
      <!-- Add User Card -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
        <h3 class="text-lg font-semibold text-slate-800 mb-4 flex items-center space-x-2">
          <svg class="w-5 h-5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
          <span>Add New User</span>
        </h3>
        
        <form @submit.prevent="createUser" class="flex flex-wrap gap-4">
          <input v-model="newUserEmail" type="email" required placeholder="Email address" class="flex-1 min-w-64 px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition" />
          <input v-model="newUserPassword" type="password" required minlength="6" placeholder="Password" class="w-48 px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition" />
          <select v-model="newUserRole" class="w-36 px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition">
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit" :disabled="creatingUser" class="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-semibold transition disabled:opacity-50">
            {{ creatingUser ? 'Adding...' : 'Add User' }}
          </button>
        </form>
        <div v-if="createError" class="mt-3 text-red-600 text-sm">{{ createError }}</div>
        <div v-if="createSuccess" class="mt-3 text-green-600 text-sm">{{ createSuccess }}</div>
      </div>
      
      <!-- Users Table -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-slate-50 border-b border-slate-200">
              <tr>
                <th class="text-left px-6 py-4 text-sm font-semibold text-slate-700">User</th>
                <th class="text-left px-6 py-4 text-sm font-semibold text-slate-700">Role</th>
                <th class="text-left px-6 py-4 text-sm font-semibold text-slate-700">Status</th>
                <th class="text-left px-6 py-4 text-sm font-semibold text-slate-700">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="u in users" :key="u.id" class="hover:bg-slate-50 transition">
                <td class="px-6 py-4">
                  <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center text-teal-700 font-semibold">
                      {{ u.email?.charAt(0).toUpperCase() }}
                    </div>
                    <div>
                      <span class="text-slate-800">{{ u.email }}</span>
                      <span v-if="u.id === currentUserId" class="ml-2 text-xs text-slate-500 font-medium">(You)</span>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span :class="u.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'" class="px-3 py-1 rounded-full text-sm font-medium">
                    {{ u.role }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <span :class="u.is_banned ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'" class="px-3 py-1 rounded-full text-sm font-medium">
                    {{ u.is_banned ? 'Banned' : 'Active' }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <div v-if="u.id !== currentUserId" class="flex space-x-2">
                    <button @click="toggleRole(u)" class="px-3 py-1.5 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-lg text-sm font-medium transition">
                      {{ u.role === 'admin' ? 'Demote' : 'Promote' }}
                    </button>
                    <button @click="toggleBan(u)" :class="u.is_banned ? 'bg-green-50 hover:bg-green-100 text-green-600' : 'bg-red-50 hover:bg-red-100 text-red-600'" class="px-3 py-1.5 rounded-lg text-sm font-medium transition">
                      {{ u.is_banned ? 'Unban' : 'Ban' }}
                    </button>
                  </div>
                  <span v-else class="text-slate-400 text-sm italic">Cannot modify yourself</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ ssr: false, middleware: 'admin' })

const user = useSupabaseUser()

interface UserProfile {
  id: string
  email: string | null
  role: string
  is_banned: boolean
}

const users = ref<UserProfile[]>([])
const currentUserId = computed(() => user.value?.id)
const newUserEmail = ref('')
const newUserPassword = ref('')
const newUserRole = ref('user')
const creatingUser = ref(false)
const createError = ref('')
const createSuccess = ref('')

const loadUsers = async () => {
  try {
    const response = await $fetch('/api/users')
    users.value = response.users
  } catch (e: any) {
    console.error('Error loading users:', e)
  }
}

const createUser = async () => {
  creatingUser.value = true
  createError.value = ''
  createSuccess.value = ''
  
  try {
    await $fetch('/api/admin/create-user', {
      method: 'POST',
      body: { email: newUserEmail.value, password: newUserPassword.value, role: newUserRole.value }
    })
    
    createSuccess.value = 'User created successfully!'
    newUserEmail.value = ''
    newUserPassword.value = ''
    newUserRole.value = 'user'
    loadUsers()
  } catch (e: any) {
    createError.value = e.data?.message || 'Failed to create user'
  } finally {
    creatingUser.value = false
  }
}

const toggleRole = async (u: UserProfile) => {
  try {
    await $fetch(`/api/users/${u.id}`, {
      method: 'PATCH',
      body: { role: u.role === 'admin' ? 'user' : 'admin' }
    })
    loadUsers()
  } catch (e) {
    console.error('Error updating role:', e)
  }
}

const toggleBan = async (u: UserProfile) => {
  try {
    await $fetch(`/api/users/${u.id}`, {
      method: 'PATCH',
      body: { is_banned: !u.is_banned }
    })
    loadUsers()
  } catch (e) {
    console.error('Error updating ban status:', e)
  }
}

onMounted(() => { loadUsers() })
</script>

