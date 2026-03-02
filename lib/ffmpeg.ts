"use client";

import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

let ffmpegInstance: FFmpeg | null = null;
let loadPromise: Promise<FFmpeg> | null = null;

export async function getFFmpeg(): Promise<FFmpeg> {
    if (ffmpegInstance) return ffmpegInstance;
    if (loadPromise) return loadPromise;

    loadPromise = (async () => {
        const ffmpeg = new FFmpeg();

        ffmpeg.on("log", ({ message }) => {
            if (process.env.NODE_ENV === "development") {
                console.log("[FFmpeg]", message);
            }
        });

        const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
        await ffmpeg.load({
            coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
            wasmURL: await toBlobURL(
                `${baseURL}/ffmpeg-core.wasm`,
                "application/wasm"
            ),
        });

        ffmpegInstance = ffmpeg;
        return ffmpeg;
    })();

    return loadPromise;
}

export async function trimVideo(
    inputFile: File,
    startTime: number,
    endTime: number,
    onProgress?: (progress: number) => void
): Promise<Blob> {
    const ffmpeg = await getFFmpeg();
    const inputName = "input.mp4";
    const outputName = "output.mp4";

    ffmpeg.on("progress", ({ progress }) => {
        onProgress?.(Math.round(progress * 100));
    });

    await ffmpeg.writeFile(inputName, await fetchFile(inputFile));

    await ffmpeg.exec([
        "-i", inputName,
        "-ss", String(startTime),
        "-to", String(endTime),
        "-c", "copy",
        outputName,
    ]);

    const data = await ffmpeg.readFile(outputName);
    await ffmpeg.deleteFile(inputName);
    await ffmpeg.deleteFile(outputName);

    return new Blob([data], { type: "video/mp4" });
}

export async function changeSpeed(
    inputFile: File,
    speed: number,
    onProgress?: (progress: number) => void
): Promise<Blob> {
    const ffmpeg = await getFFmpeg();
    const inputName = "input.mp4";
    const outputName = "output.mp4";

    ffmpeg.on("progress", ({ progress }) => {
        onProgress?.(Math.round(progress * 100));
    });

    await ffmpeg.writeFile(inputName, await fetchFile(inputFile));

    const videoFilter = `setpts=${(1 / speed).toFixed(2)}*PTS`;
    const audioFilter = `atempo=${Math.min(Math.max(speed, 0.5), 2.0).toFixed(2)}`;

    await ffmpeg.exec([
        "-i", inputName,
        "-filter:v", videoFilter,
        "-filter:a", audioFilter,
        "-c:v", "libx264",
        "-preset", "fast",
        outputName,
    ]);

    const data = await ffmpeg.readFile(outputName);
    await ffmpeg.deleteFile(inputName);
    await ffmpeg.deleteFile(outputName);

    return new Blob([data], { type: "video/mp4" });
}

export async function mergeClips(
    clips: File[],
    onProgress?: (progress: number) => void
): Promise<Blob> {
    const ffmpeg = await getFFmpeg();

    ffmpeg.on("progress", ({ progress }) => {
        onProgress?.(Math.round(progress * 100));
    });

    const inputNames: string[] = [];
    const concatList: string[] = [];

    for (let i = 0; i < clips.length; i++) {
        const name = `clip${i}.mp4`;
        inputNames.push(name);
        await ffmpeg.writeFile(name, await fetchFile(clips[i]));
        concatList.push(`file '${name}'`);
    }

    await ffmpeg.writeFile("concat.txt", concatList.join("\n"));

    await ffmpeg.exec([
        "-f", "concat",
        "-safe", "0",
        "-i", "concat.txt",
        "-c", "copy",
        "merged.mp4",
    ]);

    const data = await ffmpeg.readFile("merged.mp4");

    // Cleanup
    for (const name of inputNames) await ffmpeg.deleteFile(name);
    await ffmpeg.deleteFile("concat.txt");
    await ffmpeg.deleteFile("merged.mp4");

    return new Blob([data], { type: "video/mp4" });
}

export async function addWatermark(
    inputFile: File,
    watermarkText: string = "ClipForge Free",
    onProgress?: (progress: number) => void
): Promise<Blob> {
    const ffmpeg = await getFFmpeg();

    ffmpeg.on("progress", ({ progress }) => {
        onProgress?.(Math.round(progress * 100));
    });

    await ffmpeg.writeFile("input.mp4", await fetchFile(inputFile));

    const filter = `drawtext=text='${watermarkText}':fontsize=24:fontcolor=white@0.7:x=w-tw-20:y=h-th-20:shadowcolor=black@0.5:shadowx=2:shadowy=2`;

    await ffmpeg.exec([
        "-i", "input.mp4",
        "-vf", filter,
        "-c:a", "copy",
        "-c:v", "libx264",
        "-preset", "fast",
        "watermarked.mp4",
    ]);

    const data = await ffmpeg.readFile("watermarked.mp4");
    await ffmpeg.deleteFile("input.mp4");
    await ffmpeg.deleteFile("watermarked.mp4");

    return new Blob([data], { type: "video/mp4" });
}
