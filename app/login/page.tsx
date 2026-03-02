"use client";

import { signIn, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";

export default function LoginPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get("callbackUrl") ?? "/editor";

    useEffect(() => {
        if (session) router.push(callbackUrl);
    }, [session, router, callbackUrl]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 relative overflow-hidden">
            {/* Background glow */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[100px]" />
            </div>

            <Link href="/" className="flex items-center gap-2 mb-10">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-forge-500 to-neon-pink flex items-center justify-center shadow-lg shadow-primary/30">
                    <span className="text-white font-black text-sm">CF</span>
                </div>
                <span className="font-bold text-2xl gradient-text">ClipForge</span>
            </Link>

            <div className="glass-card p-8 w-full max-w-sm text-center">
                <h1 className="text-2xl font-black mb-2">Welcome back</h1>
                <p className="text-sm text-muted-foreground mb-8">
                    Sign in to access your projects and exports.
                </p>

                <button
                    onClick={() => signIn("google", { callbackUrl })}
                    className="btn-secondary w-full gap-3 py-3 text-sm"
                >
                    <svg viewBox="0 0 24 24" className="w-5 h-5">
                        <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
                        <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.615 24 12.255 24z" />
                        <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z" />
                        <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.64 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
                    </svg>
                    Continue with Google
                </button>

                <p className="mt-6 text-xs text-muted-foreground">
                    By signing in, you agree to our{" "}
                    <a href="#" className="text-primary hover:underline">Terms</a> and{" "}
                    <a href="#" className="text-primary hover:underline">Privacy Policy</a>.
                </p>
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
                No account?{" "}
                <Link href="/editor" className="text-primary hover:underline">
                    Try the editor for free →
                </Link>
            </p>
        </div>
    );
}
