'use client'

import { useUser } from '@/hooks/useUser'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Play, X } from 'lucide-react'

export default function TeacherGamesPage() {
    const { user, loading } = useUser()
    const [games, setGames] = useState<any[]>([])
    const [playingGame, setPlayingGame] = useState<any>(null)
    const [isPlayOpen, setIsPlayOpen] = useState(false)

    useEffect(() => {
        if (user) {
            fetchGames()
        }
    }, [user])

    const fetchGames = async () => {
        if (!user) return
        const { data } = await supabase
            .from('games')
            .select('*')
            .eq('teacher_id', user.id)
            .eq('status', 'published')
            .order('created_at', { ascending: false })

        if (data) setGames(data)
    }

    const handlePlay = (game: any) => {
        setPlayingGame(game)
        setIsPlayOpen(true)
    }

    if (loading || !user) return <div className="p-8 text-center">Loading...</div>

    return (
        <div className="space-y-8 p-8">
            <div>
                <h2 className="text-3xl font-bold text-[#00695C]">Published Games</h2>
                <p className="text-slate-500">View and play your published games.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {games.map((game) => (
                    <Card key={game.id} className="hover:shadow-md transition-shadow">
                        <CardHeader>
                            <CardTitle className="text-lg font-bold">{game.title}</CardTitle>
                            <CardDescription>
                                Price: {game.coin_price || 0} coins
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-slate-600 line-clamp-3 mb-4">
                                {game.description_prompt}
                            </p>
                            <Button
                                className="w-full bg-[#00695C] hover:bg-[#004D40]"
                                onClick={() => handlePlay(game)}
                            >
                                <Play className="w-4 h-4 mr-2" />
                                Play Game
                            </Button>
                        </CardContent>
                    </Card>
                ))}
                {games.length === 0 && (
                    <div className="col-span-full text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
                        <p className="text-slate-500">No published games yet.</p>
                    </div>
                )}
            </div>

            <Dialog open={isPlayOpen} onOpenChange={setIsPlayOpen}>
                <DialogContent className="max-w-6xl h-[90vh] flex flex-col p-0">
                    <DialogHeader className="p-6 pb-0">
                        <div className="flex justify-between items-center">
                            <DialogTitle>{playingGame?.title}</DialogTitle>
                            <Button variant="ghost" size="sm" onClick={() => setIsPlayOpen(false)}>
                                <X className="w-4 h-4" />
                            </Button>
                        </div>
                    </DialogHeader>
                    <div className="flex-1 bg-slate-100 overflow-hidden">
                        {playingGame?.generated_code ? (
                            playingGame.generated_code.startsWith('http') ? (
                                <iframe src={playingGame.generated_code} className="w-full h-full border-0" />
                            ) : (
                                <iframe srcDoc={playingGame.generated_code} className="w-full h-full border-0" />
                            )
                        ) : (
                            <div className="flex items-center justify-center h-full text-slate-400">No game content</div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
