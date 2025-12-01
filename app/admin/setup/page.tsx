'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signupAction } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Loader2, ShieldAlert } from 'lucide-react'

export default function AdminSetupPage() {
    const [masterKey, setMasterKey] = useState('')
    const [name, setName] = useState('')
    const [phoneNumber, setPhoneNumber] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)
    const router = useRouter()

    const handleCreateAdmin = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        if (masterKey !== '123456') {
            setError('Invalid Master Key')
            setLoading(false)
            return
        }

        try {
            const result = await signupAction({
                name,
                phone_number: phoneNumber,
                password_hash: password,
                role: 'admin',
            })

            if (result.success) {
                setSuccess(true)
                setTimeout(() => router.push('/login'), 2000)
            } else {
                if (result.error?.includes('23505') || result.error?.includes('unique')) {
                    setError('Phone number already registered.')
                } else {
                    setError(result.error || 'Failed to create admin.')
                }
            }
        } catch (err: any) {
            console.error(err)
            setError('An unexpected error occurred.')
        } finally {
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-green-500 mb-2">Success!</h1>
                    <p>Admin account created. Redirecting...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
            <Card className="w-full max-w-md border-red-600 border-2 bg-slate-800 text-white">
                <CardHeader className="space-y-1">
                    <div className="flex justify-center mb-2">
                        <ShieldAlert className="w-12 h-12 text-red-500" />
                    </div>
                    <CardTitle className="text-2xl font-bold text-center text-red-500">Admin Setup</CardTitle>
                    <CardDescription className="text-center text-slate-400">
                        Restricted Area. Authorized Personnel Only.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleCreateAdmin} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="master-key" className="text-red-400">Master Key</Label>
                            <Input
                                id="master-key"
                                type="password"
                                placeholder="Enter Secret Key"
                                value={masterKey}
                                onChange={(e) => setMasterKey(e.target.value)}
                                className="bg-slate-900 border-red-900 text-white placeholder:text-slate-600"
                                required
                            />
                        </div>

                        <div className="border-t border-slate-700 my-4 pt-4 space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Admin Name</Label>
                                <Input
                                    id="name"
                                    placeholder="Admin Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="bg-slate-900 border-slate-700 text-white"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    placeholder="Login ID"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    className="bg-slate-900 border-slate-700 text-white"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="bg-slate-900 border-slate-700 text-white"
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="text-sm text-red-500 text-center font-bold">{error}</div>
                        )}
                        <Button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white" disabled={loading}>
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Create Admin Account
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
