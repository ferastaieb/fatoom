'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { UserRole } from '@/lib/auth'
import { signupAction } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2 } from 'lucide-react'

export default function SignupPage() {
    const [name, setName] = useState('')
    const [phoneNumber, setPhoneNumber] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const router = useRouter()

    const handleSignup = async (role: UserRole) => {
        setLoading(true)
        setError('')

        try {
            const result = await signupAction({
                name,
                phone_number: phoneNumber,
                password_hash: password,
                role,
            })

            if (result.success) {
                router.push('/login')
            } else {
                if (result.error?.includes('23505') || result.error?.includes('unique')) {
                    setError('Phone number already registered.')
                } else {
                    setError(result.error || 'Signup failed.')
                }
            }
        } catch (err: any) {
            console.error(err)
            setError('An unexpected error occurred.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold text-center">Create Account</CardTitle>
                    <CardDescription className="text-center">
                        Join Fatoom to start learning and playing!
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="student" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 mb-4">
                            <TabsTrigger value="student">Student</TabsTrigger>
                            <TabsTrigger value="teacher">Teacher</TabsTrigger>
                        </TabsList>

                        {['student', 'teacher'].map((role) => (
                            <TabsContent key={role} value={role}>
                                <form onSubmit={(e) => { e.preventDefault(); handleSignup(role as UserRole); }} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor={`${role}-name`}>Full Name</Label>
                                        <Input
                                            id={`${role}-name`}
                                            placeholder="John Doe"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor={`${role}-phone`}>Phone Number</Label>
                                        <Input
                                            id={`${role}-phone`}
                                            type="tel"
                                            placeholder="1234567890"
                                            value={phoneNumber}
                                            onChange={(e) => setPhoneNumber(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor={`${role}-password`}>Password</Label>
                                        <Input
                                            id={`${role}-password`}
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                        />
                                    </div>
                                    {error && (
                                        <div className="text-sm text-red-500 text-center">{error}</div>
                                    )}
                                    <Button type="submit" className="w-full" disabled={loading}>
                                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                        Sign Up as {role === 'student' ? 'Student' : 'Teacher'}
                                    </Button>
                                </form>
                            </TabsContent>
                        ))}
                    </Tabs>
                    <div className="mt-4 text-center text-sm">
                        Already have an account? <a href="/login" className="underline text-blue-600">Log in</a>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
