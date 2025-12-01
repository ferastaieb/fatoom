import { ReactNode } from 'react'
import Link from 'next/link'
import { Gamepad2, Play } from 'lucide-react'

export default function TeacherLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-screen bg-slate-50">
            <nav className="bg-white border-b border-slate-200 px-6 py-4">
                <div className="flex items-center gap-6">
                    <h1 className="text-xl font-bold text-[#00695C]">Teacher Dashboard</h1>
                    <div className="flex gap-4">
                        <Link
                            href="/teacher"
                            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            <Gamepad2 className="w-4 h-4" />
                            My Games
                        </Link>
                        <Link
                            href="/teacher/games"
                            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                            <Play className="w-4 h-4" />
                            Published Games
                        </Link>
                    </div>
                </div>
            </nav>
            <main>{children}</main>
        </div>
    )
}
