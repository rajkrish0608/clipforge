export type AspectRatioPreset = "9:16" | "16:9" | "1:1" | "4:5";
export type CaptionStyle = "tiktok-bold" | "youtube-clean" | "minimal" | "karaoke";

export interface Clip {
    id: string;
    name: string;
    file: File;
    objectUrl: string;
    duration: number;
    startTime: number; // position on timeline (accumulated)
    trimStart: number; // seconds trimmed from start of raw file
    trimEnd: number;   // seconds trimmed from end of raw file
    speed: number;
    thumbnailUrl?: string;
}

export interface Caption {
    id: string;
    text: string;
    start: number; // absolute timeline seconds
    end: number;
    words?: Array<{ word: string; start: number; end: number }>;
}

export interface EditorState {
    clips: Clip[];
    captions: Caption[];
    currentTime: number;
    duration: number;
    isPlaying: boolean;
    aspectRatio: AspectRatioPreset;
    captionStyle: CaptionStyle;
    selectedClipId: string | null;
    speed: number;
}
