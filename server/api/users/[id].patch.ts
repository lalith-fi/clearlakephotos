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

  const { data: profile } = await client
    .from('user_profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    throw createError({
      statusCode: 403,
      message: 'Admin access required'
    })
  }

  const userId = getRouterParam(event, 'id')
  const body = await readBody(event)

  if (!userId) {
    throw createError({
      statusCode: 400,
      message: 'User ID required'
    })
  }

  if (userId === user.id) {
    throw createError({
      statusCode: 400,
      message: 'Cannot modify your own account'
    })
  }

  try {
    const updateData: { role?: 'admin' | 'user'; is_banned?: boolean } = {}
    
    if (body.role !== undefined) {
      updateData.role = body.role
    }
    if (body.is_banned !== undefined) {
      updateData.is_banned = body.is_banned
    }

    const { data: updatedUser, error } = await client
      .from('user_profiles')
      .update(updateData)
      .eq('id', userId)
      .select()
      .single()

    if (error) {
      throw createError({
        statusCode: 500,
        message: error.message
      })
    }

    return {
      success: true,
      user: updatedUser
    }
  } catch (error: any) {
    if (error.statusCode) throw error
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to update user'
    })
  }
})
