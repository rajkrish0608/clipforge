"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Caption, CaptionStyle } from "@/types/editor";

const CAPTION_STYLES: { id: CaptionStyle; label: string; preview: string; className: string }[] = [
    {
        id: "tiktok-bold",
        label: "TikTok Bold",
        preview: "BOLD TEXT",
        className: "font-black text-white text-shadow-lg uppercase tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]",
    },
    {
        id: "youtube-clean",
        label: "YouTube Clean",
        preview: "Clean Style",
        className: "font-semibold text-white bg-black/70 px-2 py-1 rounded",
    },
    {
        id: "minimal",
        label: "Minimal",
        preview: "Minimal",
        className: "font-medium text-white/90 italic",
    },
    {
        id: "karaoke",
        label: "Karaoke",
        preview: "Word by word",
        className: "font-bold text-yellow-300 drop-shadow-[0_0_8px_rgba(255,200,0,0.8)]",
    },
];

interface CaptionEditorProps {
    captions: Caption[];
    onCaptionsChange: (captions: Caption[]) => void;
    captionStyle: CaptionStyle;
    onStyleChange: (style: CaptionStyle) => void;
    isGenerating?: boolean;
}

export function CaptionEditor({
    captions, onCaptionsChange, captionStyle, onStyleChange, isGenerating,
}: CaptionEditorProps) {
    const [editingId, setEditingId] = useState<string | null>(null);

    const updateCaption = (id: string, text: string) => {
        onCaptionsChange(captions.map((c) => c.id === id ? { ...c, text } : c));
    };

    const deleteCaption = (id: string) => {
        onCaptionsChange(captions.filter((c) => c.id !== id));
    };

    const formatTime = (s: number) => {
        const m = Math.floor(s / 60);
        const sec = (s % 60).toFixed(1);
        return `${m}:${sec.padStart(4, "0")}`;
    };

    return (
        <div className="flex flex-col h-full bg-card">
            {/* Style picker */}
            <div className="p-3 border-b border-border">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Caption Style
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                    {CAPTION_STYLES.map((style) => (
                        <button
                            key={style.id}
                            onClick={() => onStyleChange(style.id)}
                            className={cn(
                                "rounded-lg p-2.5 text-center border transition-all duration-200 bg-black/50",
                                captionStyle === style.id
                                    ? "border-primary ring-1 ring-primary/50"
                                    : "border-border hover:border-primary/40"
                            )}
                        >
                            <span className={cn("text-xs block", style.className)}>
                                {style.preview}
                            </span>
                            <span className="text-[10px] text-muted-foreground mt-1 block font-medium">
                                {style.label}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Caption list */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {isGenerating ? (
                    <div className="flex flex-col items-center justify-center h-32 gap-3">
                        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        <p className="text-xs text-muted-foreground">Generating captions with Whisper...</p>
                    </div>
                ) : captions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 gap-2">
                        <p className="text-xs text-muted-foreground text-center">
                            No captions yet. Click{" "}
                            <span className="text-primary font-medium">AI Captions</span> to auto-generate.
                        </p>
                    </div>
                ) : (
                    captions.map((caption) => (
                        <div
                            key={caption.id}
                            className={cn(
                                "group rounded-lg border p-2.5 transition-all duration-200",
                                editingId === caption.id
                                    ? "border-primary/60 bg-primary/5"
                                    : "border-border bg-secondary/30 hover:border-border/80"
                            )}
                        >
                            <div className="flex items-center justify-between mb-1.5">
                                <span className="text-[10px] font-mono text-muted-foreground">
                                    {formatTime(caption.start)} → {formatTime(caption.end)}
                                </span>
                                <button
                                    onClick={() => deleteCaption(caption.id)}
                                    className="opacity-0 group-hover:opacity-100 text-[10px] text-destructive hover:text-red-400 transition-all"
                                >
                                    Remove
                                </button>
                            </div>
                            {editingId === caption.id ? (
                                <textarea
                                    autoFocus
                                    value={caption.text}
                                    onChange={(e) => updateCaption(caption.id, e.target.value)}
                                    onBlur={() => setEditingId(null)}
                                    className="w-full text-xs bg-transparent border-none outline-none resize-none text-foreground"
                                    rows={2}
                                />
                            ) : (
                                <p
                                    onClick={() => setEditingId(caption.id)}
                                    className="text-xs text-foreground cursor-text leading-relaxed"
                                >
                                    {caption.text}
                                </p>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
