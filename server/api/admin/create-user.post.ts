import { serverSupabaseClient, serverSupabaseServiceRole } from '#supabase/server'
import type { Database } from '~/types/database'

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient<Database>(event)
  const serviceClient = await serverSupabaseServiceRole<Database>(event)
  
  const { data: { user } } = await client.auth.getUser()
  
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
      message: 'Forbidden: Admin access required'
    })
  }
  
  const body = await readBody(event)
  const { email, password, role } = body
  
  if (!email || !password || !role) {
    throw createError({
      statusCode: 400,
      message: 'Missing required fields'
    })
  }
  
  try {
    const { data: newUser, error: authError } = await serviceClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    })
    
    if (authError) throw authError
    
    if (newUser.user) {
      const { error: profileError } = await serviceClient
        .from('user_profiles')
        .insert({
          id: newUser.user.id,
          email: newUser.user.email || email,
          role: role as 'admin' | 'user',
          is_banned: false
        })
      
      if (profileError) throw profileError
      
      return {
        success: true,
        user: newUser.user
      }
    }
    
    throw createError({
      statusCode: 500,
      message: 'Failed to create user'
    })
  } catch (error: any) {
    throw createError({
      statusCode: 500,
      message: error.message || 'Failed to create user'
    })
  }
})
