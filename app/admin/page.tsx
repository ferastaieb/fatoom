'use client'

import { useUser } from '@/hooks/useUser'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Loader2 } from 'lucide-react'

export default function AdminDashboard() {
    const { user, loading } = useUser()
    const [games, setGames] = useState<any[]>([])
    const [editingGame, setEditingGame] = useState<any>(null)
    const [code, setCode] = useState('')
    const [coinPrice, setCoinPrice] = useState(0)
    const [isEditOpen, setIsEditOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        if (user) {
            fetchGames()
        }
    }, [user])

    const fetchGames = async () => {
        if (!user) return
        const { data } = await supabase
            .from('games')
            .select('*, users!teacher_id(full_name)')
            .order('created_at', { ascending: false })

        if (data) setGames(data)
    }

    const handleUpdateGame = async () => {
        if (!editingGame || !code.trim()) return
        setIsSubmitting(true)

        const { error } = await supabase
            .from('games')
            .update({
                generated_code: code,
                price: coinPrice,
                status: 'processing'
            })
            .eq('id', editingGame.id)

        setIsSubmitting(false)

        if (!error) {
            setIsEditOpen(false)
            setEditingGame(null)
            setCode('')
            setCoinPrice(0)
            fetchGames()
        } else {
            console.error(error)
            alert('Failed to update game')
        }
    }

    const openEdit = (game: any) => {
        setEditingGame(game)
        setCode(game.generated_code || '')
        setCoinPrice(game.price || 0)
        setIsEditOpen(true)
    }

    if (loading || !user) return <div className="p-8 text-center">Loading...</div>

    const pendingGames = games.filter(g => g.status === 'processing' && !g.generated_code)
    const reviewGames = games.filter(g => g.status === 'processing' && g.generated_code)
    const needsEditGames = games.filter(g => g.status === 'needs_edit')
    const publishedGames = games.filter(g => g.status === 'published')

    return (
        <div className="space-y-8 p-8">
            <div>
                <h2 className="text-3xl font-bold text-slate-900">Admin Dashboard</h2>
                <p className="text-slate-500">Manage game requests from teachers.</p>
            </div>

            <Tabs defaultValue="pending" className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-8">
                    <TabsTrigger value="pending">
                        New Requests
                        {pendingGames.length > 0 && <Badge className="ml-2 bg-yellow-500">{pendingGames.length}</Badge>}
                    </TabsTrigger>
                    <TabsTrigger value="needs_edit">
                        Needs Fix
                        {needsEditGames.length > 0 && <Badge className="ml-2 bg-red-500">{needsEditGames.length}</Badge>}
                    </TabsTrigger>
                    <TabsTrigger value="review">
                        In Review
                        {reviewGames.length > 0 && <Badge className="ml-2 bg-blue-500">{reviewGames.length}</Badge>}
                    </TabsTrigger>
                    <TabsTrigger value="published">Published</TabsTrigger>
                </TabsList>

                <TabsContent value="pending" className="space-y-4">
                    {pendingGames.length === 0 && <p className="text-center text-slate-500 py-8">No new requests.</p>}
                    {pendingGames.map(game => (
                        <GameRequestCard key={game.id} game={game} onEdit={() => openEdit(game)} />
                    ))}
                </TabsContent>

                <TabsContent value="needs_edit" className="space-y-4">
                    {needsEditGames.length === 0 && <p className="text-center text-slate-500 py-8">No games need fixing.</p>}
                    {needsEditGames.map(game => (
                        <GameRequestCard key={game.id} game={game} onEdit={() => openEdit(game)} />
                    ))}
                </TabsContent>

                <TabsContent value="review" className="space-y-4">
                    {reviewGames.length === 0 && <p className="text-center text-slate-500 py-8">No games currently in review.</p>}
                    {reviewGames.map(game => (
                        <GameRequestCard key={game.id} game={game} onEdit={() => openEdit(game)} readOnly={false} />
                    ))}
                </TabsContent>

                <TabsContent value="published" className="space-y-4">
                    {publishedGames.map(game => (
                        <GameRequestCard key={game.id} game={game} onEdit={() => openEdit(game)} readOnly />
                    ))}
                </TabsContent>
            </Tabs>

            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle>Implement Game</DialogTitle>
                        <DialogDescription>
                            Add HTML/JS code or an external URL for this game request.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 py-4 overflow-y-auto flex-1">
                        <div className="bg-slate-50 p-4 rounded-md border">
                            <Label className="text-xs text-slate-500 uppercase font-bold">Game Title</Label>
                            <p className="mt-1 text-lg font-bold">{editingGame?.title}</p>
                            <Label className="text-xs text-slate-500 uppercase font-bold mt-3">Request Details</Label>
                            <p className="mt-1 text-sm whitespace-pre-wrap">{editingGame?.description_prompt}</p>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="coinPrice">Coin Price (for students)</Label>
                            <Input
                                id="coinPrice"
                                type="number"
                                min="0"
                                placeholder="e.g., 100"
                                value={coinPrice}
                                onChange={(e) => setCoinPrice(Number(e.target.value))}
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="code">Implementation (Code or URL)</Label>
                            <Textarea
                                id="code"
                                placeholder="<html>...</html> or https://..."
                                className="min-h-[300px] max-h-[400px] font-mono text-xs resize-y"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                            />
                        </div>
                    </div>

                    <DialogFooter className="flex-shrink-0">
                        <Button onClick={handleUpdateGame} disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                            Save & Send for Review
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

function GameRequestCard({ game, onEdit, readOnly = false }: { game: any, onEdit: () => void, readOnly?: boolean }) {
    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div className="flex-1">
                        <CardTitle className="text-lg font-bold">
                            {game.title || 'Untitled Game'}
                        </CardTitle>
                        <CardDescription className="mt-1">
                            Teacher: {game.users?.full_name || 'Unknown'} • Price: {game.price || 0} coins • Requested: {new Date(game.created_at).toLocaleDateString()}
                        </CardDescription>
                    </div>
                    <Badge variant={game.status === 'published' ? 'default' : 'outline'}>
                        {game.status}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-slate-700 whitespace-pre-wrap bg-slate-50 p-3 rounded-md border">
                    {game.description_prompt}
                </p>
            </CardContent>
            <CardFooter className="justify-end">
                {!readOnly && (
                    <Button onClick={onEdit} variant={game.status === 'needs_edit' ? 'destructive' : 'default'}>
                        {game.status === 'needs_edit' ? 'Fix Implementation' : 'Implement Game'}
                    </Button>
                )}
                {readOnly && (
                    <Button variant="outline" onClick={onEdit}>View/Edit</Button>
                )}
            </CardFooter>
        </Card>
    )
}
