"use client";

import { useRef, useEffect, useState, useCallback, forwardRef, useImperativeHandle } from "react";
import type { Clip, AspectRatioPreset } from "@/types/editor";

const ASPECT_RATIOS: Record<AspectRatioPreset, { w: number; h: number }> = {
    "9:16": { w: 9, h: 16 },
    "16:9": { w: 16, h: 9 },
    "1:1": { w: 1, h: 1 },
    "4:5": { w: 4, h: 5 },
};

interface VideoPreviewProps {
    clips: Clip[];
    currentTime: number;
    aspectRatio: AspectRatioPreset;
    captions?: Array<{ text: string; start: number; end: number; style?: string }>;
    isPlaying: boolean;
    onTimeUpdate: (time: number) => void;
}

export interface VideoPreviewHandle {
    play: () => void;
    pause: () => void;
    seekTo: (time: number) => void;
}

export const VideoPreview = forwardRef<VideoPreviewHandle, VideoPreviewProps>(
    ({ clips, currentTime, aspectRatio, captions = [], isPlaying, onTimeUpdate }, ref) => {
        const videoRef = useRef<HTMLVideoElement>(null);
        const canvasRef = useRef<HTMLCanvasElement>(null);
        const animRef = useRef<number>(0);
        const [activeCaption, setActiveCaption] = useState<string>("");
        const { w, h } = ASPECT_RATIOS[aspectRatio];

        useImperativeHandle(ref, () => ({
            play: () => videoRef.current?.play(),
            pause: () => videoRef.current?.pause(),
            seekTo: (time) => {
                if (videoRef.current) videoRef.current.currentTime = time;
            },
        }));

        // Find current clip based on accumulated time
        const currentClip = clips.reduce<{ clip: Clip | null; offset: number }>(
            (acc, clip) => {
                if (acc.clip) return acc;
                if (currentTime >= acc.offset && currentTime < acc.offset + clip.duration) {
                    return { clip, offset: acc.offset };
                }
                return { clip: null, offset: acc.offset + clip.duration };
            },
            { clip: null, offset: 0 }
        );

        useEffect(() => {
            if (!videoRef.current || !currentClip.clip) return;
            const vid = videoRef.current;
            if (vid.src !== currentClip.clip.objectUrl) {
                vid.src = currentClip.clip.objectUrl ?? "";
                vid.load();
            }
        }, [currentClip.clip]);

        useEffect(() => {
            if (!videoRef.current) return;
            const vid = videoRef.current;
            if (isPlaying) {
                vid.play().catch(() => { });
            } else {
                vid.pause();
            }
        }, [isPlaying]);

        useEffect(() => {
            const vid = videoRef.current;
            if (!vid) return;

            const handleTimeUpdate = () => {
                const clipOffset = currentClip.offset;
                onTimeUpdate(clipOffset + vid.currentTime);

                // Update captions
                const t = clipOffset + vid.currentTime;
                const cap = captions.find((c) => t >= c.start && t <= c.end);
                setActiveCaption(cap?.text ?? "");
            };

            vid.addEventListener("timeupdate", handleTimeUpdate);
            return () => vid.removeEventListener("timeupdate", handleTimeUpdate);
        }, [captions, currentClip.offset, onTimeUpdate]);

        const containerStyle = {
            aspectRatio: `${w} / ${h}`,
            maxHeight: "100%",
            maxWidth: "100%",
        };

        return (
            <div className="flex-1 flex items-center justify-center bg-black/80 p-4 relative">
                <div
                    className="relative rounded-xl overflow-hidden shadow-2xl shadow-black/60"
                    style={containerStyle}
                >
                    {clips.length === 0 ? (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-forge-900/60 to-background gap-4">
                            <div className="w-20 h-20 rounded-full border-2 border-dashed border-forge-500/50 flex items-center justify-center">
                                <svg className="w-8 h-8 text-forge-400/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.277A1 1 0 0121 8.68v6.64a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                                </svg>
                            </div>
                            <p className="text-sm text-muted-foreground">Upload a video to preview</p>
                        </div>
                    ) : (
                        <>
                            <video
                                ref={videoRef}
                                className="w-full h-full object-contain"
                                playsInline
                                preload="metadata"
                            />
                            <canvas ref={canvasRef} className="hidden" />
                            {/* Caption overlay */}
                            {activeCaption && (
                                <div className="absolute bottom-6 left-4 right-4 flex justify-center">
                                    <span className="bg-black/70 text-white text-base font-bold px-4 py-2 rounded-lg text-center leading-snug backdrop-blur-sm max-w-xs">
                                        {activeCaption}
                                    </span>
                                </div>
                            )}
                            {/* Aspect ratio badge */}
                            <div className="absolute top-3 right-3 bg-black/50 rounded-lg px-2 py-1 backdrop-blur-sm">
                                <span className="text-[10px] font-mono text-white/70">{aspectRatio}</span>
                            </div>
                        </>
                    )}
                </div>
            </div>
        );
    }
);

VideoPreview.displayName = "VideoPreview";
