import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireCoachOrAdmin } from '@/lib/middleware';
import { findPromoCode, normalizePromoCode, promoIdsInSales, setPromoWorksInSales } from '@/lib/promo';

export const dynamic = 'force-dynamic';

// GET - List all promo codes
async function getHandler(request: NextRequest, context: any) {
  try {
    const promoCodes = await prisma.promoCode.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        targetUser: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    const inSales = await promoIdsInSales();
    return NextResponse.json(
      { promoCodes: promoCodes.map((p) => ({ ...p, worksInSales: inSales.has(p.id) })) },
      { status: 200 }
    );
  } catch (error) {
    console.error('List promo codes error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create a new promo code
async function postHandler(request: NextRequest, context: any) {
  try {
    const body = await request.json();
    const {
      code,
      discountType,
      discountValue,
      maxUses,
      expiryDate,
      description,
      applicablePlans,
      targetUserId,
      broadcast,
      worksInSales,
    } = body;

    const cleanCode = code ? normalizePromoCode(code) : '';
    if (!cleanCode || !discountType || discountValue === undefined) {
      return NextResponse.json(
        { error: 'Code, discount type, and discount value are required' },
        { status: 400 }
      );
    }

    const value = Number(discountValue);
    if (!['percentage', 'fixed'].includes(discountType) || !(value > 0) || (discountType === 'percentage' && value >= 100)) {
      return NextResponse.json(
        { error: 'Enter a percentage from 1 to 99, or a fixed amount above ₹0' },
        { status: 400 }
      );
    }

    // Check if promo code already exists
    // Look-alike aware, so "PROMO10" and "PR0MO10" can't both exist and confuse customers.
    const existingCode = await findPromoCode(cleanCode);

    if (existingCode) {
      return NextResponse.json(
        { error: 'A promo code with this code already exists' },
        { status: 409 }
      );
    }

    const promoCode = await prisma.promoCode.create({
      data: {
        code: cleanCode,
        discountType,
        discountValue: value,
        maxUses: maxUses ? parseInt(maxUses) : null,
        // A plain date means the code works until the end of that day in India.
        expiryDate: expiryDate
          ? new Date(/^\d{4}-\d{2}-\d{2}$/.test(expiryDate) ? `${expiryDate}T23:59:59+05:30` : expiryDate)
          : null,
        description: description || null,
        applicablePlans: Array.isArray(applicablePlans)
          ? JSON.stringify(applicablePlans)
          : applicablePlans || null,
        targetUserId: targetUserId ? parseInt(targetUserId) : null,
        // Only advertise on the announcement bar when explicitly requested.
        // Defaults to true when the client doesn't send the flag (back-compat).
        broadcast: broadcast === undefined ? true : Boolean(broadcast),
      },
    });
    if (worksInSales === true) await setPromoWorksInSales(promoCode.id, true);

    return NextResponse.json({ promoCode }, { status: 201 });
  } catch (error) {
    console.error('Create promo code error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PATCH - Turn "Works during sales" on or off for an existing code
async function patchHandler(request: NextRequest) {
  try {
    const { id, worksInSales } = await request.json();
    if (!Number.isInteger(id) || typeof worksInSales !== 'boolean') {
      return NextResponse.json({ error: 'Promo code ID and worksInSales are required' }, { status: 400 });
    }
    const exists = await prisma.promoCode.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return NextResponse.json({ error: 'This promo code no longer exists' }, { status: 404 });
    await setPromoWorksInSales(id, worksInSales);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Update promo code error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE - Delete a promo code
async function deleteHandler(request: NextRequest, context: any) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Promo code ID is required' },
        { status: 400 }
      );
    }

    await prisma.promoCode.delete({
      where: { id: parseInt(id) },
    });
    await setPromoWorksInSales(parseInt(id), false);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Delete promo code error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export const GET = requireCoachOrAdmin(getHandler);
export const POST = requireCoachOrAdmin(postHandler);
export const PATCH = requireCoachOrAdmin(patchHandler);
export const DELETE = requireCoachOrAdmin(deleteHandler);
