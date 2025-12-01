import { ReactNode } from 'react'
import Link from 'next/link'
import { BarChart3, Gamepad2, Coins, GraduationCap } from 'lucide-react'

export default function AdminLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-slate-50">
            <nav className="bg-white border-b border-slate-200 px-6 py-4">
                <div className="flex items-center gap-6">
                    <h1 className="text-xl font-bold text-slate-900">Admin Panel</h1>
                    <div className="flex gap-4">
                        <Link
                            href="/admin"
                            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            <Gamepad2 className="w-4 h-4" />
                            Games
                        </Link>
                        <Link
                            href="/admin/analytics"
                            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            <BarChart3 className="w-4 h-4" />
                            Analytics
                        </Link>
                        <Link
                            href="/admin/coins"
                            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            <Coins className="w-4 h-4" />
                            Coins
                        </Link>
                        <Link
                            href="/admin/classes"
                            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            <GraduationCap className="w-4 h-4" />
                            Classes
                        </Link>
                    </div>
                </div>
            </nav>
            <main>{children}</main>
        </div>
    )
}
