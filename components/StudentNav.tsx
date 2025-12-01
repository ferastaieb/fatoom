'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export function StudentNav() {
    return (
        <nav className="relative z-10 bg-white/80 backdrop-blur-md border-b-4 border-[#40C4FF] px-4 py-3 shadow-lg sticky top-0">
            <div className="max-w-6xl mx-auto flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-[#FF4081] rounded-full flex items-center justify-center text-white font-bold text-xl shadow-md">
                        F
                    </div>
                    <h1 className="text-2xl font-bold text-[#40C4FF] tracking-wide">Fatoom</h1>
                </div>

                <div className="flex gap-2 md:gap-4 overflow-x-auto pb-1 md:pb-0">
                    <NavLink href="/student" icon="/assets/controller.png" label="My Games" exact />
                    <NavLink href="/student/store" icon="/assets/store.png" label="Game Store" />
                    <NavLink href="/student/settings" icon="/assets/settings.png" label="Settings" />
                </div>
            </div>
        </nav>
    )
}

function NavLink({ href, icon, label, exact = false }: { href: string, icon: string, label: string, exact?: boolean }) {
    const pathname = usePathname()
    const isActive = exact ? pathname === href : pathname.startsWith(href)

    return (
        <Link
            href={href}
            className={cn(
                "flex flex-col items-center gap-1 min-w-[80px] p-2 rounded-xl transition-all hover:scale-105 active:scale-95 group",
                isActive ? "bg-[#40C4FF]/20" : "hover:bg-[#40C4FF]/10"
            )}
        >
            <div className={cn(
                "relative w-8 h-8 md:w-10 md:h-10 transition-all",
                isActive ? "drop-shadow-xl scale-110" : "drop-shadow-md group-hover:drop-shadow-xl"
            )}>
                <Image src={icon} alt={label} fill className="object-contain" />
            </div>
            <span className={cn(
                "text-xs md:text-sm font-bold transition-colors",
                isActive ? "text-[#0091EA]" : "text-slate-600 group-hover:text-[#40C4FF]"
            )}>{label}</span>
        </Link>
    )
}
