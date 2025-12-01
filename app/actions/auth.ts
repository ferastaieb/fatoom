'use server'

import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { User, UserRole } from '@/lib/auth'

export async function signupAction(user: { name: string; phone_number: string; password_hash: string; role: UserRole }) {
    try {
        const { name, ...userData } = user
        const { data, error } = await supabaseAdmin
            .from('users')
            .insert({
                ...userData,
                full_name: name,
                wallet_balance: 0
            })
            .select()
            .single()

        if (error) {
            console.error('Supabase Error:', error)
            throw new Error(error.message)
        }

        return { success: true, user: data }
    } catch (error: any) {
        console.error('Signup Action Error:', error)
        return { success: false, error: error.message }
    }
}
