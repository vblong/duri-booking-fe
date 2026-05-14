export interface SubscriptionUserInvoice {
    id: number;
    userId: string;
    stripe_invoice_id: string;
    stripe_subscription_id: string;
    invoice_number: string;
    status: string;
    currency: string;
    amount_paid: number;
    hosted_invoice_url: string;
    invoice_pdf_url: string;
    period_start: number;
    period_end: number;
    createdAt?: Date;
}
