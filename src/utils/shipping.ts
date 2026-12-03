// =====================================================================
// ONZNATURAL — Configurable PIN Code Serviceability & Shipping Calculator
// Aligned with published Shipping & Delivery Policy:
//   - Vadodara City Local: ₹40 (1–2 business days after 24–48h processing)
//   - Gujarat & Pan-India Serviceable: ₹50 (3–5 business days after 24–48h processing)
// =====================================================================

export type ShippingZoneStatus =
  | 'blank'
  | 'invalid'
  | 'unknown'
  | 'unserviceable'
  | 'vadodara_local'
  | 'pan_india';

export interface ShippingQuote {
  pincode: string;
  status: ShippingZoneStatus;
  canProceed: boolean;
  shippingFee: number | null;
  zoneLabel: string;
  processingEstimate: string;
  deliveryEstimate: string;
  codAvailable: boolean;
  message: string;
}

/**
 * Configurable Vadodara City PIN codes (Subhanpura, Alkapuri, Karelibaug, Gotri, Manjalpur, etc.).
 * Update this list if local delivery coverage expands to additional outer taluka PINs.
 */
export const VADODARA_CITY_PINCODES: ReadonlySet<string> = new Set([
  '390001', '390002', '390003', '390004', '390005',
  '390006', '390007', '390008', '390009', '390010',
  '390011', '390012', '390013', '390014', '390015',
  '390016', '390017', '390018', '390019', '390020',
  '390021', '390022', '390023', '390024', '390025'
]);

/**
 * Configurable unserviceable PIN codes (e.g., restricted/non-courier zones).
 */
export const UNSERVICEABLE_PINCODES: ReadonlySet<string> = new Set([
  '744101', '744102', '744103', '744201', '744301',
  '682551', '682552', '682553', '682554', '682555'
]);

/**
 * India Post does not allocate 2-digit prefixes 86-89 or 00-09 / 90-99 for standard civilian delivery.
 */
const UNALLOCATED_TWO_DIGIT_PREFIXES = new Set(['86', '87', '88', '89']);

export function calculateShippingQuote(rawPincode: string): ShippingQuote {
  const cleaned = (rawPincode || '').replace(/\s+/g, '');

  if (!cleaned) {
    return {
      pincode: '',
      status: 'blank',
      canProceed: false,
      shippingFee: null,
      zoneLabel: 'Enter Delivery PIN',
      processingEstimate: '24–48 hours',
      deliveryEstimate: 'Enter 6-digit PIN to calculate',
      codAvailable: false,
      message: 'Please enter your 6-digit delivery PIN code to calculate shipping and check COD availability.'
    };
  }

  if (!/^[1-8][0-9]{5}$/.test(cleaned)) {
    return {
      pincode: cleaned,
      status: 'invalid',
      canProceed: false,
      shippingFee: null,
      zoneLabel: 'Invalid PIN Code',
      processingEstimate: '24–48 hours',
      deliveryEstimate: 'Unavailable',
      codAvailable: false,
      message: 'Enter a valid 6-digit Indian PIN code (starting with digits 1–8).'
    };
  }

  if (UNSERVICEABLE_PINCODES.has(cleaned)) {
    return {
      pincode: cleaned,
      status: 'unserviceable',
      canProceed: false,
      shippingFee: null,
      zoneLabel: 'Currently Unserviceable',
      processingEstimate: '24–48 hours',
      deliveryEstimate: 'Not serviceable via standard courier',
      codAvailable: false,
      message: `Sorry, standard courier delivery is currently unavailable for PIN ${cleaned}. Contact us on WhatsApp (+91 97267 39515) for special dispatch options.`
    };
  }

  const twoDigitPrefix = cleaned.slice(0, 2);
  if (UNALLOCATED_TWO_DIGIT_PREFIXES.has(twoDigitPrefix)) {
    return {
      pincode: cleaned,
      status: 'unknown',
      canProceed: false,
      shippingFee: null,
      zoneLabel: 'Unverified PIN Code',
      processingEstimate: '24–48 hours',
      deliveryEstimate: 'Unable to verify PIN zone',
      codAvailable: false,
      message: `PIN ${cleaned} could not be verified in Indian postal delivery zones. Please double-check your PIN or message us on WhatsApp.`
    };
  }

  if (VADODARA_CITY_PINCODES.has(cleaned)) {
    return {
      pincode: cleaned,
      status: 'vadodara_local',
      canProceed: true,
      shippingFee: 40,
      zoneLabel: 'Vadodara City Local',
      processingEstimate: '24–48 hours',
      deliveryEstimate: '1–2 business days after dispatch',
      codAvailable: true,
      message: `Vadodara City Local delivery (₹40) & Cash on Delivery available for PIN ${cleaned}.`
    };
  }

  return {
    pincode: cleaned,
    status: 'pan_india',
    canProceed: true,
    shippingFee: 50,
    zoneLabel: 'Gujarat & Pan-India Express',
    processingEstimate: '24–48 hours',
    deliveryEstimate: '3–5 business days after dispatch',
    codAvailable: true,
    message: `Pan-India Express delivery (₹50) & Cash on Delivery available for PIN ${cleaned}.`
  };
}
