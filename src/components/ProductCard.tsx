import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, Heart } from 'lucide-react';
import { Product } from '../types';
import { WhatsAppButton } from './WhatsAppButton';
import { ProductQuickPreviewModal } from './ProductQuickPreviewModal';
import { isInWishlist, toggleWishlist, trackProductInterest } from '../services/crmService';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);

  useEffect(() => {
    isInWishlist(product.id).then(setInWishlist);
  }, [product.id]);

  const handleToggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const newState = await toggleWishlist(product.id);
    setInWishlist(newState);
  };

  const handleOpenPreview = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    trackProductInterest(product.id, 'quick_preview');
    setIsPreviewOpen(true);
  };

  return (
    <>
      <div className="bg-white rounded-3xl border border-sand-200 p-6 sm:p-7 flex flex-col justify-between group relative shadow-sm hover:shadow-md transition-shadow">
        <div>
          {/* Category Tag & Wishlist Toggle */}
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-semibold text-primary-950 bg-sand-100 border border-sand-200 px-3 py-1 rounded-full uppercase tracking-wider">
              {product.category}
            </span>
            <button
              type="button"
              onClick={handleToggleWishlist}
              className={`p-2 rounded-full transition-colors ${
                inWishlist
                  ? 'text-red-600 bg-red-50'
                  : 'text-sand-500 hover:text-red-600 hover:bg-sand-100'
              }`}
              title={inWishlist ? 'Remove from wishlist' : 'Save to wishlist'}
              aria-label="Wishlist toggle"
            >
              <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Product Image Stage with Dedicated Preview Button */}
          <div className="relative mb-5 group/stage">
            <button
              type="button"
              onClick={handleOpenPreview}
              className="btn-preview-pill absolute top-3 right-3 z-30 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 focus:outline-none cursor-pointer transition-all"
              title={`Quick Preview for ${product.name}`}
              aria-label={`Quick Preview for ${product.name}`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>

            <Link
              to={`/products/${product.id}`}
              onClick={() => trackProductInterest(product.id, 'view_details')}
              className="block relative group/img focus:outline-none rounded-2xl"
              aria-label={`View full details for ${product.name}`}
            >
              <div className="w-full h-64 sm:h-72 rounded-2xl overflow-hidden p-4 bg-sand-50 border border-sand-200 flex items-center justify-center relative">
                <img
                  src={product.image}
                  alt={`${product.name} - Handcrafted Botanical Care by ONZNATURAL Vadodara`}
                  loading="lazy"
                  width={300}
                  height={300}
                  className="w-full h-full object-contain max-h-64 transition-transform duration-500 group-hover/img:scale-105 z-10"
                />
              </div>
            </Link>
          </div>

          {/* Product Title */}
          <Link
            to={`/products/${product.id}`}
            onClick={() => trackProductInterest(product.id, 'view_details')}
            className="focus:outline-none"
          >
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-primary-950 hover:text-accent-700 transition-colors mb-2 leading-snug">
              {product.name}
            </h3>
          </Link>

          {/* One Useful Botanical Benefit */}
          <div className="flex items-start gap-2 text-xs text-primary-950 leading-snug mb-5 bg-sand-50 px-3 py-2.5 rounded-xl border border-sand-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-accent-700 shrink-0 mt-0.5" />
            <span className="font-medium line-clamp-2">
              {product.threeMainBenefits[0] || product.shortDescription}
            </span>
          </div>
        </div>

        <div>
          {/* Net Weight & Price MRP Banner */}
          <div className="flex items-baseline justify-between pt-3 border-t border-sand-200 mb-5">
            <div>
              <span className="text-[10px] text-sand-600 uppercase tracking-wider block font-medium">Net Weight / Vol</span>
              <span className="text-xs font-semibold text-primary-950">{product.netWeightOrVol}</span>
              {product.availabilityStatus === 'out_of_stock' || (product.stockQuantity !== undefined && product.stockQuantity <= 0) ? (
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-100 text-rose-800 uppercase tracking-wider border border-rose-200">
                  Out of Stock
                </span>
              ) : product.stockQuantity !== undefined && product.stockQuantity > 0 && product.stockQuantity <= 10 ? (
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-900 uppercase tracking-wider border border-amber-300">
                  ⚡ Only {product.stockQuantity} left
                </span>
              ) : product.availabilityStatus === 'low_stock' ? (
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800 uppercase tracking-wider border border-amber-200">
                  Low Stock
                </span>
              ) : null}
            </div>
            <div className="text-right">
              <span className="text-[10px] text-sand-600 uppercase tracking-wider block font-medium">
                {product.discountPrice && product.discountPrice < product.mrp ? 'Special Price' : 'MRP (Incl. Taxes)'}
              </span>
              <div className="flex items-baseline justify-end gap-1.5 flex-wrap">
                {product.discountPrice && product.discountPrice < product.mrp ? (
                  <>
                    <span className="font-serif text-2xl font-bold text-primary-950">₹{product.discountPrice}</span>
                    <span className="text-xs line-through text-sand-500 font-medium">₹{product.mrp}</span>
                    <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      Save ₹{product.mrp - product.discountPrice} ({Math.round(((product.mrp - product.discountPrice) / product.mrp) * 100)}% OFF)
                    </span>
                  </>
                ) : (
                  <span className="font-serif text-2xl font-bold text-primary-950">₹{product.mrp}</span>
                )}
              </div>
            </div>
          </div>

          {/* Single Main Action */}
          <div className="relative z-20">
            <Link
              to={`/products/${product.id}`}
              onClick={() => trackProductInterest(product.id, 'view_details')}
              className="btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[44px] rounded-xl text-center text-xs font-bold shadow-sm hover:shadow-md transition-all"
            >
              <span>View Details &amp; Order</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Instant Quick Preview Modal */}
      <ProductQuickPreviewModal
        product={isPreviewOpen ? product : null}
        onClose={() => setIsPreviewOpen(false)}
      />
    </>
  );
};
