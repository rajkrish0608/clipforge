import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/referral — get current user's referral code + stats
export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { id: (session.user as any).id },
        select: {
            referralCode: true,
            referrals: {
                select: { id: true, name: true, email: true, plan: true, createdAt: true },
            },
        },
    });

    const payingReferrals = user?.referrals.filter((r) => r.plan !== "FREE") ?? [];

    return NextResponse.json({
        referralCode: user?.referralCode,
        referralUrl: `${process.env.NEXTAUTH_URL}/signup?ref=${user?.referralCode}`,
        totalReferrals: user?.referrals.length ?? 0,
        payingReferrals: payingReferrals.length,
        bonusMonthsEarned: payingReferrals.length,
    });
}

// POST /api/referral/apply — apply a referral code at signup
export async function POST(req: Request) {
    const { referralCode, userId } = await req.json();

    if (!referralCode || !userId) {
        return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const referrer = await prisma.user.findUnique({
        where: { referralCode },
    });

    if (!referrer) {
        return NextResponse.json({ error: "Invalid referral code" }, { status: 404 });
    }

    await prisma.user.update({
        where: { id: userId },
        data: { referredById: referrer.id },
    });

    return NextResponse.json({ success: true, referrerId: referrer.id });
}
