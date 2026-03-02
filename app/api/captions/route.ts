import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!process.env.OPENAI_API_KEY) {
        // Return mock captions for development
        return NextResponse.json({
            captions: [
                { id: "1", text: "Welcome to ClipForge!", start: 0, end: 2 },
                { id: "2", text: "The fastest video editor in your browser.", start: 2.2, end: 5 },
                { id: "3", text: "Export in 4K. Free.", start: 5.3, end: 7.5 },
            ],
        });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
        return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    try {
        const transcription = await openai.audio.transcriptions.create({
            file,
            model: "whisper-1",
            response_format: "verbose_json",
            timestamp_granularities: ["word"],
        });

        // Group words into caption segments (max 5 words or 3 seconds)
        const words = transcription.words ?? [];
        const captions: Array<{ id: string; text: string; start: number; end: number }> = [];

        let chunkWords: typeof words = [];
        let chunkStart = 0;

        for (let i = 0; i < words.length; i++) {
            const word = words[i];
            if (chunkWords.length === 0) chunkStart = word.start;
            chunkWords.push(word);

            const chunkDuration = word.end - chunkStart;
            const isLastWord = i === words.length - 1;

            if (chunkWords.length >= 5 || chunkDuration >= 3 || isLastWord) {
                captions.push({
                    id: String(captions.length + 1),
                    text: chunkWords.map((w) => w.word).join(" ").trim(),
                    start: chunkStart,
                    end: word.end,
                });
                chunkWords = [];
            }
        }

        return NextResponse.json({ captions });
    } catch (err: any) {
        console.error("Whisper error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
