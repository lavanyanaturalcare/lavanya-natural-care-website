import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { AIAssistantWidget } from './components/AIAssistantWidget';
import { Home } from './pages/Home';
import { Products } from './pages/Products';
import { ProductDetail } from './pages/ProductDetail';
import { ProductProvider } from './context/ProductContext';
import { CookieConsentBanner } from './components/CookieConsentBanner';

const AIConsultant = lazy(() => import('./pages/AIConsultant').then(m => ({ default: m.AIConsultant })));
const Ingredients = lazy(() => import('./pages/Ingredients').then(m => ({ default: m.Ingredients })));
const Process = lazy(() => import('./pages/Process').then(m => ({ default: m.Process })));
const About = lazy(() => import('./pages/About').then(m => ({ default: m.About })));
const Contact = lazy(() => import('./pages/Contact').then(m => ({ default: m.Contact })));
const ShippingDelivery = lazy(() => import('./pages/ShippingDelivery').then(m => ({ default: m.ShippingDelivery })));
const RefundPolicy = lazy(() => import('./pages/RefundPolicy').then(m => ({ default: m.RefundPolicy })));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy').then(m => ({ default: m.PrivacyPolicy })));
const Terms = lazy(() => import('./pages/Terms').then(m => ({ default: m.Terms })));
const CookiePolicy = lazy(() => import('./pages/CookiePolicy').then(m => ({ default: m.CookiePolicy })));
const Blog = lazy(() => import('./pages/Blog').then(m => ({ default: m.Blog })));
const BlogPost = lazy(() => import('./pages/BlogPost').then(m => ({ default: m.BlogPost })));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const SignIn = lazy(() => import('./pages/SignIn').then(m => ({ default: m.SignIn })));
const SignUp = lazy(() => import('./pages/SignUp').then(m => ({ default: m.SignUp })));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword').then(m => ({ default: m.ForgotPassword })));
const Account = lazy(() => import('./pages/Account').then(m => ({ default: m.Account })));
const Wishlist = lazy(() => import('./pages/Wishlist').then(m => ({ default: m.Wishlist })));
const NotFound = lazy(() => import('./pages/NotFound').then(m => ({ default: m.NotFound })));

const RouteFallback: React.FC = () => (
  <div className="min-h-[60vh] flex items-center justify-center bg-sand-50">
    <div className="w-8 h-8 border-2 border-primary-900 border-t-transparent rounded-full animate-spin" aria-label="Loading page" />
  </div>
);

// Scroll to top automatically on route change
const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

// Global floating action controls
const FloatingActions = () => {
  const { pathname } = useLocation();
  const isProductDetailPage = (pathname.startsWith('/products/') && pathname !== '/products') || (pathname.startsWith('/product/') && pathname !== '/product');
  const isAdmin = pathname.startsWith('/admin');
  const isAuthPage = ['/signin', '/signup', '/register', '/login', '/forgot-password'].includes(pathname);
  const isContactPage = pathname === '/contact';

  // Do not show floating overlays on admin or focused auth forms
  if (isAdmin || isAuthPage) return null;

  return (
    <>
      {!isProductDetailPage && <AIAssistantWidget />}
      {!isProductDetailPage && !isContactPage && <WhatsAppButton variant="floating" />}
    </>
  );
};

const AppContent: React.FC = () => {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-sand-50 text-primary-950 font-sans selection:bg-primary-900 selection:text-sand-50 w-full max-w-full overflow-x-hidden">
      <Navbar />
      <main className="flex-grow w-full max-w-full">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/ai-consultant" element={<AIConsultant />} />
          <Route path="/ingredients" element={<Ingredients />} />
          <Route path="/process" element={<Process />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/shipping-delivery" element={<ShippingDelivery />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/cookie-policy" element={<CookiePolicy />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          
          {/* Customer Auth & Account Routes */}
          <Route path="/login" element={<SignIn />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/register" element={<SignUp />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/account" element={<Account />} />
          <Route path="/wishlist" element={<Wishlist />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <FloatingActions />
      <CookieConsentBanner />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ProductProvider>
        <ScrollToTop />
        <AppContent />
      </ProductProvider>
    </BrowserRouter>
  );
};

export default App;
