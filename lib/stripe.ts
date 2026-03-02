import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2023-10-16",
    typescript: true,
});

export const PLANS = {
    FREE: {
        name: "Free",
        description: "Get started with basic editing",
        price: 0,
        priceId: null,
        features: [
            "720p exports",
            "Watermark on exports",
            "5 projects",
            "Basic trim & cut",
            "Standard aspect ratios",
        ],
        limits: { projects: 5, resolution: "720p", watermark: true },
    },
    CREATOR: {
        name: "Creator",
        description: "Professional tools for content creators",
        price: 12,
        priceId: process.env.STRIPE_CREATOR_PRICE_ID,
        features: [
            "1080p exports",
            "No watermark",
            "Unlimited projects",
            "AI captions",
            "All aspect ratios",
            "Speed controls",
        ],
        limits: { projects: -1, resolution: "1080p", watermark: false },
    },
    PRO: {
        name: "Pro",
        description: "Maximum quality for professionals",
        price: 29,
        priceId: process.env.STRIPE_PRO_PRICE_ID,
        features: [
            "4K exports",
            "No watermark",
            "Unlimited projects",
            "Priority AI processing",
            "Cloudflare R2 storage",
            "BullMQ export queue",
            "Referral bonuses",
        ],
        limits: { projects: -1, resolution: "4K", watermark: false },
    },
} as const;
