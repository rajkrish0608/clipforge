"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { cn, formatDuration } from "@/lib/utils";
import type { Clip } from "@/types/editor";

interface TimelineProps {
    clips: Clip[];
    currentTime: number;
    duration: number;
    onClipMove: (fromIndex: number, toIndex: number) => void;
    onClipTrim: (clipId: string, start: number, end: number) => void;
    onTimeChange: (time: number) => void;
    onClipSelect: (clipId: string | null) => void;
    selectedClipId: string | null;
}

const PIXELS_PER_SECOND = 80;
const TRACK_HEIGHT = 72;

export function Timeline({
    clips,
    currentTime,
    duration,
    onClipMove,
    onClipTrim,
    onTimeChange,
    onClipSelect,
    selectedClipId,
}: TimelineProps) {
    const trackRef = useRef<HTMLDivElement>(null);
    const [dragging, setDragging] = useState<{
        clipId: string;
        startX: number;
        originalIndex: number;
    } | null>(null);
    const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

    const totalWidth = Math.max(duration * PIXELS_PER_SECOND, 600);

    // Ruler ticks every 5 seconds
    const ticks = Array.from(
        { length: Math.ceil(duration / 5) + 1 },
        (_, i) => i * 5
    );

    const handleTrackClick = useCallback(
        (e: React.MouseEvent<HTMLDivElement>) => {
            if (!trackRef.current) return;
            const rect = trackRef.current.getBoundingClientRect();
            const x = e.clientX - rect.left + trackRef.current.scrollLeft;
            const time = Math.max(0, Math.min(duration, x / PIXELS_PER_SECOND));
            onTimeChange(time);
        },
        [duration, onTimeChange]
    );

    const handleDragStart = useCallback(
        (e: React.DragEvent, clipId: string, index: number) => {
            setDragging({ clipId, startX: e.clientX, originalIndex: index });
            e.dataTransfer.effectAllowed = "move";
        },
        []
    );

    const handleDragOver = useCallback(
        (e: React.DragEvent, index: number) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
            setDragOverIndex(index);
        },
        []
    );

    const handleDrop = useCallback(
        (e: React.DragEvent, targetIndex: number) => {
            e.preventDefault();
            if (dragging && dragging.originalIndex !== targetIndex) {
                onClipMove(dragging.originalIndex, targetIndex);
            }
            setDragging(null);
            setDragOverIndex(null);
        },
        [dragging, onClipMove]
    );

    return (
        <div className="flex flex-col h-full bg-card border-t border-border">
            {/* Timeline Header */}
            <div className="flex items-center px-4 py-2 border-b border-border bg-secondary/50">
                <span className="text-xs font-medium text-muted-foreground">
                    Timeline
                </span>
                <span className="ml-auto text-xs text-muted-foreground font-mono">
                    {formatDuration(currentTime)} / {formatDuration(duration)}
                </span>
            </div>

            {/* Scrollable Track Area */}
            <div
                ref={trackRef}
                className="flex-1 overflow-x-auto overflow-y-hidden relative select-none cursor-pointer"
                onClick={handleTrackClick}
                style={{ minHeight: TRACK_HEIGHT + 40 }}
            >
                <div style={{ width: totalWidth, position: "relative" }}>
                    {/* Ruler */}
                    <div className="h-8 flex items-end relative border-b border-border bg-background/50">
                        {ticks.map((t) => (
                            <div
                                key={t}
                                className="absolute flex flex-col items-start"
                                style={{ left: t * PIXELS_PER_SECOND }}
                            >
                                <div className="w-px h-3 bg-border" />
                                <span className="text-[10px] text-muted-foreground ml-1 font-mono">
                                    {formatDuration(t)}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Clips Track */}
                    <div
                        className="relative"
                        style={{ height: TRACK_HEIGHT, marginTop: 4 }}
                    >
                        {clips.map((clip, index) => {
                            const left = clip.startTime * PIXELS_PER_SECOND;
                            const width = (clip.duration) * PIXELS_PER_SECOND;
                            const isSelected = clip.id === selectedClipId;
                            const isDragTarget = dragOverIndex === index;

                            return (
                                <div
                                    key={clip.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, clip.id, index)}
                                    onDragOver={(e) => handleDragOver(e, index)}
                                    onDrop={(e) => handleDrop(e, index)}
                                    onDragEnd={() => {
                                        setDragging(null);
                                        setDragOverIndex(null);
                                    }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onClipSelect(isSelected ? null : clip.id);
                                    }}
                                    className={cn(
                                        "timeline-clip absolute top-1",
                                        isDragTarget && "ring-2 ring-primary scale-[1.02]",
                                        isSelected && "ring-2 ring-neon-purple border-neon-purple/70"
                                    )}
                                    style={{
                                        left,
                                        width: Math.max(width, 40),
                                        height: TRACK_HEIGHT - 8,
                                    }}
                                >
                                    {/* Thumbnail strip */}
                                    <div className="w-full h-full rounded-lg overflow-hidden relative">
                                        {clip.thumbnailUrl ? (
                                            <img
                                                src={clip.thumbnailUrl}
                                                alt={clip.name}
                                                className="w-full h-full object-cover opacity-70"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-forge-600/40 to-forge-900/60 flex items-center justify-center">
                                                <div className="w-6 h-6 rounded-full border-2 border-forge-400/60 flex items-center justify-center">
                                                    <div className="w-0 h-0 border-l-[8px] border-l-forge-400/80 border-y-[5px] border-y-transparent ml-0.5" />
                                                </div>
                                            </div>
                                        )}
                                        {/* Clip label */}
                                        <div className="absolute bottom-0 left-0 right-0 px-2 py-1 bg-gradient-to-t from-black/60 to-transparent">
                                            <p className="text-[10px] font-medium text-white/90 truncate">
                                                {clip.name}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {/* Empty state */}
                        {clips.length === 0 && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <p className="text-sm text-muted-foreground">
                                    Drop video clips here to start editing
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Playhead */}
                    <div
                        className="absolute top-0 bottom-0 w-0.5 bg-primary z-10 pointer-events-none"
                        style={{ left: currentTime * PIXELS_PER_SECOND }}
                    >
                        <div className="absolute -top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-primary rounded-full" />
                    </div>
                </div>
            </div>
        </div>
    );
}
