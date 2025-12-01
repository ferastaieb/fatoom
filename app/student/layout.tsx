import { Fredoka } from 'next/font/google'
import { cn } from '@/lib/utils'
import Image from 'next/image'
import { StudentNav } from '@/components/StudentNav'

const fredoka = Fredoka({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700'] })

export default function StudentLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className={cn(fredoka.className, "min-h-screen bg-[#E3F2FD] relative overflow-x-hidden")}>
            {/* Background Image */}
            <div className="fixed inset-0 z-0 opacity-20 pointer-events-none">
                <Image
                    src="/assets/bg.png"
                    alt="Space Background"
                    fill
                    className="object-cover"
                />
            </div>

            {/* Navigation Bar */}
            <StudentNav />

            {/* Main Content */}
            <main className="relative z-10 max-w-6xl mx-auto px-4 py-8">
                {children}
            </main>
        </div>
    )
}
