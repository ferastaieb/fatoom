'use client'

import { useUser } from '@/hooks/useUser'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Loader2, Plus, Copy, Check, Trash2, Edit2 } from 'lucide-react'

export default function AdminCoinsPage() {
    const { user, loading } = useUser()
    const [vouchers, setVouchers] = useState<any[]>([])
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [isEditOpen, setIsEditOpen] = useState(false)
    const [amount, setAmount] = useState(100)
    const [quantity, setQuantity] = useState(1)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [copiedCode, setCopiedCode] = useState<string | null>(null)
    const [editingVoucher, setEditingVoucher] = useState<any>(null)
    const [editAmount, setEditAmount] = useState(0)

    useEffect(() => {
        if (user) {
            fetchVouchers()
        }
    }, [user])

    const fetchVouchers = async () => {
        const { data } = await supabase
            .from('vouchers')
            .select('*')
            .order('created_at', { ascending: false })

        if (data) setVouchers(data)
    }

    const generateCode = () => {
        return Math.random().toString(36).substring(2, 10).toUpperCase()
    }

    const handleGenerateVouchers = async () => {
        setIsSubmitting(true)

        const newVouchers = Array.from({ length: quantity }, () => ({
            code: generateCode(),
            amount: amount,
            is_used: false
        }))

        const { error } = await supabase
            .from('vouchers')
            .insert(newVouchers)

        setIsSubmitting(false)

        if (!error) {
            setIsCreateOpen(false)
            setAmount(100)
            setQuantity(1)
            fetchVouchers()
        } else {
            console.error(error)
            alert('Failed to generate vouchers')
        }
    }

    const handleUpdateVoucher = async () => {
        if (!editingVoucher) return
        setIsSubmitting(true)

        const { error } = await supabase
            .from('vouchers')
            .update({ amount: editAmount })
            .eq('id', editingVoucher.id)

        setIsSubmitting(false)

        if (!error) {
            setIsEditOpen(false)
            setEditingVoucher(null)
            fetchVouchers()
        } else {
            console.error(error)
            alert('Failed to update voucher')
        }
    }

    const handleDeleteVoucher = async (id: string) => {
        if (!confirm('Are you sure you want to delete this voucher?')) return

        const { error } = await supabase
            .from('vouchers')
            .delete()
            .eq('id', id)

        if (!error) {
            fetchVouchers()
        } else {
            console.error(error)
            alert('Failed to delete voucher')
        }
    }

    const openEdit = (voucher: any) => {
        setEditingVoucher(voucher)
        setEditAmount(voucher.amount)
        setIsEditOpen(true)
    }

    const copyToClipboard = (code: string) => {
        navigator.clipboard.writeText(code)
        setCopiedCode(code)
        setTimeout(() => setCopiedCode(null), 2000)
    }

    if (loading || !user) return <div className="p-8 text-center">Loading...</div>

    const unusedVouchers = vouchers.filter(c => !c.is_used)
    const usedVouchers = vouchers.filter(c => c.is_used)

    return (
        <div className="space-y-8 p-8">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900">Vouchers</h2>
                    <p className="text-slate-500">Generate and manage coin redemption codes.</p>
                </div>
                <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Generate Codes
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Generate Vouchers</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="amount">Coin Amount</Label>
                                <Input
                                    id="amount"
                                    type="number"
                                    min="1"
                                    value={amount}
                                    onChange={(e) => setAmount(Number(e.target.value))}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="quantity">Number of Codes</Label>
                                <Input
                                    id="quantity"
                                    type="number"
                                    min="1"
                                    max="100"
                                    value={quantity}
                                    onChange={(e) => setQuantity(Number(e.target.value))}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleGenerateVouchers} disabled={isSubmitting}>
                                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                Generate
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Edit Voucher</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label htmlFor="editAmount">Coin Amount</Label>
                                <Input
                                    id="editAmount"
                                    type="number"
                                    min="1"
                                    value={editAmount}
                                    onChange={(e) => setEditAmount(Number(e.target.value))}
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={handleUpdateVoucher} disabled={isSubmitting}>
                                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                Update
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Unused Vouchers ({unusedVouchers.length})</CardTitle>
                        <CardDescription>Available codes ready to be redeemed</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-2">
                            {unusedVouchers.map((voucher) => (
                                <div key={voucher.id} className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                                    <div>
                                        <p className="font-mono font-bold text-lg">{voucher.code}</p>
                                        <p className="text-sm text-slate-600">{voucher.amount} coins</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => openEdit(voucher)}
                                        >
                                            <Edit2 className="w-4 h-4 text-slate-500" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleDeleteVoucher(voucher.id)}
                                        >
                                            <Trash2 className="w-4 h-4 text-red-500" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => copyToClipboard(voucher.code)}
                                        >
                                            {copiedCode === voucher.code ? (
                                                <Check className="w-4 h-4 text-green-600" />
                                            ) : (
                                                <Copy className="w-4 h-4" />
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            ))}
                            {unusedVouchers.length === 0 && (
                                <p className="text-center text-slate-500 py-8">No unused vouchers</p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Used Vouchers ({usedVouchers.length})</CardTitle>
                        <CardDescription>Codes that have been redeemed</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-2">
                            {usedVouchers.slice(0, 10).map((voucher) => (
                                <div key={voucher.id} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg opacity-60">
                                    <div>
                                        <p className="font-mono font-bold">{voucher.code}</p>
                                        <p className="text-sm text-slate-600">{voucher.amount} coins</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <p className="text-xs text-slate-500">
                                            Used by: {voucher.used_by?.substring(0, 8)}...
                                        </p>
                                        <p className="text-xs text-slate-500">Used</p>
                                    </div>
                                </div>
                            ))}
                            {usedVouchers.length === 0 && (
                                <p className="text-center text-slate-500 py-8">No used vouchers yet</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
