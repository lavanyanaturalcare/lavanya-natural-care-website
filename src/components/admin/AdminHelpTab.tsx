import React from 'react';
import { BookOpen } from 'lucide-react';

export type AdminHelpSection =
  | 'getting_started'
  | 'customers'
  | 'chats'
  | 'catalogue'
  | 'enquiries'
  | 'privacy';

interface AdminHelpTabProps {
  helpSection: AdminHelpSection;
  setHelpSection: (section: AdminHelpSection) => void;
}

export const AdminHelpTab: React.FC<AdminHelpTabProps> = ({ helpSection, setHelpSection }) => {
  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-sand-200 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-sand-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-accent-700" />
            <h2 className="font-serif text-xl font-bold text-primary-950">
              ONZNATURAL Store Owner Operating Manual
            </h2>
          </div>
          <p className="text-xs text-sand-700 mt-1">
            Complete operational walkthrough for managing customers, orders, pricing, and AI consultations
          </p>
        </div>
      </div>

      {/* Navigation sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-sand-200 pb-3">
        {[
          { id: 'getting_started', label: '1. Getting Started & Login' },
          { id: 'customers', label: '2. Customers & Accounts' },
          { id: 'chats', label: '3. AI Consultations' },
          { id: 'catalogue', label: '4. Pricing & Inventory' },
          { id: 'enquiries', label: '5. WhatsApp Orders' },
          { id: 'privacy', label: '6. Privacy & Supabase' },
        ].map(sub => (
          <button
            key={sub.id}
            onClick={() => setHelpSection(sub.id as AdminHelpSection)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              helpSection === sub.id
                ? 'bg-primary-900 text-white shadow-xs'
                : 'bg-sand-100 text-sand-700 hover:bg-sand-200'
            }`}
          >
            {sub.label}
          </button>
        ))}
      </div>

      {helpSection === 'getting_started' && (
        <div className="space-y-4 text-xs text-sand-800 leading-relaxed max-w-3xl">
          <h3 className="font-serif text-base font-bold text-primary-950">
            Welcome to Your ONZNATURAL Operations Dashboard
          </h3>
          <p>
            This dashboard gives you real-time visibility into customer conversations, order requests, and botanical inventory. Access is secured strictly through Supabase Authentication and protected by Row Level Security (RLS).
          </p>
          <div className="p-4 rounded-2xl bg-sand-50 border border-sand-200 space-y-2">
            <p className="font-bold text-primary-950">How Administrator Authentication Works:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Your login requires a verified user account in your Supabase project (<code className="font-mono bg-white px-1">auth.users</code>).</li>
              <li>In addition, your user ID must exist in the <code className="font-mono bg-white px-1">admin_users</code> table with role <code className="font-mono bg-white px-1">super_admin</code> or <code className="font-mono bg-white px-1">store_manager</code>.</li>
              <li>No plain text passwords or insecure fallback flags are ever used. When you log out, your session token is revoked immediately.</li>
            </ul>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1">
            <p className="font-bold">How to Add a New Staff Administrator:</p>
            <p>1. In your Supabase Dashboard, go to <strong>Authentication &rarr; Users</strong> and click <strong>Add user</strong>.</p>
            <p>2. Enter their email and password, then copy their generated UUID (<code className="font-mono">user_id</code>).</p>
            <p>3. Go to the <strong>Table Editor &rarr; admin_users</strong> and insert a row with their <code className="font-mono">user_id</code>, <code className="font-mono">email</code>, and <code className="font-mono">role: 'store_manager'</code>.</p>
          </div>
        </div>
      )}

      {helpSection === 'customers' && (
        <div className="space-y-4 text-xs text-sand-800 leading-relaxed max-w-3xl">
          <h3 className="font-serif text-base font-bold text-primary-950">
            Customer Directory &amp; Relationship Management
          </h3>
          <p>
            ONZNATURAL respects customer privacy while giving you clean, actionable customer records. Customers are classified into two categories:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-sand-50 border border-sand-200 space-y-1.5">
              <span className="font-bold text-primary-950 block">Registered Customers</span>
              <p className="text-[11px] text-sand-600">
                Customers who signed up via the website. They have an authenticated account, can log in, view their wishlist, manage consent, and see past orders.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-sand-50 border border-sand-200 space-y-1.5">
              <span className="font-bold text-primary-950 block">Guest Leads &amp; Enquiries</span>
              <p className="text-[11px] text-sand-600">
                Visitors who placed an order via WhatsApp or used the AI Consultant with consent. They do not have a password, but their contact details are saved for fulfilment.
              </p>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-sand-50 border border-sand-200 space-y-1">
            <p className="font-bold text-primary-950">Exporting Your Customer List:</p>
            <p>Click the <strong>Export Customers CSV</strong> button at any time to download an auditable spreadsheet of your customers for shipping or accounting.</p>
          </div>
        </div>
      )}

      {helpSection === 'chats' && (
        <div className="space-y-4 text-xs text-sand-800 leading-relaxed max-w-3xl">
          <h3 className="font-serif text-base font-bold text-primary-950">
            AI Botanical Consultant &amp; Transcripts
          </h3>
          <p>
            The ONZNATURAL AI Consultant runs through secure server-side Supabase Edge Functions with grounding on your live botanical catalogue, supporting multilingual consultations and a deterministic Ayurvedic fallback engine.
          </p>
          <div className="p-4 rounded-2xl bg-sand-50 border border-sand-200 space-y-2">
            <p className="font-bold text-primary-950">Key Safety &amp; Grounding Safeguards:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>The AI will never recommend products you do not sell.</li>
              <li>It automatically includes Ayurvedic usage tips, skin-type suitability, and patch-test reminders.</li>
              <li>Chat transcripts are only saved to the database if the visitor has explicitly granted consent via the consent banner.</li>
              <li>You can inspect full conversation transcripts, search by query, and see which product IDs were recommended.</li>
            </ul>
          </div>
        </div>
      )}

      {helpSection === 'catalogue' && (
        <div className="space-y-4 text-xs text-sand-800 leading-relaxed max-w-3xl">
          <h3 className="font-serif text-base font-bold text-primary-950">
            Live Product Catalogue Management
          </h3>
          <p>
            Your store uses a single source of truth architecture. When you change a price or stock availability in the <strong>Catalogue</strong> tab, it immediately updates everywhere:
          </p>
          <div className="p-4 rounded-2xl bg-sand-50 border border-sand-200 space-y-2">
            <p className="font-bold text-primary-950">How to Update a Price or Stock Status:</p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Switch to the <strong>Catalogue</strong> tab above.</li>
              <li>Locate the product you want to modify and click <strong>Edit</strong>.</li>
              <li>Change the price (in INR) or choose availability: <code className="font-mono">In Stock</code>, <code className="font-mono">Low Stock</code>, <code className="font-mono">Out of Stock</code>, or <code className="font-mono">Discontinued</code>.</li>
              <li>Click <strong>Save</strong>. The change is saved to Supabase and immediately synchronizes across the storefront, wishlist, and AI consultant.</li>
            </ol>
          </div>
        </div>
      )}

      {helpSection === 'enquiries' && (
        <div className="space-y-4 text-xs text-sand-800 leading-relaxed max-w-3xl">
          <h3 className="font-serif text-base font-bold text-primary-950">
            Managing Orders &amp; WhatsApp Fulfilment
          </h3>
          <p>
            When a customer clicks <strong>Order on WhatsApp</strong> or completes a direct buy intent, a record is created in the database and logged under <strong>Orders &amp; Leads</strong>.
          </p>
          <div className="p-4 rounded-2xl bg-sand-50 border border-sand-200 space-y-2">
            <p className="font-bold text-primary-950">Recommended Workflow:</p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Check the <strong>Orders &amp; Leads</strong> tab daily. New orders appear with a yellow <code className="font-mono">new</code> badge.</li>
              <li>Click the green <strong>WhatsApp</strong> icon next to an enquiry to open a direct chat with the customer with their order details prefilled.</li>
              <li>Once you respond to the customer, update the status dropdown to <code className="font-mono">Contacted</code>.</li>
              <li>After payment via UPI and parcel dispatch from Vadodara, change the status to <code className="font-mono">Resolved</code>.</li>
            </ol>
          </div>
        </div>
      )}

      {helpSection === 'privacy' && (
        <div className="space-y-4 text-xs text-sand-800 leading-relaxed max-w-3xl">
          <h3 className="font-serif text-base font-bold text-primary-950">
            DPDP Act Compliance &amp; Database Architecture
          </h3>
          <p>
            ONZNATURAL complies with India&apos;s Digital Personal Data Protection (DPDP) Act and global privacy standards.
          </p>
          <div className="p-4 rounded-2xl bg-sand-50 border border-sand-200 space-y-2">
            <p className="font-bold text-primary-950">Right to Erasure (Data Deletion):</p>
            <p>
              If a customer requests data deletion through the website&apos;s Privacy modal, it appears under <strong>Erasure Requests</strong>. Clicking <strong>Process Erasure</strong> will permanently delete their chat transcripts, profile, and consents.
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-sand-50 border border-sand-200 space-y-2">
            <p className="font-bold text-primary-950">The 13 Supabase Database Tables:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="p-2 bg-white rounded border border-sand-200">1. customers</div>
              <div className="p-2 bg-white rounded border border-sand-200">2. customer_consents</div>
              <div className="p-2 bg-white rounded border border-sand-200">3. conversations</div>
              <div className="p-2 bg-white rounded border border-sand-200">4. messages</div>
              <div className="p-2 bg-white rounded border border-sand-200">5. products</div>
              <div className="p-2 bg-white rounded border border-sand-200">6. customer_events</div>
              <div className="p-2 bg-white rounded border border-sand-200">7. product_interests</div>
              <div className="p-2 bg-white rounded border border-sand-200">8. customer_enquiries</div>
              <div className="p-2 bg-white rounded border border-sand-200">9. customer_wishlists</div>
              <div className="p-2 bg-white rounded border border-sand-200">10. data_deletion_requests</div>
              <div className="p-2 bg-white rounded border border-sand-200">11. admin_users</div>
              <div className="p-2 bg-white rounded border border-sand-200">12. admin_audit_logs</div>
              <div className="p-2 bg-white rounded border border-sand-200">13. retention_policies</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
