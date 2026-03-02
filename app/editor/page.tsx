"use client";

import { useState, useRef, useCallback, useId } from "react";
import { useSession } from "next-auth/react";
import { Timeline } from "@/components/editor/Timeline";
import { VideoPreview, type VideoPreviewHandle } from "@/components/editor/VideoPreview";
import { Toolbar } from "@/components/editor/Toolbar";
import { CaptionEditor } from "@/components/editor/CaptionEditor";
import type { Clip, Caption, EditorState, AspectRatioPreset, CaptionStyle } from "@/types/editor";
import { addWatermark, trimVideo, changeSpeed } from "@/lib/ffmpeg";

function generateId() {
    return Math.random().toString(36).slice(2, 10);
}

async function getVideoMeta(file: File): Promise<{ duration: number; thumbnailUrl: string }> {
    return new Promise((resolve) => {
        const video = document.createElement("video");
        video.preload = "metadata";
        video.src = URL.createObjectURL(file);
        video.onloadedmetadata = () => {
            // Grab thumbnail
            video.currentTime = 1;
        };
        video.onseeked = () => {
            const canvas = document.createElement("canvas");
            canvas.width = 160;
            canvas.height = 90;
            canvas.getContext("2d")?.drawImage(video, 0, 0, 160, 90);
            resolve({ duration: video.duration, thumbnailUrl: canvas.toDataURL("image/jpeg", 0.6) });
        };
    });
}

export default function EditorPage() {
    const { data: session } = useSession();
    const previewRef = useRef<VideoPreviewHandle>(null);

    const [state, setState] = useState<EditorState>({
        clips: [],
        captions: [],
        currentTime: 0,
        duration: 0,
        isPlaying: false,
        aspectRatio: "9:16",
        captionStyle: "tiktok-bold",
        selectedClipId: null,
        speed: 1,
    });

    const [isExporting, setIsExporting] = useState(false);
    const [exportProgress, setExportProgress] = useState(0);
    const [isGeneratingCaptions, setIsGeneratingCaptions] = useState(false);
    const [activePanel, setActivePanel] = useState<"captions" | "properties">("captions");

    // Compute total duration from clips
    const totalDuration = state.clips.reduce((acc, c) => acc + c.duration, 0);

    const handleUpload = useCallback(async (files: FileList) => {
        const newClips: Clip[] = [];
        let offset = state.clips.reduce((a, c) => a + c.duration, 0);

        for (const file of Array.from(files)) {
            const { duration, thumbnailUrl } = await getVideoMeta(file);
            const clip: Clip = {
                id: generateId(),
                name: file.name.replace(/\.[^.]+$/, ""),
                file,
                objectUrl: URL.createObjectURL(file),
                duration,
                startTime: offset,
                trimStart: 0,
                trimEnd: duration,
                speed: 1,
                thumbnailUrl,
            };
            newClips.push(clip);
            offset += duration;
        }

        setState((prev) => ({
            ...prev,
            clips: [...prev.clips, ...newClips],
            duration: offset,
        }));
    }, [state.clips]);

    const handleClipMove = useCallback((fromIndex: number, toIndex: number) => {
        setState((prev) => {
            const clips = [...prev.clips];
            const [moved] = clips.splice(fromIndex, 1);
            clips.splice(toIndex, 0, moved);

            // Recompute startTimes
            let offset = 0;
            const recomputed = clips.map((c) => {
                const updated = { ...c, startTime: offset };
                offset += c.duration;
                return updated;
            });

            return { ...prev, clips: recomputed };
        });
    }, []);

    const handleTrim = useCallback(() => {
        const selected = state.clips.find((c) => c.id === state.selectedClipId);
        if (!selected) return;
        // Default: trim 1s from each end if clip is long enough
        const newDuration = Math.max(selected.duration - 2, 1);
        setState((prev) => {
            const clips = prev.clips.map((c) =>
                c.id === selected.id ? { ...c, duration: newDuration, trimStart: 1 } : c
            );
            let offset = 0;
            const recomputed = clips.map((c) => {
                const updated = { ...c, startTime: offset };
                offset += c.duration;
                return updated;
            });
            return { ...prev, clips: recomputed, duration: offset };
        });
    }, [state]);

    const handleExport = useCallback(async () => {
        if (!state.clips.length) return;
        setIsExporting(true);
        setExportProgress(0);

        try {
            const plan = (session?.user as any)?.plan ?? "FREE";
            const needsWatermark = plan === "FREE";
            const firstClip = state.clips[0];

            let outputBlob: Blob;
            if (state.speed !== 1) {
                outputBlob = await changeSpeed(firstClip.file, state.speed, setExportProgress);
            } else {
                outputBlob = firstClip.file;
            }

            if (needsWatermark) {
                const tempFile = new File([outputBlob], "temp.mp4", { type: "video/mp4" });
                outputBlob = await addWatermark(tempFile, "ClipForge Free — clipforge.app", setExportProgress);
            }

            // Trigger download
            const url = URL.createObjectURL(outputBlob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `clipforge-export-${Date.now()}.mp4`;
            a.click();
            URL.revokeObjectURL(url);
            setExportProgress(100);
        } catch (err) {
            console.error("Export failed:", err);
        } finally {
            setTimeout(() => {
                setIsExporting(false);
                setExportProgress(0);
            }, 2000);
        }
    }, [state, session]);

    const handleGenerateCaptions = useCallback(async () => {
        if (!state.clips.length) return;
        setIsGeneratingCaptions(true);
        try {
            const firstClip = state.clips[0];
            const formData = new FormData();
            formData.append("file", firstClip.file);
            const res = await fetch("/api/captions", { method: "POST", body: formData });
            const data = await res.json();
            if (data.captions) {
                setState((prev) => ({ ...prev, captions: data.captions }));
            }
        } catch (err) {
            console.error("Caption generation failed:", err);
        } finally {
            setIsGeneratingCaptions(false);
        }
    }, [state.clips]);

    return (
        <div className="flex flex-col h-screen bg-background overflow-hidden">
            {/* Toolbar */}
            <Toolbar
                isPlaying={state.isPlaying}
                onPlayPause={() => setState((p) => ({ ...p, isPlaying: !p.isPlaying }))}
                onRestart={() => {
                    setState((p) => ({ ...p, currentTime: 0, isPlaying: false }));
                    previewRef.current?.seekTo(0);
                    previewRef.current?.pause();
                }}
                onUpload={handleUpload}
                onTrim={handleTrim}
                onExport={handleExport}
                onGenerateCaptions={handleGenerateCaptions}
                aspectRatio={state.aspectRatio}
                onAspectRatioChange={(ar) => setState((p) => ({ ...p, aspectRatio: ar }))}
                speed={state.speed}
                onSpeedChange={(s) => setState((p) => ({ ...p, speed: s }))}
                isExporting={isExporting}
                exportProgress={exportProgress}
                isGeneratingCaptions={isGeneratingCaptions}
                hasClips={state.clips.length > 0}
            />

            {/* Main area: Preview + Side Panel */}
            <div className="flex flex-1 min-h-0">
                {/* Video Preview */}
                <div className="flex-1 flex flex-col min-w-0">
                    <VideoPreview
                        ref={previewRef}
                        clips={state.clips}
                        currentTime={state.currentTime}
                        aspectRatio={state.aspectRatio as AspectRatioPreset}
                        captions={state.captions}
                        isPlaying={state.isPlaying}
                        onTimeUpdate={(t) => setState((p) => ({ ...p, currentTime: t }))}
                    />
                </div>

                {/* Side Panel */}
                <aside className="w-72 border-l border-border editor-panel shrink-0">
                    {/* Panel Tabs */}
                    <div className="flex border-b border-border">
                        {(["captions", "properties"] as const).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActivePanel(tab)}
                                className={`flex-1 py-2.5 text-xs font-medium capitalize transition-colors ${activePanel === tab
                                        ? "text-primary border-b-2 border-primary bg-primary/5"
                                        : "text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {activePanel === "captions" ? (
                        <CaptionEditor
                            captions={state.captions}
                            onCaptionsChange={(captions) => setState((p) => ({ ...p, captions }))}
                            captionStyle={state.captionStyle}
                            onStyleChange={(s) => setState((p) => ({ ...p, captionStyle: s }))}
                            isGenerating={isGeneratingCaptions}
                        />
                    ) : (
                        <div className="p-4 space-y-4">
                            <div>
                                <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">
                                    Project
                                </p>
                                <p className="text-sm text-foreground">
                                    {state.clips.length} clip{state.clips.length !== 1 ? "s" : ""}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Duration: {Math.round(totalDuration)}s
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">
                                    Plan
                                </p>
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/20 text-primary">
                                    {(session?.user as any)?.plan ?? "FREE"}
                                </span>
                                {(session?.user as any)?.plan === "FREE" && (
                                    <p className="text-xs text-muted-foreground mt-2">
                                        Upgrade to Creator for 1080p exports without watermark.
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                </aside>
            </div>

            {/* Timeline */}
            <div className="h-44 shrink-0 border-t border-border">
                <Timeline
                    clips={state.clips}
                    currentTime={state.currentTime}
                    duration={Math.max(totalDuration, 10)}
                    onClipMove={handleClipMove}
                    onClipTrim={(id, start, end) => { }}
                    onTimeChange={(t) => setState((p) => ({ ...p, currentTime: t }))}
                    onClipSelect={(id) => setState((p) => ({ ...p, selectedClipId: id }))}
                    selectedClipId={state.selectedClipId}
                />
            </div>
        </div>
    );
}
