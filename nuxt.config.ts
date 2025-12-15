// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-05-15",
  devtools: { enabled: false },
  
  app: {
    head: {
      title: 'Clear Lakes Photo Storage',
      meta: [
        { name: 'description', content: 'Photo storage application' }
      ]
    }
  },
  
  modules: ["@nuxtjs/supabase"],
  
  css: ['~/assets/css/main.css'],
  
  supabase: {
    redirect: false,
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_KEY,
    serviceKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  },

  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },

  vite: {
    optimizeDeps: {
      include: ['@supabase/supabase-js']
    }
  },

  typescript: {
    strict: true,
    typeCheck: false
  },
});
