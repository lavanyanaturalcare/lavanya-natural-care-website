import { describe, it, expect } from 'vitest';
import { calculateShippingQuote } from '../utils/shipping';
import { calculateCheckoutQuote } from '../utils/checkout';
import { productsData } from '../data/products';

const neemSoap = productsData.find(p => p.id === 'neem-tulsi-soap')!;
const riceAloeCream = productsData.find(p => p.id === 'rice-aloe-face-cream')!;

describe('Shipping Serviceability & PIN Calculator', () => {
  it('handles blank, invalid, unknown, and unserviceable PINs explicitly', () => {
    const blank = calculateShippingQuote('');
    expect(blank.status).toBe('blank');
    expect(blank.canProceed).toBe(false);
    expect(blank.codAvailable).toBe(false);

    const shortInvalid = calculateShippingQuote('3900');
    expect(shortInvalid.status).toBe('invalid');
    expect(shortInvalid.canProceed).toBe(false);

    const zeroPrefix = calculateShippingQuote('012345');
    expect(zeroPrefix.status).toBe('invalid');
    expect(zeroPrefix.canProceed).toBe(false);

    const unknown = calculateShippingQuote('899999');
    expect(unknown.status).toBe('unknown');
    expect(unknown.canProceed).toBe(false);

    const unserviceable = calculateShippingQuote('744101');
    expect(unserviceable.status).toBe('unserviceable');
    expect(unserviceable.canProceed).toBe(false);
    expect(unserviceable.codAvailable).toBe(false);
  });

  it('quotes ₹40 for Vadodara city PINs and ₹50 for serviceable pan-India PINs', () => {
    const local = calculateShippingQuote('390023');
    expect(local.status).toBe('vadodara_local');
    expect(local.canProceed).toBe(true);
    expect(local.shippingFee).toBe(40);
    expect(local.codAvailable).toBe(true);

    const panIndia = calculateShippingQuote('400001');
    expect(panIndia.status).toBe('pan_india');
    expect(panIndia.canProceed).toBe(true);
    expect(panIndia.shippingFee).toBe(50);
    expect(panIndia.codAvailable).toBe(true);
  });
});

describe('Checkout Pricing & Add-On Acceptance Checks', () => {
  it('calculates ₹99 soap with Vadodara PIN = ₹139 and non-local PIN = ₹149', () => {
    const localQuote = calculateCheckoutQuote({
      product: neemSoap,
      quantity: 1,
      complementaryProduct: riceAloeCream,
      addComplementary: false,
      appliedCoupon: null,
      pincode: '390023'
    });
    expect(localQuote.itemsSubtotal).toBe(99);
    expect(localQuote.shippingFee).toBe(40);
    expect(localQuote.finalTotal).toBe(139);

    const panIndiaQuote = calculateCheckoutQuote({
      product: neemSoap,
      quantity: 1,
      complementaryProduct: riceAloeCream,
      addComplementary: false,
      appliedCoupon: null,
      pincode: '400001'
    });
    expect(panIndiaQuote.shippingFee).toBe(50);
    expect(panIndiaQuote.finalTotal).toBe(149);
  });

  it('calculates ₹99 soap + ₹249 Rice Aloe Face Cream = ₹348 subtotal, ₹388 local, ₹398 non-local, and restores on removal', () => {
    const localWithAddon = calculateCheckoutQuote({
      product: neemSoap,
      quantity: 1,
      complementaryProduct: riceAloeCream,
      addComplementary: true,
      appliedCoupon: null,
      pincode: '390001'
    });
    expect(localWithAddon.compUnitPrice).toBe(249);
    expect(localWithAddon.itemsSubtotal).toBe(348);
    expect(localWithAddon.shippingFee).toBe(40);
    expect(localWithAddon.finalTotal).toBe(388);

    const nonLocalWithAddon = calculateCheckoutQuote({
      product: neemSoap,
      quantity: 1,
      complementaryProduct: riceAloeCream,
      addComplementary: true,
      appliedCoupon: null,
      pincode: '560001'
    });
    expect(nonLocalWithAddon.itemsSubtotal).toBe(348);
    expect(nonLocalWithAddon.shippingFee).toBe(50);
    expect(nonLocalWithAddon.finalTotal).toBe(398);

    const restored = calculateCheckoutQuote({
      product: neemSoap,
      quantity: 1,
      complementaryProduct: riceAloeCream,
      addComplementary: false,
      appliedCoupon: null,
      pincode: '560001'
    });
    expect(restored.compDisplayPrice).toBe(249);
    expect(restored.compUnitPrice).toBe(0);
    expect(restored.itemsSubtotal).toBe(99);
    expect(restored.finalTotal).toBe(149);
  });

  it('applies WELCOME10 and TRIO15 rules accurately across thresholds', () => {
    const welcome = calculateCheckoutQuote({
      product: neemSoap,
      quantity: 1,
      complementaryProduct: riceAloeCream,
      addComplementary: false,
      appliedCoupon: 'WELCOME10',
      pincode: '390023'
    });
    expect(welcome.discountAmount).toBe(10); // 10% of 99 = 9.9 -> 10
    expect(welcome.finalTotal).toBe(89 + 40);

    // TRIO15 below threshold (qty 2, no add-on): coupon should NOT apply 15%, volume 5% applies
    const trioBelow = calculateCheckoutQuote({
      product: neemSoap,
      quantity: 2,
      complementaryProduct: riceAloeCream,
      addComplementary: false,
      appliedCoupon: 'TRIO15',
      pincode: '390023'
    });
    expect(trioBelow.couponDiscountRate).toBe(0);
    expect(trioBelow.effectiveDiscountRate).toBe(0.05);

    // TRIO15 at threshold (qty 3): 15% applies
    const trioAt3 = calculateCheckoutQuote({
      product: neemSoap,
      quantity: 3,
      complementaryProduct: riceAloeCream,
      addComplementary: false,
      appliedCoupon: 'TRIO15',
      pincode: '390023'
    });
    expect(trioAt3.couponDiscountRate).toBe(0.15);
    expect(trioAt3.discountAmount).toBe(Math.round(297 * 0.15)); // 45
    expect(trioAt3.finalTotal).toBe(297 - 45 + 40);
  });
});
