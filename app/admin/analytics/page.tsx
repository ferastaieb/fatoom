'use client'

import { useUser } from '@/hooks/useUser'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Users, Gamepad2, GraduationCap, TrendingUp } from 'lucide-react'

export default function AdminAnalyticsPage() {
    const { user, loading } = useUser()
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalTeachers: 0,
        totalGames: 0,
        publishedGames: 0,
        totalRevenue: 0
    })

    useEffect(() => {
        if (user) {
            fetchStats()
        }
    }, [user])

    const fetchStats = async () => {
        // Fetch students count
        const { count: studentsCount } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true })
            .eq('role', 'student')

        // Fetch teachers count
        const { count: teachersCount } = await supabase
            .from('users')
            .select('*', { count: 'exact', head: true })
            .eq('role', 'teacher')

        // Fetch games count
        const { count: gamesCount } = await supabase
            .from('games')
            .select('*', { count: 'exact', head: true })

        // Fetch published games count
        const { count: publishedCount } = await supabase
            .from('games')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'published')

        // Calculate total revenue (sum of all teachers' wallet balances)
        const { data: teachers } = await supabase
            .from('users')
            .select('wallet_balance')
            .eq('role', 'teacher')

        const totalRevenue = teachers?.reduce((sum, t) => sum + (t.wallet_balance || 0), 0) || 0

        setStats({
            totalStudents: studentsCount || 0,
            totalTeachers: teachersCount || 0,
            totalGames: gamesCount || 0,
            publishedGames: publishedCount || 0,
            totalRevenue
        })
    }

    if (loading || !user) return <div className="p-8 text-center">Loading...</div>

    return (
        <div className="space-y-8 p-8">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">Analytics Dashboard</h2>
                <p className="text-slate-500">Platform statistics and insights.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Students"
                    value={stats.totalStudents}
                    icon={<GraduationCap className="w-8 h-8 text-blue-600" />}
                    bgColor="bg-blue-50"
                />
                <StatCard
                    title="Total Teachers"
                    value={stats.totalTeachers}
                    icon={<Users className="w-8 h-8 text-green-600" />}
                    bgColor="bg-green-50"
                />
                <StatCard
                    title="Total Games"
                    value={`${stats.publishedGames}/${stats.totalGames}`}
                    subtitle="Published / Total"
                    icon={<Gamepad2 className="w-8 h-8 text-purple-600" />}
                    bgColor="bg-purple-50"
                />
                <StatCard
                    title="Platform Revenue"
                    value={`${stats.totalRevenue} 🪙`}
                    subtitle="Total coins earned by teachers"
                    icon={<TrendingUp className="w-8 h-8 text-yellow-600" />}
                    bgColor="bg-yellow-50"
                />
            </div>
        </div>
    )
}

function StatCard({ title, value, subtitle, icon, bgColor }: { title: string, value: string | number, subtitle?: string, icon: React.ReactNode, bgColor: string }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">{title}</CardTitle>
                <div className={`p-2 rounded-lg ${bgColor}`}>
                    {icon}
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold">{value}</div>
                {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
            </CardContent>
        </Card>
    )
}
