'use client'

import { useUser } from '@/hooks/useUser'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Plus, Play, Check, X, Clock, AlertCircle } from 'lucide-react'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function TeacherDashboard() {
    const { user, loading } = useUser()
    const [games, setGames] = useState<any[]>([])
    const [isCreateOpen, setIsCreateOpen] = useState(false)

    // Create Form state
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [coinPrice, setCoinPrice] = useState(0)
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Review state
    const [reviewGame, setReviewGame] = useState<any>(null)
    const [feedback, setFeedback] = useState('')
    const [isReviewOpen, setIsReviewOpen] = useState(false)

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
            .order('created_at', { ascending: false })

        if (data) setGames(data)
    }

    const handleCreateGame = async () => {
        if (!user || !title.trim() || !description.trim()) return
        setIsSubmitting(true)

        const { error } = await supabase
            .from('games')
            .insert({
                teacher_id: user.id,
                title: title,
                description_prompt: description,
                generated_code: null,
                status: 'processing',
                coin_price: coinPrice
            })

        setIsSubmitting(false)

        if (!error) {
            setIsCreateOpen(false)
            setTitle('')
            setDescription('')
            setCoinPrice(0)
            fetchGames()
        } else {
            console.error('Full error:', error)
            alert(`Failed to create game: ${error.message || JSON.stringify(error)}`)
        }
    }

    const handlePublish = async (gameId: string) => {
        const { error } = await supabase
            .from('games')
            .update({ status: 'published' })
            .eq('id', gameId)

        if (!error) {
            setIsReviewOpen(false)
            setReviewGame(null)
            fetchGames()
        }
    }

    const handleRequestEdit = async (gameId: string) => {
        if (!feedback.trim()) return alert('Please provide feedback')

        // Append feedback to description or handle it differently? 
        // For now, we'll append it to description_prompt so admin sees it.
        const newDescription = reviewGame.description_prompt + '\n\n[FEEDBACK]: ' + feedback

        const { error } = await supabase
            .from('games')
            .update({
                status: 'needs_edit',
                description_prompt: newDescription
            })
            .eq('id', gameId)

        if (!error) {
            setIsReviewOpen(false)
            setReviewGame(null)
            setFeedback('')
            fetchGames()
        }
    }

    const openReview = (game: any) => {
        setReviewGame(game)
        setIsReviewOpen(true)
    }

    if (loading || !user) return <div className="p-8 text-center">Loading...</div>

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold text-[#00695C]">My Games</h2>
                    <p className="text-slate-500">Manage and create educational games for your students.</p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="bg-green-50 border-2 border-green-500 px-6 py-3 rounded-full">
                        <p className="text-xs text-green-700 font-medium">My Balance</p>
                        <p className="text-2xl font-bold text-green-600">{user.wallet_balance} 🪙</p>
                    </div>
                    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-[#FF6D00] hover:bg-[#E65100] text-white">
                                <Plus className="w-4 h-4 mr-2" />
                                Request New Game
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[500px]">
                            <DialogHeader>
                                <DialogTitle>Request New Game</DialogTitle>
                                <DialogDescription>
                                    Describe the game you want. Our admins will build it for you to review.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="title">Game Title</Label>
                                    <Input
                                        id="title"
                                        placeholder="e.g., Math Memory Match"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="description">Game Description</Label>
                                    <Textarea
                                        id="description"
                                        placeholder="e.g., A memory matching game with math problems. Level 1: Addition, Level 2: Subtraction."
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        className="h-32"
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="coinPrice">Coin Price (for students to unlock)</Label>
                                    <Input
                                        id="coinPrice"
                                        type="number"
                                        min="0"
                                        placeholder="e.g., 100"
                                        value={coinPrice}
                                        onChange={(e) => setCoinPrice(Number(e.target.value))}
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button onClick={handleCreateGame} disabled={isSubmitting || !title.trim() || !description.trim()}>
                                    {isSubmitting ? 'Sending...' : 'Send Request'}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {games.length > 0 ? (
                    games.map((game) => (
                        <Card key={game.id} className="hover:shadow-md transition-shadow flex flex-col">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-lg font-bold line-clamp-2" title={game.title}>
                                    {game.title}
                                </CardTitle>
                                <CardDescription className="flex items-center gap-2">
                                    Status:
                                    {game.status === 'published' && <span className="text-green-600 font-bold flex items-center"><Check className="w-3 h-3 mr-1" /> Live</span>}
                                    {game.status === 'processing' && !game.generated_code && <span className="text-yellow-600 font-bold flex items-center"><Clock className="w-3 h-3 mr-1" /> Pending Admin</span>}
                                    {game.status === 'processing' && game.generated_code && <span className="text-blue-600 font-bold flex items-center"><Play className="w-3 h-3 mr-1" /> Ready for Review</span>}
                                    {game.status === 'needs_edit' && <span className="text-red-600 font-bold flex items-center"><AlertCircle className="w-3 h-3 mr-1" /> Changes Requested</span>}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <p className="text-sm text-slate-500 line-clamp-3">
                                    {game.description_prompt}
                                </p>
                            </CardContent>
                            <CardFooter className="pt-2 border-t bg-slate-50">
                                {game.status === 'processing' && game.generated_code ? (
                                    <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white" onClick={() => openReview(game)}>
                                        Review Game
                                    </Button>
                                ) : game.status === 'published' ? (
                                    <Button variant="outline" className="w-full" disabled>
                                        Published
                                    </Button>
                                ) : (
                                    <Button variant="ghost" className="w-full text-slate-400" disabled>
                                        Waiting for Admin
                                    </Button>
                                )}
                            </CardFooter>
                        </Card>
                    ))
                ) : (
                    <div className="col-span-full text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
                        <p className="text-slate-500">You haven't requested any games yet.</p>
                        <Button variant="link" onClick={() => setIsCreateOpen(true)}>Request your first game</Button>
                    </div>
                )}
            </div>

            {/* Review Modal */}
            <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
                <DialogContent className="max-w-4xl h-[80vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>Review Game</DialogTitle>
                    </DialogHeader>
                    <div className="flex-grow bg-slate-100 rounded-md overflow-hidden border relative">
                        {reviewGame?.generated_code ? (
                            reviewGame.generated_code.startsWith('http') ? (
                                <iframe src={reviewGame.generated_code} className="w-full h-full" />
                            ) : (
                                <iframe srcDoc={reviewGame.generated_code} className="w-full h-full" />
                            )
                        ) : (
                            <div className="flex items-center justify-center h-full text-slate-400">No content</div>
                        )}
                    </div>
                    <div className="mt-4 space-y-4">
                        <div className="flex gap-4">
                            <Button className="flex-1 bg-green-600 hover:bg-green-700 text-white" onClick={() => handlePublish(reviewGame.id)}>
                                <Check className="w-4 h-4 mr-2" />
                                Approve & Publish
                            </Button>
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="destructive" className="flex-1">
                                        <X className="w-4 h-4 mr-2" />
                                        Request Changes
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Request Changes</DialogTitle>
                                    </DialogHeader>
                                    <div className="py-4">
                                        <Label>What needs to be changed?</Label>
                                        <Textarea
                                            value={feedback}
                                            onChange={(e) => setFeedback(e.target.value)}
                                            placeholder="e.g., The font is too small, or the game is too hard."
                                            className="mt-2 h-32"
                                        />
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={() => handleRequestEdit(reviewGame.id)}>Send Feedback</Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
