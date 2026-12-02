import assert from "node:assert/strict";

// Patch the SDK before loading the controller, which constructs its own
// Razorpay client at module import time.
const Razorpay = require("razorpay");
const originalAddResources = Razorpay.prototype.addResources;

Razorpay.prototype.addResources = function () {
    originalAddResources.call(this);
    this.orders = {
        create: async (params: any) => ({
            id: "order_unused",
            amount: params.amount,
            currency: params.currency,
            receipt: params.receipt,
            status: "created"
        }),
        all: async () => ({ items: [] })
    };
};

process.env.RAZORPAY_KEY_ID = "test_key";
process.env.RAZORPAY_KEY_SECRET = "test_secret";

const { getPaymentHistory } = require("../controllers/payment.controller");
const PaymentOrder = require("../models/payment-order.models").default;
const Payment = require("../models/payment.models").default;
const Refund = require("../models/refund.models").default;

const USER_ID = "507f1f77bcf86cd799439011";
const ORDER_DB_ID_1 = "507f1f77bcf86cd799439021";
const ORDER_DB_ID_2 = "507f1f77bcf86cd799439022";
const ORDER_DB_ID_3 = "507f1f77bcf86cd799439023";
const PAYMENT_DB_ID_1 = "507f1f77bcf86cd799439031";
const PAYMENT_DB_ID_2 = "507f1f77bcf86cd799439032";
const CREATED_AT = new Date("2026-01-01T00:00:00.000Z");
const UPDATED_AT = new Date("2026-01-02T00:00:00.000Z");

type FakeOrder = {
    _id: string;
    userId: string;
    razorpayOrderId: string;
    amount: number;
    currency: string;
    status: "CREATED" | "PAID" | "FAILED";
    failedPaymentIds?: string[];
    createdAt: Date;
    updatedAt: Date;
};

let orders: FakeOrder[] = [];
let payments: any[] = [];
let refunds: any[] = [];
let lastOrderFilter: any = null;
let lastOrderLimit: number | null = null;
let lastPaymentFilter: any = null;
let lastRefundFilter: any = null;
let paymentFindCalls = 0;
let refundFindCalls = 0;

(PaymentOrder as any).find = (filter: any) => ({
    sort: () => ({
        limit: async (limit: number) => {
            lastOrderFilter = filter;
            lastOrderLimit = limit;
            return orders;
        }
    })
});

(Payment as any).find = async (filter: any) => {
    paymentFindCalls += 1;
    lastPaymentFilter = filter;
    return payments;
};

(Refund as any).find = async (filter: any) => {
    refundFindCalls += 1;
    lastRefundFilter = filter;
    return refunds;
};

function reset(): void {
    orders = [];
    payments = [];
    refunds = [];
    lastOrderFilter = null;
    lastOrderLimit = null;
    lastPaymentFilter = null;
    lastRefundFilter = null;
    paymentFindCalls = 0;
    refundFindCalls = 0;
}

function makeOrder(id: string, status: FakeOrder["status"]): FakeOrder {
    return {
        _id: id,
        userId: USER_ID,
        razorpayOrderId: `order_${id.slice(-4)}`,
        amount: 50000,
        currency: "INR",
        status,
        createdAt: CREATED_AT,
        updatedAt: UPDATED_AT
    };
}

function makeReq(query: Record<string, string>, user?: { userId?: string }): any {
    return { user, query, headers: {}, body: {} };
}

function makeRes() {
    const result: { statusCode?: number; body?: any } = {};

    const res: any = {
        status(code: number) {
            result.statusCode = code;
            return res;
        },
        json(body: any) {
            result.body = body;
            return res;
        }
    };

    return { res, result };
}

async function run(): Promise<void> {
    try {
        // 1. Unauthenticated requests never touch the database.
        {
            reset();
            const response = makeRes();

            await getPaymentHistory(makeReq({}), response.res);

            assert.equal(response.result.statusCode, 401);
            assert.equal(response.result.body.message, "User is not authenticated.");
            assert.equal(lastOrderFilter, null);
        }

        // 2. Invalid cursors are rejected before any query.
        {
            reset();
            const response = makeRes();

            await getPaymentHistory(
                makeReq({ cursor: "not-an-object-id" }, { userId: USER_ID }),
                response.res
            );

            assert.equal(response.result.statusCode, 400);
            assert.equal(response.result.body.message, "Invalid cursor.");
            assert.equal(lastOrderFilter, null);
        }

        // 3. History is user-scoped, paise-denominated and cursor-paginated.
        {
            reset();

            orders = [
                makeOrder(ORDER_DB_ID_1, "PAID"),
                makeOrder(ORDER_DB_ID_2, "PAID"),
                makeOrder(ORDER_DB_ID_3, "CREATED")
            ];
            payments = [
                {
                    _id: PAYMENT_DB_ID_1,
                    userId: USER_ID,
                    razorpayOrderId: orders[0].razorpayOrderId,
                    razorpayPaymentId: "pay_success",
                    amount: 50000,
                    currency: "INR",
                    refundedAmount: 0,
                    reservedRefundAmount: 10000,
                    status: "SUCCESS"
                },
                {
                    _id: PAYMENT_DB_ID_2,
                    userId: USER_ID,
                    razorpayOrderId: orders[1].razorpayOrderId,
                    razorpayPaymentId: "pay_refunded",
                    amount: 50000,
                    currency: "INR",
                    refundedAmount: 50000,
                    reservedRefundAmount: 0,
                    status: "SUCCESS"
                }
            ];
            refunds = [
                {
                    _id: "refund_pending",
                    userId: USER_ID,
                    razorpayPaymentId: "pay_success",
                    razorpayRefundId: "rfd_pending",
                    amount: 10000,
                    status: "PENDING",
                    reason: "Pending refund",
                    createdAt: CREATED_AT
                },
                {
                    _id: "refund_full",
                    userId: USER_ID,
                    razorpayPaymentId: "pay_refunded",
                    razorpayRefundId: "rfd_full",
                    amount: 50000,
                    status: "PROCESSED",
                    reason: "Duplicate charge",
                    finalizedAt: new Date("2026-01-03T00:00:00.000Z"),
                    createdAt: CREATED_AT
                }
            ];

            const response = makeRes();
            await getPaymentHistory(
                makeReq({ limit: "2" }, { userId: USER_ID }),
                response.res
            );

            assert.equal(response.result.statusCode, 200);
            assert.equal(response.result.body.limit, 2);
            assert.equal(response.result.body.payments.length, 2);
            assert.equal(response.result.body.nextCursor, ORDER_DB_ID_2);

            const orderFilter = lastOrderFilter as any;
            assert.equal(orderFilter.userId, USER_ID);
            assert.equal(lastOrderLimit, 3);
            assert.equal(lastPaymentFilter.userId, USER_ID);
            assert.deepEqual(lastPaymentFilter.razorpayOrderId.$in, [
                orders[0].razorpayOrderId,
                orders[1].razorpayOrderId
            ]);
            assert.equal(lastRefundFilter.userId, USER_ID);

            const [success, refunded] = response.result.body.payments;
            assert.equal(success.status, "Success");
            assert.equal(success.amount, 50000);
            assert.equal(success.paymentId, "pay_success");
            assert.equal(success.refundablePaymentId, PAYMENT_DB_ID_1);
            assert.equal(success.method, null);
            assert.equal(success.description, "Wallet recharge");
            assert.equal(success.refundedAmount, 0);
            assert.equal(success.reservedRefundAmount, 10000);
            assert.equal(success.refundableAmount, 40000);
            assert.equal(success.refund, undefined);
            assert.equal(success.refunds.length, 1);
            assert.equal(success.refunds[0].id, "refund_pending");
            assert.equal(success.refunds[0].razorpayRefundId, "rfd_pending");
            assert.equal(success.refunds[0].status, "PENDING");
            assert.equal(success.refunds[0].amount, 10000);
            assert.equal(refunded.status, "Refunded");
            assert.equal(refunded.refundedAmount, 50000);
            assert.equal(refunded.reservedRefundAmount, 0);
            assert.equal(refunded.refundableAmount, 0);
            assert.equal(refunded.refund.id, "rfd_full");
            assert.equal(refunded.refund.amount, 50000);
            assert.equal(refunded.refunds.length, 1);
            assert.equal(refunded.refunds[0].status, "PROCESSED");
        }

        // 4. A valid cursor restricts results to older order documents.
        {
            reset();
            orders = [makeOrder(ORDER_DB_ID_1, "CREATED")];

            const response = makeRes();
            await getPaymentHistory(
                makeReq({ cursor: ORDER_DB_ID_2 }, { userId: USER_ID }),
                response.res
            );

            assert.equal(response.result.statusCode, 200);
            assert.equal(String((lastOrderFilter as any)._id.$lt), ORDER_DB_ID_2);
            assert.equal(paymentFindCalls, 1);
            assert.equal(refundFindCalls, 0);
            assert.equal(response.result.body.nextCursor, null);
        }

        // 5. Failed orders expose the failed attempt without a Payment row.
        {
            reset();
            const failedOrder = makeOrder(ORDER_DB_ID_1, "FAILED");
            failedOrder.failedPaymentIds = ["pay_failed"];
            orders = [failedOrder];

            const response = makeRes();
            await getPaymentHistory(
                makeReq({}, { userId: USER_ID }),
                response.res
            );

            assert.equal(response.result.statusCode, 200);
            assert.equal(response.result.body.payments[0].status, "Failed");
            assert.equal(response.result.body.payments[0].paymentId, "pay_failed");
        }

        // 6. Requested limits are capped at the documented maximum.
        {
            reset();
            orders = [makeOrder(ORDER_DB_ID_1, "CREATED")];

            const response = makeRes();
            await getPaymentHistory(
                makeReq({ limit: "1000" }, { userId: USER_ID }),
                response.res
            );

            assert.equal(response.result.statusCode, 200);
            assert.equal(response.result.body.limit, 100);
            assert.equal(lastOrderLimit, 101);
        }

        console.log("payment-history tests: 6 passed");
    } catch (error) {
        console.error(error);
        process.exitCode = 1;
    }
}

void run();
