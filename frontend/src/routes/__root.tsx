import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'

import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { NotFoundPage } from '@/components/error-pages'
import { AiChatbot } from '@/components/site/AiChatbot'
import { DashboardSidebar, SiteFooter, SiteHeader } from '@/components/site/shell'
import { AuthProvider } from '@/lib/auth'
import { LangSync } from '@/lib/i18n'

import '@fontsource-variable/anek-telugu/wdth.css'
import '../styles.css'

const siteName = 'AgriMarket Intelligence AI'
const siteDescription =
  '7-day mandi price forecasts and direct-buyer comparison for farmers in Andhra Pradesh, in Telugu and English.'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: siteName,
      },
      {
        name: 'description',
        content: siteDescription,
      },
      {
        property: 'og:title',
        content: siteName,
      },
      {
        property: 'og:description',
        content: siteDescription,
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        name: 'twitter:card',
        content: 'summary_large_image',
      },
    ],
    links: [
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: '/favicon.svg',
      },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFoundPage,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <AuthProvider>
          <TooltipProvider>
            <LangSync />
            <SiteHeader />
            <div className="min-h-[calc(100vh-8rem)] lg:grid lg:grid-cols-[248px_1fr]">
              <DashboardSidebar />
              <div className="min-w-0">{children}</div>
            </div>
            <SiteFooter />
            <AiChatbot />
          </TooltipProvider>
        </AuthProvider>
        <Toaster />
        <Scripts />
      </body>
    </html>
  )
}
