'use client'

import { useUser } from '@/hooks/useUser'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Wallet, ShoppingCart, Loader2, Ticket } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import Image from 'next/image'

export default function GamesStore() {
    const { user, loading } = useUser()
    const [games, setGames] = useState<any[]>([])
    const [purchasedGameIds, setPurchasedGameIds] = useState<Set<string>>(new Set())
    const [buyingGameId, setBuyingGameId] = useState<string | null>(null)
    const [voucherCode, setVoucherCode] = useState('')
    const [redeeming, setRedeeming] = useState(false)
    const [redeemMessage, setRedeemMessage] = useState('')

    useEffect(() => {
        if (user) {
            fetchData()
        }
    }, [user])

    const fetchData = async () => {
        if (!user) return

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
    }

    const handleBuyGame = async (game: any) => {
        if (!user) return
        if (user.wallet_balance < game.price) {
            alert('Not enough coins! Try redeeming a voucher.')
            return
        }

        if (!confirm(`Buy "${game.title}" for ${game.price} coins?`)) return

        setBuyingGameId(game.id)

        try {
            const { buyGameAction } = await import('@/app/actions/student')
            const result = await buyGameAction(user.id, game.id)

            if (!result.success) {
                alert('Purchase failed: ' + result.error)
            } else {
                // Refresh data
                window.location.reload()
            }
        } catch (err) {
            console.error(err)
            alert('Purchase failed')
        } finally {
            setBuyingGameId(null)
        }
    }

    const handleRedeem = async () => {
        if (!user || !voucherCode) return
        setRedeeming(true)
        setRedeemMessage('')

        try {
            const { redeemVoucherAction } = await import('@/app/actions/student')
            const result = await redeemVoucherAction(user.id, voucherCode)

            if (!result.success) {
                setRedeemMessage(result.error || 'Error redeeming code')
            } else {
                setRedeemMessage(result.message || 'Success!')
                setVoucherCode('')
                window.location.reload()
            }
        } catch (err) {
            setRedeemMessage('Error redeeming code.')
        } finally {
            setRedeeming(false)
        }
    }

    if (loading || !user) return <div className="flex justify-center items-center min-h-[50vh]"><div className="animate-bounce text-2xl font-bold text-[#40C4FF]">Loading...</div></div>

    // Filter for games to buy (not purchased and not free)
    // Actually, store should probably show all, but disable purchased ones

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center bg-white/90 backdrop-blur-sm p-6 rounded-3xl shadow-xl border-b-8 border-[#FFD700]">
                <div className="flex items-center gap-4 mb-4 md:mb-0">
                    <div className="relative w-16 h-16">
                        <Image src="/assets/store.png" alt="Store" fill className="object-contain" />
                    </div>
                    <div>
                        <h1 className="text-3xl md:text-4xl font-black text-[#FFD700] drop-shadow-sm">Games Store</h1>
                        <p className="text-slate-500 font-bold text-lg">Spend your coins here!</p>
                    </div>
                </div>
                <div className="flex items-center gap-3 bg-[#76FF03] px-8 py-4 rounded-full shadow-[0_4px_0_#64DD17] border-2 border-white">
                    <Wallet className="w-8 h-8 text-white" />
                    <span className="text-2xl font-black text-white tracking-wide">{user.wallet_balance} Coins</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Store Grid */}
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {games.map((game) => {
                        const isPurchased = purchasedGameIds.has(game.id)
                        const isFree = game.price === 0

                        if (isPurchased || isFree) return null // Optional: Hide purchased games from store? Or show as "Owned"

                        return (
                            <Card key={game.id} className="overflow-hidden border-4 border-white hover:border-[#FFD700] transition-all duration-300 bg-white/90 shadow-lg hover:shadow-2xl group transform hover:-translate-y-1 rounded-3xl">
                                <div className="h-40 bg-gradient-to-br from-yellow-100 to-orange-100 flex items-center justify-center relative overflow-hidden">
                                    <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                                    <ShoppingCart className="w-16 h-16 text-[#FFD700] group-hover:scale-125 transition-transform duration-300 drop-shadow-md" />
                                    <div className="absolute top-3 right-3 bg-[#76FF03] text-white font-black px-3 py-1 rounded-full shadow-sm text-sm">
                                        {game.price} COINS
                                    </div>
                                </div>
                                <CardContent className="p-6">
                                    <h3 className="font-black text-xl mb-2 truncate text-slate-800">{game.title}</h3>
                                    <p className="text-sm text-slate-500 mb-4 line-clamp-2 font-medium">{game.description_prompt}</p>

                                    <Button
                                        className="w-full bg-[#FFD700] hover:bg-[#FFEA00] text-slate-900 font-black text-lg py-6 rounded-2xl shadow-[0_6px_0_#FFAB00] active:shadow-none active:translate-y-[6px] transition-all"
                                        onClick={() => handleBuyGame(game)}
                                        disabled={buyingGameId === game.id}
                                    >
                                        {buyingGameId === game.id ? (
                                            <Loader2 className="w-6 h-6 animate-spin" />
                                        ) : (
                                            <>
                                                BUY NOW 🎁
                                            </>
                                        )}
                                    </Button>
                                </CardContent>
                            </Card>
                        )
                    })}
                    {games.filter(g => !purchasedGameIds.has(g.id) && g.price > 0).length === 0 && (
                        <div className="col-span-full text-center py-16 bg-white/60 rounded-3xl border-4 border-dashed border-slate-300">
                            <p className="text-2xl font-bold text-slate-400">You own everything! 🎉</p>
                        </div>
                    )}
                </div>

                {/* Voucher Redemption */}
                <div className="space-y-8">
                    <div className="bg-white/90 backdrop-blur-sm p-6 rounded-3xl shadow-xl border-b-8 border-[#FF4081]">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-[#FF4081]/10 rounded-xl">
                                <Ticket className="w-6 h-6 text-[#FF4081]" />
                            </div>
                            <h2 className="text-xl font-black text-slate-800">Redeem Voucher</h2>
                        </div>

                        <div className="bg-[#FF4081] p-6 rounded-2xl text-white shadow-inner">
                            <p className="text-white/90 font-bold mb-4 text-center">Got a code? Get coins!</p>
                            <div className="space-y-3">
                                <input
                                    type="text"
                                    placeholder="ENTER-CODE"
                                    className="w-full px-4 py-4 rounded-xl text-slate-800 font-black text-center uppercase tracking-widest focus:outline-none focus:ring-4 focus:ring-white/50 shadow-lg placeholder:text-slate-300"
                                    value={voucherCode}
                                    onChange={(e) => setVoucherCode(e.target.value)}
                                />
                                <Button
                                    className="w-full bg-[#FFD700] hover:bg-[#FFEA00] text-slate-900 font-black text-lg py-6 rounded-xl shadow-[0_4px_0_#FFAB00] active:shadow-none active:translate-y-[4px] transition-all"
                                    onClick={handleRedeem}
                                    disabled={redeeming}
                                >
                                    {redeeming ? 'REDEEMING...' : 'GET COINS! 💰'}
                                </Button>
                                {redeemMessage && (
                                    <div className={`text-center font-bold mt-2 p-2 rounded-lg ${redeemMessage.includes('Success') ? 'bg-green-500/20 text-green-100' : 'bg-red-500/20 text-red-100'}`}>
                                        {redeemMessage}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
