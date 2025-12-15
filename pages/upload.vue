<template>
  <div class="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-emerald-50">
    <Header />
    
    <div class="container mx-auto px-6 py-8">
      <div class="max-w-2xl mx-auto">
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          <div class="flex items-center space-x-4 mb-8">
            <div class="w-12 h-12 bg-teal-100 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h2 class="text-2xl font-bold text-slate-800">Upload Photo</h2>
              <p class="text-slate-500">Add a new photo to your gallery</p>
            </div>
          </div>
          
          <form @submit.prevent="handleUpload" class="space-y-6">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Select Image</label>
              <div 
                class="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-slate-400 transition cursor-pointer"
                @click="($refs.fileInput as HTMLInputElement)?.click()"
              >
                <input 
                  ref="fileInput"
                  type="file" 
                  accept="image/*"
                  required
                  @change="handleFileChange"
                  class="hidden"
                />
                <div v-if="!preview" class="space-y-3">
                  <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto">
                    <svg class="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <p class="text-slate-600 font-medium">Click to upload or drag and drop</p>
                  <p class="text-slate-400 text-sm">JPG, PNG, GIF, WebP up to 10MB</p>
                </div>
                <img v-else :src="preview" alt="Preview" class="max-h-64 mx-auto rounded-lg" />
              </div>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Caption (Optional)</label>
              <textarea 
                v-model="caption"
                rows="3"
                class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition"
                placeholder="Add a caption for your photo..."
              ></textarea>
            </div>
            
            <div v-if="error" class="bg-red-50 border border-red-200 text-red-600 text-sm p-4 rounded-xl">{{ error }}</div>
            <div v-if="success" class="bg-green-50 border border-green-200 text-green-600 text-sm p-4 rounded-xl">{{ success }}</div>
            
            <div class="flex gap-4">
              <button 
                type="submit" 
                :disabled="loading || !selectedFile"
                class="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3.5 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {{ loading ? 'Uploading...' : 'Upload Photo' }}
              </button>
              
              <button 
                type="button"
                @click="resetForm"
                class="px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3.5 rounded-xl transition"
              >
                Reset
              </button>
            </div>
          </form>
          
          <div class="mt-8 pt-6 border-t border-slate-200 text-center">
            <NuxtLink to="/" class="text-teal-600 hover:text-teal-700 font-medium inline-flex items-center space-x-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Back to Gallery</span>
            </NuxtLink>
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

const router = useRouter()

const fileInput = ref<HTMLInputElement>()
const selectedFile = ref<File | null>(null)
const caption = ref('')
const preview = ref('')
const loading = ref(false)
const error = ref('')
const success = ref('')

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  
  if (file) {
    selectedFile.value = file
    
    const reader = new FileReader()
    reader.onload = (e) => {
      preview.value = e.target?.result as string
    }
    reader.readAsDataURL(file)
  }
}

const handleUpload = async () => {
  if (!selectedFile.value) return
  
  loading.value = true
  error.value = ''
  success.value = ''
  
  try {
    const formData = new FormData()
    formData.append('file', selectedFile.value)
    formData.append('caption', caption.value)

    await $fetch('/api/photos/upload', {
      method: 'POST',
      body: formData
    })
    
    success.value = 'Photo uploaded successfully!'
    
    setTimeout(() => {
      router.push('/')
    }, 1500)
  } catch (e: any) {
    error.value = e.data?.message || 'Failed to upload photo'
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  selectedFile.value = null
  caption.value = ''
  preview.value = ''
  error.value = ''
  success.value = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}
</script>
