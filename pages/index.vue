<template>
  <div class="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-emerald-50">
    <Header />
    
    <div class="container mx-auto px-6 py-8">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h2 class="text-3xl font-bold text-slate-800">{{ isAdmin ? 'All Photos' : 'My Photos' }}</h2>
          <p class="text-slate-500 mt-1">{{ photos.length }} photo{{ photos.length !== 1 ? 's' : '' }} in your gallery</p>
        </div>
        <NuxtLink to="/upload" class="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-semibold transition flex items-center space-x-2">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          <span>Upload Photo</span>
        </NuxtLink>
      </div>
      
      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="flex flex-col items-center space-y-4">
          <div class="w-12 h-12 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
          <p class="text-slate-500">Loading your photos...</p>
        </div>
      </div>
      
      <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <p class="text-red-600">{{ error }}</p>
      </div>
      
      <div v-else-if="photos.length === 0" class="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center">
        <div class="w-20 h-20 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg class="w-10 h-10 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h3 class="text-xl font-semibold text-slate-800 mb-2">No photos yet</h3>
        <p class="text-slate-500 mb-6">Start by uploading your first photo to the gallery</p>
        <NuxtLink to="/upload" class="inline-flex items-center space-x-2 bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-xl font-semibold transition">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          <span>Upload your first photo</span>
        </NuxtLink>
      </div>
      
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <div 
          v-for="photo in photos" 
          :key="photo.id"
          class="group bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-xl hover:border-slate-300 transition-all duration-300"
        >
          <div class="relative aspect-square overflow-hidden">
            <img 
              :src="photo.url" 
              :alt="photo.file_name"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </div>
          <div class="p-4">
            <p class="font-semibold text-slate-800 truncate">{{ photo.file_name }}</p>
            <p v-if="photo.caption" class="text-sm text-slate-500 mt-1 line-clamp-2">{{ photo.caption }}</p>
            <p class="text-xs text-slate-400 mt-2">{{ formatDate(photo.created_at) }}</p>
            <button 
              @click="deletePhoto(photo.id)"
              :disabled="deleting === photo.id"
              class="mt-4 w-full bg-red-50 hover:bg-red-100 text-red-600 py-2.5 rounded-xl transition text-sm font-medium disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <svg v-if="deleting !== photo.id" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              <span>{{ deleting === photo.id ? 'Deleting...' : 'Delete' }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  ssr: false
})

interface PhotoWithUrl {
  id: string
  user_id: string
  file_name: string
  file_path: string
  caption: string | null
  created_at: string
  url: string
}

const photos = ref<PhotoWithUrl[]>([])
const loading = ref(true)
const error = ref('')
const isAdmin = ref(false)
const deleting = ref<string | null>(null)

const loadPhotos = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await $fetch('/api/photos')
    photos.value = response.photos
    isAdmin.value = response.isAdmin
  } catch (e: any) {
    error.value = e.data?.message || 'Failed to load photos'
  } finally {
    loading.value = false
  }
}

const deletePhoto = async (photoId: string) => {
  if (!confirm('Are you sure you want to delete this photo?')) return
  
  deleting.value = photoId
  
  try {
    await $fetch(`/api/photos/${photoId}`, {
      method: 'DELETE'
    })
    
    photos.value = photos.value.filter(p => p.id !== photoId)
  } catch (e: any) {
    alert(e.data?.message || 'Failed to delete photo')
  } finally {
    deleting.value = null
  }
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

onMounted(() => {
  loadPhotos()
})
</script>
