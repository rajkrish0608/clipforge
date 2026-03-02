import Link from "next/link";
import { Check, Zap, Video, Wand2, Shield, Users } from "lucide-react";

const FEATURES = [
    { icon: Video, title: "4K Browser Exports", desc: "Export in stunning 4K directly from your browser — no app, no install." },
    { icon: Wand2, title: "AI Auto-Captions", desc: "OpenAI Whisper generates word-level captions in seconds." },
    { icon: Zap, title: "Client-Side Processing", desc: "FFmpeg.wasm processes video locally. Your footage never leaves your device." },
    { icon: Shield, title: "No Watermarks on Pro", desc: "Creator & Pro plans export clean — ready to publish instantly." },
    { icon: Users, title: "Referral Rewards", desc: "Refer a paying creator and get 1 month of Pro, automatically." },
];

const PLANS = [
    {
        name: "Free",
        price: 0,
        description: "For casual creators",
        features: ["720p exports", "Watermark on exports", "5 projects", "Basic trim & cut", "All aspect ratios"],
        cta: "Start Free",
        href: "/editor",
        highlighted: false,
    },
    {
        name: "Creator",
        price: 12,
        description: "For serious content creators",
        features: ["1080p exports", "No watermark", "Unlimited projects", "AI captions (Whisper)", "Speed controls (0.25x–2x)"],
        cta: "Go Creator",
        href: "/api/checkout",
        plan: "CREATOR",
        highlighted: true,
    },
    {
        name: "Pro",
        price: 29,
        description: "For studios & professionals",
        features: ["4K exports", "No watermark", "Unlimited projects", "Priority AI processing", "Cloudflare R2 storage", "Referral bonuses"],
        cta: "Go Pro",
        href: "/api/checkout",
        plan: "PRO",
        highlighted: false,
    },
];

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            {/* Nav */}
            <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 border-b border-border/50 backdrop-blur-xl bg-background/80">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-forge-500 to-neon-pink flex items-center justify-center">
                        <span className="text-white font-black text-sm">CF</span>
                    </div>
                    <span className="font-bold text-lg gradient-text">ClipForge</span>
                </div>
                <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
                    <a href="#features" className="hover:text-foreground transition-colors">Features</a>
                    <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
                    <a href="#referral" className="hover:text-foreground transition-colors">Referral</a>
                </div>
                <div className="flex items-center gap-3">
                    <Link href="/login" className="btn-secondary text-sm px-4 py-2">Log In</Link>
                    <Link href="/editor" className="btn-primary text-sm px-4 py-2">Start Editing</Link>
                </div>
            </nav>

            {/* Hero */}
            <section className="relative flex flex-col items-center text-center px-6 pt-24 pb-20 overflow-hidden">
                {/* Background glow */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[120px]" />
                    <div className="absolute top-1/2 left-1/4 w-[300px] h-[300px] rounded-full bg-neon-pink/8 blur-[80px]" />
                </div>

                <div className="relative z-10 max-w-4xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium mb-8 animate-fade-in">
                        <span className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse" />
                        The CapCut Alternative is Here
                    </div>

                    <h1 className="text-5xl md:text-7xl font-black leading-tight text-balance mb-6 animate-slide-up">
                        Export in{" "}
                        <span className="gradient-text">4K. Free.</span>
                        <br />
                        No CapCut Required.
                    </h1>

                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 text-balance animate-fade-in">
                        Browser-based video editor with AI captions, timeline editing, and 4K exports.
                        Your footage stays on your device — always.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up">
                        <Link href="/editor" className="btn-primary text-base px-8 py-3.5 animate-pulse-glow">
                            🎬 Start Editing — It&apos;s Free
                        </Link>
                        <a href="#features" className="btn-secondary text-base px-8 py-3.5">
                            See Features →
                        </a>
                    </div>

                    <p className="mt-6 text-sm text-muted-foreground">
                        No download. No account required to start. ✓
                    </p>
                </div>

                {/* Editor screenshot preview */}
                <div className="relative z-10 mt-16 w-full max-w-5xl mx-auto">
                    <div className="glass-card p-1 neon-border rounded-2xl overflow-hidden">
                        <div className="bg-card rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
                            <div className="w-full h-full flex flex-col">
                                {/* Mock toolbar */}
                                <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border bg-secondary/50">
                                    <div className="flex gap-1.5">
                                        <div className="w-3 h-3 rounded-full bg-red-500/60" />
                                        <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                                        <div className="w-3 h-3 rounded-full bg-green-500/60" />
                                    </div>
                                    <div className="flex-1 flex items-center justify-center gap-4">
                                        {["Upload", "⏹ 1x", "9:16", "AI Captions"].map((l) => (
                                            <div key={l} className="px-3 py-1 rounded-lg bg-border/50 text-xs text-muted-foreground">{l}</div>
                                        ))}
                                        <div className="ml-auto px-4 py-1 rounded-lg bg-primary/80 text-xs text-white font-semibold">Export ↓</div>
                                    </div>
                                </div>
                                {/* Mock preview area */}
                                <div className="flex flex-1 min-h-0">
                                    <div className="flex-1 bg-black/50 flex items-center justify-center">
                                        <div className="w-28 h-48 rounded-xl bg-gradient-to-br from-forge-600/30 to-neon-pink/20 border border-forge-500/30 flex items-center justify-center">
                                            <div className="text-center">
                                                <div className="w-10 h-10 rounded-full border-2 border-forge-400/60 flex items-center justify-center mx-auto mb-2">
                                                    <div className="w-0 h-0 border-l-[10px] border-l-forge-400 border-y-[6px] border-y-transparent ml-1" />
                                                </div>
                                                <p className="text-[8px] text-white/40">9:16 Preview</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="w-56 border-l border-border bg-card p-3">
                                        <p className="text-[10px] font-semibold text-muted-foreground uppercase mb-2">Captions</p>
                                        {["BOLD TEXT", "Clean Style", "Minimal"].map((s) => (
                                            <div key={s} className="rounded-lg px-2 py-1.5 mb-1.5 border border-border bg-secondary/30 text-[10px] text-foreground">{s}</div>
                                        ))}
                                    </div>
                                </div>
                                {/* Mock timeline */}
                                <div className="h-16 border-t border-border bg-background/80 flex items-center px-4 gap-2">
                                    {[40, 60, 80, 50, 70].map((w, i) => (
                                        <div key={i} className="h-10 rounded-lg bg-forge-600/40 border border-forge-500/30 flex-shrink-0" style={{ width: w }} />
                                    ))}
                                    <div className="absolute left-[38%] top-[75%] w-0.5 h-12 bg-primary rounded-full" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section id="features" className="py-24 px-6">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-4xl font-black text-center mb-4">
                        Everything you need to{" "}
                        <span className="gradient-text">go viral</span>
                    </h2>
                    <p className="text-muted-foreground text-center mb-16 max-w-xl mx-auto">
                        Professional tools built for TikTok, Reels, and YouTube creators.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {FEATURES.map(({ icon: Icon, title, desc }) => (
                            <div
                                key={title}
                                className="glass-card p-6 hover:border-primary/30 transition-all duration-300 group"
                            >
                                <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center mb-4 group-hover:bg-primary/25 transition-colors">
                                    <Icon className="w-6 h-6 text-primary" />
                                </div>
                                <h3 className="font-bold text-lg mb-2">{title}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Migration CTA banner */}
            <section className="py-16 px-6 bg-gradient-to-r from-forge-600/20 to-neon-pink/10 border-y border-primary/20">
                <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
                    <div>
                        <h3 className="text-3xl font-black mb-2">
                            Migrating from CapCut?
                        </h3>
                        <p className="text-muted-foreground max-w-md">
                            All your familiar controls — trim, text, speed, aspect ratio — plus 4K exports and
                            AI captions that CapCut charges extra for.
                        </p>
                    </div>
                    <Link href="/editor" className="btn-primary text-base px-8 py-4 whitespace-nowrap">
                        Switch to ClipForge →
                    </Link>
                </div>
            </section>

            {/* Pricing */}
            <section id="pricing" className="py-24 px-6">
                <div className="max-w-5xl mx-auto">
                    <h2 className="text-4xl font-black text-center mb-4">
                        Simple, honest <span className="gradient-text">pricing</span>
                    </h2>
                    <p className="text-muted-foreground text-center mb-16">
                        No surprise charges. Cancel anytime.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {PLANS.map((plan) => (
                            <div
                                key={plan.name}
                                className={`relative rounded-2xl p-6 border flex flex-col ${plan.highlighted
                                        ? "border-primary bg-primary/5 shadow-xl shadow-primary/10"
                                        : "border-border bg-card"
                                    }`}
                            >
                                {plan.highlighted && (
                                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-forge-500 to-neon-pink text-white text-xs font-bold whitespace-nowrap">
                                        Most Popular
                                    </div>
                                )}
                                <div className="mb-6">
                                    <h3 className="font-bold text-xl mb-1">{plan.name}</h3>
                                    <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
                                    <div className="flex items-end gap-1">
                                        <span className="text-4xl font-black">${plan.price}</span>
                                        {plan.price > 0 && <span className="text-muted-foreground mb-1">/mo</span>}
                                    </div>
                                </div>

                                <ul className="space-y-3 flex-1 mb-8">
                                    {plan.features.map((f) => (
                                        <li key={f} className="flex items-start gap-2 text-sm">
                                            <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                            <span className="text-foreground/80">{f}</span>
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href={plan.href}
                                    className={plan.highlighted ? "btn-primary" : "btn-secondary"}
                                >
                                    {plan.cta}
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Referral */}
            <section id="referral" className="py-24 px-6 bg-gradient-to-b from-transparent to-forge-900/20">
                <div className="max-w-3xl mx-auto text-center">
                    <div className="text-5xl mb-6">🎁</div>
                    <h2 className="text-4xl font-black mb-4">
                        Refer creators,{" "}
                        <span className="gradient-text">earn Pro free</span>
                    </h2>
                    <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
                        Share your referral link. Every time a creator you referred upgrades to a paid plan,
                        you get{" "}
                        <strong className="text-foreground">1 extra month of Pro — automatically.</strong>
                    </p>
                    <Link href="/editor" className="btn-primary text-base px-8 py-4">
                        Get Your Referral Link →
                    </Link>
                    <p className="text-xs text-muted-foreground mt-4">
                        Sign in to access your unique referral link and track earnings.
                    </p>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border py-12 px-6">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-forge-500 to-neon-pink" />
                        <span className="font-bold gradient-text">ClipForge</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        © {new Date().getFullYear()} ClipForge. Export in 4K. Free. No CapCut Required.
                    </p>
                    <div className="flex gap-4 text-sm text-muted-foreground">
                        <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
                        <a href="#" className="hover:text-foreground transition-colors">Terms</a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
