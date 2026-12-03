// =====================================================================
// ONZNATURAL — Checkout Quote & Pricing Calculator
// Single source of truth for UI summary, UPI payload, COD, and WhatsApp.
// =====================================================================

import { Product } from '../types';
import { calculateShippingQuote, ShippingQuote } from './shipping';

export interface CheckoutQuoteInput {
  product: Pick<Product, 'id' | 'name' | 'mrp' | 'discountPrice'>;
  quantity: number;
  complementaryProduct?: Pick<Product, 'id' | 'name' | 'mrp' | 'discountPrice'> | null;
  addComplementary: boolean;
  appliedCoupon: string | null;
  pincode: string;
}

export interface CheckoutQuote {
  unitPrice: number;
  compDisplayPrice: number;
  compUnitPrice: number;
  totalItemsCount: number;
  originalFullMrp: number;
  itemsSubtotal: number;
  volumeDiscountRate: number;
  couponDiscountRate: number;
  effectiveDiscountRate: number;
  discountAmount: number;
  discountedSubtotal: number;
  shippingQuote: ShippingQuote;
  shippingFee: number;
  finalTotal: number;
  totalSavings: number;
}

export function getEffectiveSellingPrice(item: Pick<Product, 'mrp' | 'discountPrice'>): number {
  return item.discountPrice && item.discountPrice < item.mrp ? item.discountPrice : item.mrp;
}

export function calculateCheckoutQuote(input: CheckoutQuoteInput): CheckoutQuote {
  const qty = Math.max(1, Math.floor(input.quantity || 1));
  const unitPrice = getEffectiveSellingPrice(input.product);
  const hasComp = Boolean(input.addComplementary && input.complementaryProduct);
  const compDisplayPrice = input.complementaryProduct
    ? getEffectiveSellingPrice(input.complementaryProduct)
    : 0;
  const compUnitPrice = hasComp ? compDisplayPrice : 0;

  const totalItemsCount = qty + (hasComp ? 1 : 0);
  const originalFullMrp =
    input.product.mrp * qty +
    (hasComp && input.complementaryProduct ? input.complementaryProduct.mrp : 0);
  const itemsSubtotal = unitPrice * qty + compUnitPrice;

  // Volume tier discounts
  let volumeDiscountRate = 0;
  if (qty === 2) volumeDiscountRate = 0.05;
  else if (qty >= 3) volumeDiscountRate = 0.10;

  // Coupon handling (TRIO15 unlocks at 3+ items in basket)
  let couponDiscountRate = 0;
  if (input.appliedCoupon === 'WELCOME10') {
    couponDiscountRate = 0.10;
  } else if (input.appliedCoupon === 'TRIO15' && totalItemsCount >= 3) {
    couponDiscountRate = 0.15;
  }

  const effectiveDiscountRate = Math.max(volumeDiscountRate, couponDiscountRate);
  const discountAmount = Math.round(itemsSubtotal * effectiveDiscountRate);
  const discountedSubtotal = itemsSubtotal - discountAmount;

  const shippingQuote = calculateShippingQuote(input.pincode);
  const shippingFee = shippingQuote.shippingFee ?? 0;

  const finalTotal = discountedSubtotal + shippingFee;
  const totalSavings = Math.max(0, originalFullMrp - discountedSubtotal);

  return {
    unitPrice,
    compDisplayPrice,
    compUnitPrice,
    totalItemsCount,
    originalFullMrp,
    itemsSubtotal,
    volumeDiscountRate,
    couponDiscountRate,
    effectiveDiscountRate,
    discountAmount,
    discountedSubtotal,
    shippingQuote,
    shippingFee,
    finalTotal,
    totalSavings
  };
}
