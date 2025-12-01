'use client'

import { useState, useEffect } from 'react'
import { User } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

export function useUser() {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const router = useRouter()

    const fetchUser = async (userId: string) => {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .eq('id', userId)
                .single()

            if (error) {
                console.error('Error fetching user:', error)
                return null
            }
            return data
        } catch (err) {
            console.error('Error in fetchUser:', err)
            return null
        }
    }

    useEffect(() => {
        const initUser = async () => {
            const storedUser = localStorage.getItem('user')
            if (storedUser) {
                const parsedUser = JSON.parse(storedUser)
                // Set initial state from local storage for immediate render
                setUser(parsedUser)

                // Fetch fresh data from server
                const freshUser = await fetchUser(parsedUser.id)
                if (freshUser) {
                    setUser(freshUser)
                    localStorage.setItem('user', JSON.stringify(freshUser))
                }
            } else {
                router.push('/login')
            }
            setLoading(false)
        }

        initUser()
    }, [router])

    return { user, loading }
}
