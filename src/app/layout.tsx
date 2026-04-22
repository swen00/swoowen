import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "YouTube X Hunter",
  description: "Local-first workbench for script → storyboard → prompt → image",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen antialiased">
        <StoreProvider>
          <div className="min-h-screen flex flex-col">
            <AppNav />
            <main className="flex-1">{children}</main>
            <footer className="border-t border-line py-4 text-center text-xs text-ink-muted">
              Local-first workbench · V1
            </footer>
          </div>
        </StoreProvider>
      </body>
    </html>
  );
}

function AppNav() {
  return (
    <header className="border-b border-line bg-white/70 backdrop-blur sticky top-0 z-20">
      <div className="mx-auto max-w-6xl flex items-center justify-between px-6 py-3">
        <Link href="/projects" className="flex items-center gap-2 font-semibold">
          <span className="inline-block h-6 w-6 rounded bg-ink text-white text-xs flex items-center justify-center">
            Y
          </span>
          <span>YouTube X Hunter</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <NavLink href="/projects">Projects</NavLink>
          <NavLink href="/characters">Characters</NavLink>
          <NavLink href="/batch">Batch</NavLink>
        </nav>
      </div>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="px-3 py-1.5 rounded-md text-ink-soft hover:bg-stone-100 hover:text-ink"
    >
      {children}
    </Link>
  );
}
