"use client";

import { useState } from "react";
import {
    Play, Pause, SkipBack, Upload, Scissors, Zap,
    Download, Wand2, Ratio, SlidersHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AspectRatioPreset } from "@/types/editor";

const ASPECT_RATIOS: { label: string; value: AspectRatioPreset; icon: string }[] = [
    { label: "TikTok", value: "9:16", icon: "📱" },
    { label: "YouTube", value: "16:9", icon: "🖥️" },
    { label: "Instagram", value: "1:1", icon: "⬛" },
    { label: "Portrait", value: "4:5", icon: "🖼️" },
];

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];

interface ToolbarProps {
    isPlaying: boolean;
    onPlayPause: () => void;
    onRestart: () => void;
    onUpload: (files: FileList) => void;
    onTrim: () => void;
    onExport: () => void;
    onGenerateCaptions: () => void;
    aspectRatio: AspectRatioPreset;
    onAspectRatioChange: (ar: AspectRatioPreset) => void;
    speed: number;
    onSpeedChange: (speed: number) => void;
    isExporting: boolean;
    exportProgress: number;
    isGeneratingCaptions: boolean;
    hasClips: boolean;
}

export function Toolbar({
    isPlaying, onPlayPause, onRestart, onUpload, onTrim, onExport,
    onGenerateCaptions, aspectRatio, onAspectRatioChange, speed,
    onSpeedChange, isExporting, exportProgress, isGeneratingCaptions, hasClips,
}: ToolbarProps) {
    const [showAspectMenu, setShowAspectMenu] = useState(false);
    const [showSpeedMenu, setShowSpeedMenu] = useState(false);

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.length) onUpload(e.target.files);
    };

    return (
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-card">
            {/* Upload */}
            <label className="btn-secondary cursor-pointer text-xs gap-1.5 px-3 py-2">
                <Upload className="w-3.5 h-3.5" />
                Upload
                <input
                    type="file"
                    accept="video/*"
                    multiple
                    className="hidden"
                    onChange={handleFileInput}
                />
            </label>

            <div className="w-px h-6 bg-border mx-1" />

            {/* Playback */}
            <button
                onClick={onRestart}
                className="p-2 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                title="Restart"
                disabled={!hasClips}
            >
                <SkipBack className="w-4 h-4" />
            </button>
            <button
                onClick={onPlayPause}
                disabled={!hasClips}
                className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200",
                    hasClips
                        ? "bg-primary text-white shadow-lg shadow-primary/30 hover:scale-110"
                        : "bg-secondary text-muted-foreground cursor-not-allowed"
                )}
            >
                {isPlaying ? (
                    <Pause className="w-4 h-4" />
                ) : (
                    <Play className="w-4 h-4 ml-0.5" />
                )}
            </button>

            <div className="w-px h-6 bg-border mx-1" />

            {/* Trim */}
            <button
                onClick={onTrim}
                disabled={!hasClips}
                className="btn-secondary text-xs gap-1.5 px-3 py-2 disabled:opacity-40"
                title="Trim selected clip"
            >
                <Scissors className="w-3.5 h-3.5" />
                Trim
            </button>

            {/* Speed */}
            <div className="relative">
                <button
                    onClick={() => setShowSpeedMenu((p) => !p)}
                    disabled={!hasClips}
                    className="btn-secondary text-xs gap-1.5 px-3 py-2 disabled:opacity-40"
                >
                    <Zap className="w-3.5 h-3.5" />
                    {speed}x
                </button>
                {showSpeedMenu && (
                    <div className="absolute top-full mt-1 left-0 z-50 glass-card p-1.5 min-w-[80px]">
                        {SPEEDS.map((s) => (
                            <button
                                key={s}
                                onClick={() => { onSpeedChange(s); setShowSpeedMenu(false); }}
                                className={cn(
                                    "w-full text-left px-3 py-1.5 text-xs rounded-lg hover:bg-primary/20 transition-colors",
                                    speed === s && "bg-primary/20 text-primary font-semibold"
                                )}
                            >
                                {s}x
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Aspect Ratio */}
            <div className="relative">
                <button
                    onClick={() => setShowAspectMenu((p) => !p)}
                    className="btn-secondary text-xs gap-1.5 px-3 py-2"
                >
                    <Ratio className="w-3.5 h-3.5" />
                    {aspectRatio}
                </button>
                {showAspectMenu && (
                    <div className="absolute top-full mt-1 left-0 z-50 glass-card p-1.5 min-w-[140px]">
                        {ASPECT_RATIOS.map((ar) => (
                            <button
                                key={ar.value}
                                onClick={() => { onAspectRatioChange(ar.value); setShowAspectMenu(false); }}
                                className={cn(
                                    "w-full flex items-center gap-2 px-3 py-1.5 text-xs rounded-lg hover:bg-primary/20 transition-colors",
                                    aspectRatio === ar.value && "bg-primary/20 text-primary font-semibold"
                                )}
                            >
                                <span>{ar.icon}</span>
                                <span>{ar.label}</span>
                                <span className="ml-auto text-muted-foreground">{ar.value}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="w-px h-6 bg-border mx-1" />

            {/* AI Captions */}
            <button
                onClick={onGenerateCaptions}
                disabled={!hasClips || isGeneratingCaptions}
                className="btn-secondary text-xs gap-1.5 px-3 py-2 disabled:opacity-40"
            >
                <Wand2 className={cn("w-3.5 h-3.5", isGeneratingCaptions && "animate-spin")} />
                {isGeneratingCaptions ? "Generating..." : "AI Captions"}
            </button>

            {/* Export — pushed right */}
            <div className="ml-auto flex items-center gap-2">
                {isExporting && (
                    <div className="flex items-center gap-2">
                        <div className="h-1.5 w-24 bg-secondary rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-primary to-neon-pink rounded-full transition-all duration-300"
                                style={{ width: `${exportProgress}%` }}
                            />
                        </div>
                        <span className="text-xs font-mono text-muted-foreground">
                            {exportProgress}%
                        </span>
                    </div>
                )}
                <button
                    onClick={onExport}
                    disabled={!hasClips || isExporting}
                    className="btn-primary text-xs gap-1.5 px-4 py-2 disabled:opacity-40"
                >
                    <Download className="w-3.5 h-3.5" />
                    {isExporting ? "Exporting..." : "Export"}
                </button>
            </div>
        </div>
    );
}
