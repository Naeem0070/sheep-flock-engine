/**
 * ZATCA Phase 2 E-Invoicing TLV (Tag-Length-Value) Base64 Encoder
 *
 * Implements Saudi Zakat, Tax and Customs Authority specifications
 * for Simplified Tax Invoices (B2C) and Standard Tax Invoices (B2B).
 */

export interface ZatcaQrFields {
  sellerName: string;
  vatNumber: string;
  timestamp: string;
  totalWithVat: string;
  vatAmount: string;
  invoiceHash?: string;
  digitalSignature?: string;
}

/**
 * Encodes string to UTF-8 bytes and returns a TLV buffer
 */
function getTlvTag(tagNum: number, valueStr: string): number[] {
  const encoder = new TextEncoder();
  const valBytes = Array.from(encoder.encode(valueStr));
  const length = valBytes.length;

  return [tagNum, length, ...valBytes];
}

export function generateZatcaQrBase64(fields: ZatcaQrFields): string {
  const tlvBytes: number[] = [
    ...getTlvTag(1, fields.sellerName),
    ...getTlvTag(2, fields.vatNumber),
    ...getTlvTag(3, fields.timestamp),
    ...getTlvTag(4, fields.totalWithVat),
    ...getTlvTag(5, fields.vatAmount),
  ];

  if (fields.invoiceHash) {
    tlvBytes.push(...getTlvTag(6, fields.invoiceHash));
  }
  if (fields.digitalSignature) {
    tlvBytes.push(...getTlvTag(7, fields.digitalSignature));
  }

  // Convert byte array to Base64
  let binaryStr = '';
  for (let i = 0; i < tlvBytes.length; i++) {
    binaryStr += String.fromCharCode(tlvBytes[i]);
  }

  if (typeof window !== 'undefined' && window.btoa) {
    return window.btoa(binaryStr);
  }

  return Buffer.from(binaryStr, 'binary').toString('base64');
}
