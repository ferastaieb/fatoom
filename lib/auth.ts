import { supabase } from './supabaseClient'

export type UserRole = 'student' | 'teacher' | 'admin'

export interface User {
    id: string
    phone_number: string
    role: UserRole
    wallet_balance: number
    school_id?: string
    class_id?: string
    full_name?: string
}

export async function login(phoneNumber: string, passwordHash: string) {
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('phone_number', phoneNumber)
        .eq('password_hash', passwordHash) // In a real app, use proper hashing comparison
        .single()

    if (error) throw error
    return data as User
}

export async function getUser(id: string) {
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single()

    if (error) throw error
    return data as User
}

export async function signup(user: Omit<User, 'id' | 'wallet_balance'> & { password_hash: string }) {
    const { data, error } = await supabase
        .from('users')
        .insert({
            ...user,
            wallet_balance: 0 // Default balance
        })
        .select()
        .single()

    if (error) throw error
    return data as User
}
