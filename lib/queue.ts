import { Queue, Worker, type Job } from "bullmq";

const redisConnection = process.env.REDIS_URL
    ? {
        host: new URL(process.env.REDIS_URL).hostname,
        port: parseInt(new URL(process.env.REDIS_URL).port || "6379"),
        password: new URL(process.env.REDIS_URL).password || undefined,
    }
    : { host: "localhost", port: 6379 };

export interface ExportJobData {
    exportId: string;
    projectId: string;
    userId: string;
    resolution: "HD_720" | "FHD_1080" | "UHD_4K";
    watermark: boolean;
}

// Only create queue/worker on server side
export const exportQueue =
    typeof window === "undefined" && process.env.REDIS_URL
        ? new Queue<ExportJobData>("video-export", {
            connection: redisConnection,
            defaultJobOptions: {
                attempts: 3,
                backoff: { type: "exponential", delay: 5000 },
                removeOnComplete: 100,
                removeOnFail: 50,
            },
        })
        : null;

export async function enqueueExport(data: ExportJobData): Promise<string | null> {
    if (!exportQueue) {
        console.warn("BullMQ not configured (no REDIS_URL), skipping queue");
        return null;
    }
    const job = await exportQueue.add("export", data, {
        jobId: data.exportId,
    });
    return job.id ?? null;
}

export async function getExportProgress(jobId: string): Promise<number> {
    if (!exportQueue) return 0;
    const job = await exportQueue.getJob(jobId);
    if (!job) return 0;
    return (job.progress as number) ?? 0;
}
