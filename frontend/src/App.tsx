import { BrowserRouter, Routes, Route } from "react-router-dom"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Providers } from "@/providers"
import { TopBar } from "@/components/layout/top-bar"
import { HomePage } from "@/pages/home-page"
import { GalleryPage } from "@/pages/gallery-page"

export default function App() {
  return (
    <Providers>
      <TooltipProvider delayDuration={200}>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-background">
            <TopBar />
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/gallery" element={<GalleryPage />} />
              </Routes>
            </main>
            <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
              Project Punks - generative NFTs on Ethereum
            </footer>
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </Providers>
  )
}
