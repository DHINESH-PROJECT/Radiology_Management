'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from './providers'
import { useEffect } from 'react'

export default function Home() {
  const router = useRouter()
  const { user } = useAuth()
  const pathname = usePathname()

  useEffect(() => {
    // Small delay to ensure auth context is ready
    const timer = setTimeout(() => {
      if (user) {
        router.push('/dashboard')
      } else if (pathname === '/') {
        router.push('/login')
      }
    }, 100)

    return () => clearTimeout(timer)
  }, [user, router, pathname])

  return null
}
