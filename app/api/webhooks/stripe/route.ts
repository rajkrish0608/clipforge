import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import type Stripe from "stripe";

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: Request) {
    const body = await req.text();
    const signature = headers().get("stripe-signature")!;

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
        return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
    }

    const session = event.data.object as Stripe.Checkout.Session;

    switch (event.type) {
        case "checkout.session.completed": {
            const subscription = await stripe.subscriptions.retrieve(
                session.subscription as string
            );
            if (!session?.metadata?.userId) break;

            await prisma.subscription.create({
                data: {
                    userId: session.metadata.userId,
                    stripeSubscriptionId: subscription.id,
                    stripeCustomerId: subscription.customer as string,
                    stripePriceId: subscription.items.data[0].price.id,
                    stripeCurrentPeriodStart: new Date(
                        subscription.current_period_start * 1000
                    ),
                    stripeCurrentPeriodEnd: new Date(
                        subscription.current_period_end * 1000
                    ),
                    status: "ACTIVE",
                },
            });

            // Determine plan from price ID
            const plan = getPlanFromPriceId(subscription.items.data[0].price.id);
            await prisma.user.update({
                where: { id: session.metadata.userId },
                data: {
                    stripeCustomerId: subscription.customer as string,
                    stripePriceId: subscription.items.data[0].price.id,
                    stripeCurrentPeriodEnd: new Date(
                        subscription.current_period_end * 1000
                    ),
                    plan,
                },
            });

            // Handle referral bonus
            if (session.metadata.referredById) {
                const referrer = await prisma.user.findUnique({
                    where: { id: session.metadata.referredById },
                });
                if (referrer?.stripeCurrentPeriodEnd) {
                    const extended = new Date(referrer.stripeCurrentPeriodEnd);
                    extended.setMonth(extended.getMonth() + 1);
                    await prisma.user.update({
                        where: { id: session.metadata.referredById },
                        data: { stripeCurrentPeriodEnd: extended },
                    });
                }
            }
            break;
        }

        case "customer.subscription.updated": {
            const subscription = event.data.object as Stripe.Subscription;
            const plan = getPlanFromPriceId(subscription.items.data[0].price.id);

            await prisma.user.updateMany({
                where: { stripeCustomerId: subscription.customer as string },
                data: {
                    stripePriceId: subscription.items.data[0].price.id,
                    stripeCurrentPeriodEnd: new Date(
                        subscription.current_period_end * 1000
                    ),
                    plan,
                },
            });

            await prisma.subscription.updateMany({
                where: { stripeSubscriptionId: subscription.id },
                data: {
                    stripePriceId: subscription.items.data[0].price.id,
                    stripeCurrentPeriodEnd: new Date(
                        subscription.current_period_end * 1000
                    ),
                    status:
                        subscription.status === "active"
                            ? "ACTIVE"
                            : subscription.status === "canceled"
                                ? "CANCELED"
                                : subscription.status === "past_due"
                                    ? "PAST_DUE"
                                    : "ACTIVE",
                },
            });
            break;
        }

        case "customer.subscription.deleted": {
            const subscription = event.data.object as Stripe.Subscription;
            await prisma.user.updateMany({
                where: { stripeCustomerId: subscription.customer as string },
                data: { plan: "FREE", stripePriceId: null },
            });
            await prisma.subscription.updateMany({
                where: { stripeSubscriptionId: subscription.id },
                data: { status: "CANCELED" },
            });
            break;
        }
    }

    return NextResponse.json({ received: true });
}

function getPlanFromPriceId(priceId: string) {
    if (priceId === process.env.STRIPE_PRO_PRICE_ID) return "PRO" as const;
    if (priceId === process.env.STRIPE_CREATOR_PRICE_ID)
        return "CREATOR" as const;
    return "FREE" as const;
}
