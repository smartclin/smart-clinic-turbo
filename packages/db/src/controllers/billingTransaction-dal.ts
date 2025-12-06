import type {
  BillingFilter,
  BillingStatus,
  BillingTransactionCreateInput,
  BillingTransactionUpdateInput,
} from '@smart-clinic/shared';
import { and, count, desc, eq, inArray, sql } from 'drizzle-orm';

import { billingTransaction } from '../schema';
import { BaseDAL } from './base-dal';

const RGX = /^INV-(\d{4})-(\d{2})-(\d+)$/;
export class BillingTransactionDAL extends BaseDAL {
  async create(data: BillingTransactionCreateInput) {
    // safe numeric coalescing
    const amountCents = data.amountCents ?? 0;
    const taxCents = data.taxCents ?? 0;
    const discountCents = data.discountCents ?? 0;
    const paidCents = data.paidCents ?? 0;

    const totalCents = amountCents + taxCents - discountCents;
    const balanceCents = totalCents - paidCents;

    const [newTransaction] = await this.database
      .insert(billingTransaction)
      .values({
        ...data,
        totalCents,
        balanceCents,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();

    return newTransaction ?? null;
  }

  async findById(id: string, clinicId?: string) {
    const whereClause = clinicId
      ? and(eq(billingTransaction.id, id), eq(billingTransaction.clinicId, clinicId))
      : eq(billingTransaction.id, id);

    const [foundTransaction] = await this.database
      .select()
      .from(billingTransaction)
      .where(whereClause)
      .limit(1);

    return foundTransaction ?? null;
  }

  async findByInvoiceNumber(clinicId: string, invoiceNumber: string) {
    const [foundTransaction] = await this.database
      .select()
      .from(billingTransaction)
      .where(
        and(
          eq(billingTransaction.clinicId, clinicId),
          eq(billingTransaction.invoiceNumber, invoiceNumber),
        ),
      )
      .limit(1);

    return foundTransaction ?? null;
  }

  async findByClinic(clinicId: string, filter: BillingFilter = {}) {
    const { page = 1, limit = 20, patientId, status, from, to } = filter;

    // Build condition list safely (never pass undefined into `and`)
    const conditions: (ReturnType<typeof sql> | undefined)[] = [
      eq(billingTransaction.clinicId, clinicId),
      patientId ? eq(billingTransaction.patientId, patientId) : undefined,
      status?.length ? inArray(billingTransaction.status, status) : undefined,
      from ? sql`${billingTransaction.date} >= ${from}` : undefined,
      to ? sql`${billingTransaction.date} <= ${to}` : undefined,
    ];

    const filtered = conditions.filter(
      (c): c is ReturnType<typeof sql> => c !== undefined,
    );

    // If no conditions (shouldn't happen because clinicId exists) fall back to a true condition
    const whereClause =
      filtered.length > 0 ? and(...filtered) : eq(billingTransaction.clinicId, clinicId);

    const query = this.database
      .select()
      .from(billingTransaction)
      .where(whereClause)
      .orderBy(desc(billingTransaction.date))
      .$dynamic();

    const transactions = await this.withPagination(query, page, limit);
    const total = await this.database
      .select({ count: count() })
      .from(billingTransaction)
      .where(whereClause);

    const totalCount = total[0]?.count ?? 0;

    return {
      data: transactions,
      meta: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
      },
    };
  }

  async update(id: string, clinicId: string, data: BillingTransactionUpdateInput) {
    // Build a DB-safe update object. Use Record<string, unknown> to avoid strict Partial<T> mismatch
    const updateData: Record<string, unknown> = {};

    // copy straightforward properties from incoming data
    const fieldsToCopy = [
      'date',
      'notes',
      'description',
      'appointmentId',
      'invoiceNumber',
      'amountCents',
      'taxCents',
      'discountCents',
      'paidCents',
      'paymentMethod',
      'paymentReference',
      'paidAt',
      'dueDate',
      'insuranceClaimId',
      'status',
    ] as const;

    for (const key of fieldsToCopy) {
      if (data[key] !== undefined) {
        updateData[key] = data[key];
      }
    }

    // recalculate totals if any relevant field changed
    const wantsRecalc =
      data.amountCents !== undefined ||
      data.taxCents !== undefined ||
      data.discountCents !== undefined ||
      data.paidCents !== undefined;

    if (wantsRecalc) {
      const existing = await this.findById(id, clinicId);
      if (existing) {
        const amountCents = data.amountCents ?? existing.amountCents ?? 0;
        const taxCents = data.taxCents ?? existing.taxCents ?? 0;
        const discountCents = data.discountCents ?? existing.discountCents ?? 0;
        const paidCents = data.paidCents ?? existing.paidCents ?? 0;

        const totalCents = amountCents + taxCents - discountCents;
        const balanceCents = totalCents - paidCents;

        updateData.totalCents = totalCents;
        updateData.balanceCents = balanceCents;
      }
    }

    updateData.updatedAt = new Date();

    const [updatedTransaction] = await this.database
      .update(billingTransaction)
      .set(updateData)
      .where(
        and(eq(billingTransaction.id, id), eq(billingTransaction.clinicId, clinicId)),
      )
      .returning();

    return updatedTransaction ?? null;
  }

  async updatePayment(
    id: string,
    clinicId: string,
    paymentCents: number,
    paymentMethod?: string,
  ) {
    const existing = await this.findById(id, clinicId);
    if (!existing) {
      return null;
    }

    const paidCents = (existing.paidCents ?? 0) + paymentCents;
    const totalCents = existing.totalCents ?? 0;
    const balanceCents = totalCents - paidCents;

    let status: BillingStatus;

    if (balanceCents <= 0) {
      status = 'paid';
    } else if (balanceCents < totalCents) {
      status = 'partially_paid';
    } else {
      status = existing.status ?? 'pending';
    }
    const [updatedTransaction] = await this.database
      .update(billingTransaction)
      .set({
        paidCents,
        balanceCents,
        status,
        paymentMethod: paymentMethod ?? existing.paymentMethod,
        paidAt: new Date(),
        updatedAt: new Date(),
      })
      .where(
        and(eq(billingTransaction.id, id), eq(billingTransaction.clinicId, clinicId)),
      )
      .returning();

    return updatedTransaction ?? null;
  }

  async updateStatus(
    id: string,
    clinicId: string,
    status: BillingTransactionUpdateInput['status'],
  ) {
    const [updatedTransaction] = await this.database
      .update(billingTransaction)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(
        and(eq(billingTransaction.id, id), eq(billingTransaction.clinicId, clinicId)),
      )
      .returning();

    return updatedTransaction ?? null;
  }

  async getFinancialSummary(clinicId: string, fromDate?: Date, toDate?: Date) {
    const conditions: (ReturnType<typeof sql> | undefined)[] = [
      eq(billingTransaction.clinicId, clinicId),
      fromDate ? sql`${billingTransaction.date} >= ${fromDate}` : undefined,
      toDate ? sql`${billingTransaction.date} <= ${toDate}` : undefined,
    ];

    const filtered = conditions.filter(
      (c): c is ReturnType<typeof sql> => c !== undefined,
    );

    const whereClause =
      filtered.length > 0 ? and(...filtered) : eq(billingTransaction.clinicId, clinicId);

    const [summary] = await this.database
      .select({
        totalAmount: sql<number>`SUM(${billingTransaction.amountCents})`,
        totalPaid: sql<number>`SUM(${billingTransaction.paidCents})`,
        totalBalance: sql<number>`SUM(${billingTransaction.balanceCents})`,
        pendingCount: sql<number>`SUM(CASE WHEN ${billingTransaction.status} = 'pending' THEN 1 ELSE 0 END)`,
        paidCount: sql<number>`SUM(CASE WHEN ${billingTransaction.status} = 'paid' THEN 1 ELSE 0 END)`,
        totalCount: sql<number>`COUNT(*)`,
      })
      .from(billingTransaction)
      .where(whereClause);

    return {
      totalAmount: Number(summary?.totalAmount ?? 0),
      totalPaid: Number(summary?.totalPaid ?? 0),
      totalBalance: Number(summary?.totalBalance ?? 0),
      pendingCount: Number(summary?.pendingCount ?? 0),
      paidCount: Number(summary?.paidCount ?? 0),
      totalCount: Number(summary?.totalCount ?? 0),
    };
  }

  async getOutstandingInvoices(clinicId: string) {
    return await this.database
      .select()
      .from(billingTransaction)
      .where(
        and(
          eq(billingTransaction.clinicId, clinicId),
          // show non-zero balance (outstanding)
          sql`${billingTransaction.balanceCents} > 0`,
          inArray(billingTransaction.status, ['pending', 'partially_paid']),
        ),
      )
      .orderBy(billingTransaction.dueDate);
  }

  async generateInvoiceNumber(clinicId: string) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');

    const [latest] = await this.database
      .select({ invoiceNumber: billingTransaction.invoiceNumber })
      .from(billingTransaction)
      .where(eq(billingTransaction.clinicId, clinicId))
      .orderBy(desc(billingTransaction.createdAt))
      .limit(1);

    const sequence = 1;
    if (latest?.invoiceNumber) {
      const match = latest.invoiceNumber.match(RGX);
      if (match && match[1] === String(year) && match[2] === month) {
      }
    }

    return `INV-${year}-${month}-${String(sequence).padStart(4, '0')}`;
  }
}
