import { serverSupabaseClient, serverSupabaseUser } from '#supabase/server'
import type { Database } from '~/types/database'

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event)
  const user = await serverSupabaseUser(event)

  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Unauthorized'
    })
  }

  try {
    const { data: profile } = await client
      .from('user_profiles')
      .select('role, is_banned')
      .eq('id', user.id)
      .single()

    // Block banned users
    if (profile?.is_banned) {
      throw createError({
        statusCode: 403,
        message: 'Your account has been banned'
      })
    }

    const isAdmin = profile?.role === 'admin'

    let query = client.from('photos').select('*')

    if (!isAdmin) {
      query = query.eq('user_id', user.id)
    }

    const { data: photos, error } = await query.order('created_at', { ascending: false })

    if (error) {
      throw createError({
        statusCode: 500,
        message: error.message
      })
    }

    const photosWithUrls = (photos || []).map((photo) => {
      const { data: urlData } = client.storage
        .from('photos')
        .getPublicUrl(photo.file_path)

      return {
        ...photo,
        url: urlData.publicUrl
      }
    })

    return {
      success: true,
      photos: photosWithUrls,
      isAdmin
    }
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to load photos'
    })
  }
})
