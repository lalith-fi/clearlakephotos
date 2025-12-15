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

  const photoId = getRouterParam(event, 'id')

  if (!photoId) {
    throw createError({
      statusCode: 400,
      message: 'Photo ID required'
    })
  }

  try {
    const { data: profile } = await client
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const isAdmin = profile?.role === 'admin'

    const { data: photo, error: fetchError } = await client
      .from('photos')
      .select('*')
      .eq('id', photoId)
      .single()

    if (fetchError || !photo) {
      throw createError({
        statusCode: 404,
        message: 'Photo not found'
      })
    }

    if (!isAdmin && photo.user_id !== user.id) {
      throw createError({
        statusCode: 403,
        message: 'Not authorized to delete this photo'
      })
    }

    await client.storage
      .from('photos')
      .remove([photo.file_path])

    const { error: dbError } = await client
      .from('photos')
      .delete()
      .eq('id', photoId)

    if (dbError) {
      throw createError({
        statusCode: 500,
        message: dbError.message
      })
    }

    return {
      success: true,
      message: 'Photo deleted successfully'
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to delete photo'
    })
  }
})
