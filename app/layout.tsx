import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
    display: "swap",
});

export const metadata: Metadata = {
    title: {
        default: "ClipForge — Export in 4K. Free. No CapCut Required.",
        template: "%s | ClipForge",
    },
    description:
        "Browser-based video editor with AI captions, 4K exports, and no app download required. The CapCut alternative built for creators.",
    keywords: [
        "video editor",
        "CapCut alternative",
        "4K export",
        "AI captions",
        "browser video editor",
        "TikTok editor",
        "YouTube editor",
    ],
    authors: [{ name: "ClipForge" }],
    openGraph: {
        type: "website",
        locale: "en_US",
        url: "https://clipforge.app",
        title: "ClipForge — Expert-level video editing in your browser",
        description: "Export in 4K. Free. No CapCut Required.",
        siteName: "ClipForge",
    },
    twitter: {
        card: "summary_large_image",
        title: "ClipForge — Export in 4K. Free. No CapCut Required.",
        description: "Browser-based video editor with AI captions and 4K exports.",
    },
    robots: { index: true, follow: true },
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    themeColor: "#7c3aed",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" className={inter.variable} suppressHydrationWarning>
            <body className="min-h-screen bg-background font-sans antialiased">
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
