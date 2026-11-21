export type CustomerType = 'INDIVIDUAL_ADAHI' | 'COMMERCIAL_BUTCHER' | 'RESTAURANT' | 'TRADER_WHOLESALE';
export type SaleOrderType = 'LIVE_HEAD_SALE' | 'CARCASS_SLAUGHTER' | 'ADAHI_RESERVATION';
export type PaymentMethod = 'CASH' | 'MADA' | 'BANK_TRANSFER' | 'POST_DATED_CREDIT';
export type InvoiceType = 'TAX_INVOICE_B2B' | 'SIMPLIFIED_B2C';

export interface Customer {
  id: string;
  farm_id: string;
  code: string;
  name: string;
  customer_type: CustomerType;
  phone: string;
  vat_number?: string;
  national_id?: string;
  city?: string;
}

export interface SaleOrderItem {
  id: string;
  order_id: string;
  animal_id: string;
  tag_id: string;
  weight_kg: number;
  price_per_kg?: number;
  total_head_price_sar: number;
}

export interface SaleOrder {
  id: string;
  farm_id: string;
  order_number: string;
  customer_id?: string;
  customer_name?: string;
  order_date: string;
  order_type: SaleOrderType;
  status: 'DRAFT' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  subtotal_sar: number;
  vat_rate_pct: number;
  vat_amount_sar: number;
  total_amount_sar: number;
  payment_method: PaymentMethod;
  items?: SaleOrderItem[];
  notes?: string;
}

export interface ZATCAInvoice {
  id: string;
  farm_id: string;
  order_id: string;
  invoice_number: string;
  invoice_uuid: string;
  issue_date: string;
  issue_timestamp: string;
  invoice_type: InvoiceType;
  subtotal_sar: number;
  vat_sar: number;
  total_with_vat_sar: number;
  zatca_qr_code_base64: string;
  zatca_invoice_hash: string;
  zatca_submission_status: 'PENDING' | 'REPORTED' | 'CLEARED' | 'REJECTED';
}

export interface AdahiReservation {
  id: string;
  farm_id: string;
  reservation_code: string;
  customer_name: string;
  customer_phone: string;
  animal_tag?: string;
  sacrifice_season_year: number;
  target_delivery_day: string;
  packaging_preferences: string;
  deposit_amount_sar: number;
  total_agreed_price_sar: number;
  status: 'CONFIRMED' | 'SLAUGHTERED' | 'DELIVERED' | 'CANCELLED';
}
