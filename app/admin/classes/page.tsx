'use client'

import { useUser } from '@/hooks/useUser'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Loader2, Plus, Pencil, Trash2 } from 'lucide-react'

export default function AdminClassesPage() {
    const { user, loading } = useUser()
    const [classes, setClasses] = useState<any[]>([])
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [className, setClassName] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        if (user) {
            fetchClasses()
        }
    }, [user])

    const fetchClasses = async () => {
        const { data } = await supabase
            .from('classes')
            .select('*, schools(name)')
            .order('name', { ascending: true })

        if (data) setClasses(data)
    }

    const handleCreateClass = async () => {
        if (!className.trim()) return
        setIsSubmitting(true)

        const { error } = await supabase
            .from('classes')
            .insert({ name: className })

        setIsSubmitting(false)

        if (!error) {
            setIsCreateOpen(false)
            setClassName('')
            fetchClasses()
        } else {
            console.error(error)
            alert('Failed to create class')
        }
    }

    const handleDeleteClass = async (id: string) => {
        if (!confirm('Are you sure you want to delete this class?')) return

        const { error } = await supabase
            .from('classes')
            .delete()
            .eq('id', id)

        if (!error) {
            fetchClasses()
        } else {
            console.error(error)
            alert('Failed to delete class')
        }
    }

    if (loading || !user) return <div className="p-8 text-center">Loading...</div>

    return (
        <div className="space-y-8 p-8">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900">Classes</h2>
                    <p className="text-slate-500">Manage school classes.</p>
                </div>
                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Class
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Class</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="className">Class Name</Label>
                                <Input
                                    id="className"
                                    placeholder="e.g., Grade 5A"
                                    value={className}
                                    onChange={(e) => setClassName(e.target.value)}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleCreateClass} disabled={isSubmitting || !className.trim()}>
                                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                Create
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {classes.map((cls) => (
                    <Card key={cls.id}>
                        <CardHeader>
                            <CardTitle>{cls.name}</CardTitle>
                            <CardDescription>ID: {cls.id}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex justify-end gap-2">
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => handleDeleteClass(cls.id)}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
                {classes.length === 0 && (
                    <div className="col-span-full text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
                        <p className="text-slate-500">No classes yet.</p>
                        <Button variant="link" onClick={() => setIsCreateOpen(true)}>Create your first class</Button>
                    </div>
                )}
            </div>
        </div>
    )
}
