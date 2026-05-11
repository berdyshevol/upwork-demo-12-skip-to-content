import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Art Inquiry AI Responder",
  description: "AI-drafted replies to collector inquiries for fine-art galleries.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <header className="border-b border-ink/15 px-6 py-5 flex items-center justify-between bg-parchment">
          <a href="/" className="text-xl tracking-tight">
            <span className="font-semibold">Atelier</span>
            <span className="ml-2 text-ink/60 text-sm uppercase tracking-widest">
              AI Inquiry Studio
            </span>
          </a>
          <nav className="text-sm text-ink/70 flex gap-6">
            <a href="/" className="hover:text-ink">Inbox</a>
            <a href="/prompt" className="hover:text-ink">Prompt</a>
          </nav>
        </header>
        <main className="px-6 py-8 max-w-5xl mx-auto">{children}</main>
      </body>
    </html>
  );
}
