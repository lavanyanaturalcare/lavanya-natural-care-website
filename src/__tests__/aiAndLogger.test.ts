import { describe, it, expect } from 'vitest';
import { logAppEvent } from '../utils/logger';
import { askOnzAI, compareProductsWithAI, generateSkincareConsultation } from '../services/geminiService';
import { VERIFIED_PRODUCTS } from '../data/productKnowledge';

describe('Structured Logger & PII Masking', () => {
  it('masks customer email and phone numbers in structured logs', () => {
    const entry = logAppEvent(
      'info',
      'test',
      'User pooja.patel@example.com with +919825012345 requested help'
    );
    expect(entry.message).not.toContain('pooja.patel@example.com');
    expect(entry.message).not.toContain('9825012345');
    expect(entry.message).toContain('po***@example.com');
    expect(entry.context).toBe('test');
  });
});

describe('AI Consultant Safety & Catalogue Grounding', () => {
  it('handles empty user query gracefully without throwing', async () => {
    const res = await askOnzAI('   ', [], 'en');
    expect(res.text.length).toBeGreaterThan(10);
    expect(res.recommendedProductIds).toEqual([]);
  });

  it('returns only verified catalogue IDs for skincare queries', async () => {
    const res = await askOnzAI('Which soap is good for oily acne skin?', [], 'en');
    expect(res.text.length).toBeGreaterThan(20);
    expect(res.recommendedProductIds.length).toBeGreaterThan(0);
    for (const id of res.recommendedProductIds) {
      expect(VERIFIED_PRODUCTS.some(p => p.id === id)).toBe(true);
    }
  });

  it('rejects unknown product IDs in product comparison', async () => {
    const msg = await compareProductsWithAI('non-existent-soap', 'neem-tulsi-soap', 'en');
    expect(msg.toLowerCase()).toContain('not found');
  });

  it('generates a quiz consultation with verified products and patch-test reminder', async () => {
    const result = await generateSkincareConsultation({
      skinType: 'oily',
      primaryConcern: 'acne_blemishes',
      knownSensitivity: 'none',
      climateSeason: 'summer_heat',
      routinePreference: 'simple',
      notes: '',
      language: 'en'
    });
    expect(result.recommendedProducts.length).toBeGreaterThan(0);
    for (const p of result.recommendedProducts) {
      expect(VERIFIED_PRODUCTS.some(vp => vp.id === p.id)).toBe(true);
    }
    expect(result.patchTestWarning.toLowerCase()).toContain('patch test');
  });
});
