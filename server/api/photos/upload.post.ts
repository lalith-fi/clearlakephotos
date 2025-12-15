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

  // Check if user is banned
  const { data: profile } = await client
    .from('user_profiles')
    .select('is_banned')
    .eq('id', user.id)
    .single()

  if (profile?.is_banned) {
    throw createError({
      statusCode: 403,
      message: 'Your account has been banned'
    })
  }

  const formData = await readMultipartFormData(event)
  
  if (!formData) {
    throw createError({
      statusCode: 400,
      message: 'No file uploaded'
    })
  }

  let file: Buffer | null = null
  let fileName = ''
  let mimeType = ''
  let caption = ''

  for (const field of formData) {
    if (field.name === 'file' && field.data) {
      file = field.data
      fileName = field.filename || `photo_${Date.now()}`
      mimeType = field.type || 'image/jpeg'
    } else if (field.name === 'caption') {
      caption = field.data.toString()
    }
  }

  if (!file) {
    throw createError({
      statusCode: 400,
      message: 'No file provided'
    })
  }

  try {
    const fileExt = fileName.split('.').pop() || 'jpg'
    const filePath = `${user.id}/${Date.now()}.${fileExt}`

    const { error: uploadError } = await client.storage
      .from('photos')
      .upload(filePath, file, {
        contentType: mimeType,
        cacheControl: '3600',
        upsert: false
      })

    if (uploadError) {
      throw createError({
        statusCode: 500,
        message: uploadError.message
      })
    }

    const { data: photo, error: dbError } = await client
      .from('photos')
      .insert({
        user_id: user.id,
        file_name: fileName,
        file_path: filePath,
        caption: caption || null
      })
      .select()
      .single()

    if (dbError) {
      await client.storage.from('photos').remove([filePath])
      throw createError({
        statusCode: 500,
        message: dbError.message
      })
    }

    const { data: urlData } = client.storage
      .from('photos')
      .getPublicUrl(filePath)

    return {
      success: true,
      photo: {
        ...photo,
        url: urlData.publicUrl
      }
    }
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: error.message || 'Upload failed'
    })
  }
})
