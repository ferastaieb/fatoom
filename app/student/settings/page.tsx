'use client'

import { useUser } from '@/hooks/useUser'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Loader2, Settings, User, School } from 'lucide-react'
import Image from 'next/image'

export default function StudentSettingsPage() {
    const { user, loading } = useUser()
    const [classes, setClasses] = useState<any[]>([])
    const [classId, setClassId] = useState('')
    const [isOpen, setIsOpen] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        fetchClasses()
        if (user?.class_id) {
            setClassId(user.class_id)
        }
    }, [user])

    const fetchClasses = async () => {
        const { data } = await supabase
            .from('classes')
            .select('*')
            .order('name', { ascending: true })

        if (data) setClasses(data)
    }

    const handleUpdateClass = async () => {
        if (!user || !classId) return
        setIsSubmitting(true)

        try {
            const { joinClassAction } = await import('@/app/actions/student')
            const result = await joinClassAction(user.id, classId)

            if (!result.success) {
                console.error(result.error)
                alert('Failed to update class: ' + result.error)
            } else {
                setIsOpen(false)
                window.location.reload()
            }
        } catch (err) {
            console.error(err)
            alert('Failed to update class')
        } finally {
            setIsSubmitting(false)
        }
    }

    const getCurrentClassName = () => {
        const currentClass = classes.find(c => c.id === user?.class_id)
        return currentClass?.name || 'Not assigned'
    }

    if (loading || !user) return <div className="flex justify-center items-center min-h-[50vh]"><div className="animate-bounce text-2xl font-bold text-[#40C4FF]">Loading...</div></div>

    return (
        <div className="space-y-8">
            <div className="flex items-center gap-4 bg-white/90 backdrop-blur-sm p-6 rounded-3xl shadow-xl border-b-8 border-[#9C27B0]">
                <div className="relative w-16 h-16">
                    <Image src="/assets/settings.png" alt="Settings" fill className="object-contain" />
                </div>
                <div>
                    <h1 className="text-3xl md:text-4xl font-black text-[#9C27B0] drop-shadow-sm">Settings</h1>
                    <p className="text-slate-500 font-bold text-lg">Manage your profile</p>
                </div>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
                {/* Profile Card */}
                <Card className="overflow-hidden border-4 border-white bg-white/90 shadow-lg rounded-3xl">
                    <CardHeader className="bg-gradient-to-r from-blue-100 to-cyan-100 border-b-2 border-slate-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-white rounded-full shadow-sm">
                                <User className="w-6 h-6 text-[#40C4FF]" />
                            </div>
                            <CardTitle className="text-xl font-black text-slate-800">My Profile</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6 space-y-4">
                        <div>
                            <Label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Full Name</Label>
                            <p className="text-xl font-bold text-slate-700">{user.full_name}</p>
                        </div>
                        <div>
                            <Label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Phone Number</Label>
                            <p className="text-xl font-bold text-slate-700">{user.phone_number}</p>
                        </div>
                    </CardContent>
                </Card>

                {/* Class Card */}
                <Card className="overflow-hidden border-4 border-white bg-white/90 shadow-lg rounded-3xl">
                    <CardHeader className="bg-gradient-to-r from-purple-100 to-pink-100 border-b-2 border-slate-100">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-white rounded-full shadow-sm">
                                <School className="w-6 h-6 text-[#9C27B0]" />
                            </div>
                            <CardTitle className="text-xl font-black text-slate-800">My Class</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="mb-6">
                            <Label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Class</Label>
                            <p className="text-2xl font-black text-[#9C27B0] mt-1">{getCurrentClassName()}</p>
                        </div>

                        <Dialog open={isOpen} onOpenChange={setIsOpen}>
                            <DialogTrigger asChild>
                                <Button className="w-full bg-[#9C27B0] hover:bg-[#7B1FA2] text-white font-bold text-lg py-6 rounded-xl shadow-[0_4px_0_#6A1B9A] active:shadow-none active:translate-y-[4px] transition-all">
                                    <Settings className="w-5 h-5 mr-2" />
                                    {user.class_id ? 'Change Class' : 'Join a Class'}
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md rounded-3xl border-4 border-[#9C27B0]">
                                <DialogHeader>
                                    <DialogTitle className="text-2xl font-black text-[#9C27B0] text-center">Select Your Class</DialogTitle>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="classId" className="font-bold text-slate-600">Choose from list:</Label>
                                        <Select value={classId} onValueChange={setClassId}>
                                            <SelectTrigger className="h-12 rounded-xl border-2 border-slate-200 font-bold text-slate-700">
                                                <SelectValue placeholder="Select a class" />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl border-2 border-slate-200">
                                                {classes.map((cls) => (
                                                    <SelectItem key={cls.id} value={cls.id} className="font-medium focus:bg-purple-50 focus:text-purple-900 rounded-lg cursor-pointer">
                                                        {cls.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button
                                        onClick={handleUpdateClass}
                                        disabled={isSubmitting || !classId}
                                        className="w-full bg-[#76FF03] hover:bg-[#64DD17] text-white font-black text-lg py-6 rounded-xl shadow-[0_4px_0_#43A047] active:shadow-none active:translate-y-[4px] transition-all"
                                    >
                                        {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : 'SAVE CHANGES ✅'}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

