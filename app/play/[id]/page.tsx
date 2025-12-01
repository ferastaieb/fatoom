'use client'

import { useEffect, useState, use } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'

export default function PlayGamePage({ params }: { params: Promise<{ id: string }> }) {
    const [game, setGame] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const router = useRouter()

    // Unwrap params
    const { id } = use(params)

    useEffect(() => {
        const fetchGame = async () => {
            const { data, error } = await supabase
                .from('games')
                .select('*')
                .eq('id', id)
                .single()

            if (data) {
                setGame(data)
            } else {
                console.error(error)
            }
            setLoading(false)
        }

        fetchGame()
    }, [id])

    if (loading) return <div className="h-screen flex items-center justify-center bg-black text-white">Loading Game...</div>
    if (!game) return <div className="h-screen flex items-center justify-center bg-black text-white">Game not found</div>

    const isUrl = game.generated_code.trim().startsWith('http')

    return (
        <div className="fixed inset-0 bg-black z-50 flex flex-col">
            {/* Header / Controls */}
            <div className="absolute top-4 right-4 z-50">
                <Button
                    variant="destructive"
                    size="icon"
                    className="rounded-full w-12 h-12 shadow-lg border-2 border-white"
                    onClick={() => router.back()}
                >
                    <X className="w-6 h-6" />
                </Button>
            </div>

            {/* Game Container */}
            <div className="flex-1 w-full h-full">
                <iframe
                    src={isUrl ? game.generated_code : undefined}
                    srcDoc={!isUrl ? game.generated_code : undefined}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={game.description_prompt}
                />
            </div>
        </div>
    )
}
