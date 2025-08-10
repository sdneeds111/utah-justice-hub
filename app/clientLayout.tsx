"use client"

import type React from "react"

import { usePathname } from "next/navigation"
import { EnvSetupNotice } from "@/components/env-setup-notice"

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()

  // Don't show env notice on auth pages
  const showEnvNotice = !pathname?.startsWith("/auth")

  return (
    <>
      {showEnvNotice && <EnvSetupNotice />}
      {children}
    </>
  )
}
