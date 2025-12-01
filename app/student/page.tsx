'use client'

import { useUser } from '@/hooks/useUser'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Wallet, Play, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export default function StudentDashboard() {
    const { user, loading } = useUser()
    const [games, setGames] = useState<any[]>([])
    const [purchasedGameIds, setPurchasedGameIds] = useState<Set<string>>(new Set())
    const [classmates, setClassmates] = useState<any[]>([])
    const router = useRouter()

    useEffect(() => {
        if (user) {
            const fetchData = async () => {
                // Fetch all published games
                const { data: gamesData } = await supabase
                    .from('games')
                    .select('*')
                    .eq('status', 'published')

                if (gamesData) setGames(gamesData)

                // Fetch purchased games
                const { data: purchasesData } = await supabase
                    .from('purchases')
                    .select('game_id')
                    .eq('student_id', user.id)

                if (purchasesData) {
                    setPurchasedGameIds(new Set(purchasesData.map(p => p.game_id)))
                }

                // Fetch classmates
                if (user.class_id) {
                    const { data: classmatesData } = await supabase
                        .from('users')
                        .select('full_name, id')
                        .eq('class_id', user.class_id)
                        .neq('id', user.id)
                        .eq('role', 'student')

                    if (classmatesData) setClassmates(classmatesData)
                }
            }

            fetchData()
        }
    }, [user])

    if (loading || !user) return <div className="flex justify-center items-center min-h-[50vh]"><div className="animate-bounce text-2xl font-bold text-[#40C4FF]">Loading...</div></div>

    // Filter for only playable games
    const myGames = games.filter(game => game.price === 0 || purchasedGameIds.has(game.id))

    return (
        <div className="space-y-8">
            {/* Header / Wallet */}
            <div className="flex flex-col md:flex-row justify-between items-center bg-white/90 backdrop-blur-sm p-6 rounded-3xl shadow-xl border-b-8 border-[#40C4FF]">
                <div className="mb-4 md:mb-0 text-center md:text-left">
                    <h1 className="text-3xl md:text-4xl font-black text-[#40C4FF] drop-shadow-sm">Hi, {user.full_name?.split(' ')[0] || 'Friend'}! 👋</h1>
                    <p className="text-slate-500 font-bold text-lg">Ready to have some fun?</p>
                </div>
                <div className="flex items-center gap-3 bg-[#76FF03] px-8 py-4 rounded-full shadow-[0_4px_0_#64DD17] transform hover:scale-105 transition-transform cursor-pointer border-2 border-white">
                    <Wallet className="w-8 h-8 text-white" />
                    <span className="text-2xl font-black text-white tracking-wide">{user.wallet_balance} Coins</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Games Grid */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center gap-3 bg-white/50 p-4 rounded-2xl w-fit">
                        <div className="relative w-10 h-10">
                            <Image src="/assets/controller.png" alt="Controller" fill className="object-contain" />
                        </div>
                        <h2 className="text-2xl font-black text-[#FF4081] tracking-wide">My Games Library</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {myGames.length > 0 ? (
                            myGames.map((game) => (
                                <Card key={game.id} className="overflow-hidden border-4 border-white hover:border-[#40C4FF] transition-all duration-300 bg-white/90 shadow-lg hover:shadow-2xl group transform hover:-translate-y-1 rounded-3xl">
                                    <div className="h-40 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center relative overflow-hidden">
                                        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                                        <Play className="w-16 h-16 text-[#40C4FF] group-hover:scale-125 transition-transform duration-300 drop-shadow-md" />
                                    </div>
                                    <CardContent className="p-6">
                                        <h3 className="font-black text-xl mb-2 truncate text-slate-800">{game.title}</h3>
                                        <p className="text-sm text-slate-500 mb-4 line-clamp-2 font-medium">{game.description_prompt}</p>

                                        <Button
                                            className="w-full bg-[#40C4FF] hover:bg-[#00B0FF] text-white font-black text-lg py-6 rounded-2xl shadow-[0_6px_0_#0091EA] active:shadow-none active:translate-y-[6px] transition-all"
                                            onClick={() => router.push(`/play/${game.id}`)}
                                        >
                                            PLAY NOW! 🚀
                                        </Button>
                                    </CardContent>
                                </Card>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-16 bg-white/60 rounded-3xl border-4 border-dashed border-slate-300">
                                <p className="text-2xl font-bold text-slate-400 mb-4">No games yet!</p>
                                <Button
                                    onClick={() => router.push('/student/store')}
                                    className="bg-[#FF4081] hover:bg-[#F50057] text-white font-bold rounded-xl shadow-[0_4px_0_#C51162]"
                                >
                                    Go to Store 🛍️
                                </Button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar: Classmates */}
                <div className="space-y-8">
                    <div className="bg-white/90 backdrop-blur-sm p-6 rounded-3xl shadow-xl border-b-8 border-[#FF4081]">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-[#FF4081]/10 rounded-xl">
                                <Users className="w-6 h-6 text-[#FF4081]" />
                            </div>
                            <h2 className="text-xl font-black text-slate-800">Classmates</h2>
                        </div>
                        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                            {classmates.length > 0 ? (
                                classmates.map((mate) => (
                                    <div key={mate.id} className="flex items-center gap-3 p-3 hover:bg-slate-50 rounded-2xl transition-colors border-2 border-transparent hover:border-slate-100">
                                        <div className="w-12 h-12 bg-gradient-to-br from-[#FF4081] to-[#FF80AB] rounded-full flex items-center justify-center text-xl font-bold text-white shadow-md">
                                            {mate.full_name ? mate.full_name[0] : '?'}
                                        </div>
                                        <span className="font-bold text-slate-700 text-lg">{mate.full_name || 'Unknown'}</span>
                                        <div className="ml-auto w-4 h-4 bg-[#76FF03] rounded-full border-4 border-white shadow-sm" title="Online"></div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-8">
                                    <p className="text-slate-400 font-medium">No classmates found.</p>
                                    <p className="text-xs text-slate-300 mt-1">Join a class in settings!</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
