-- =====================================================================
-- ONZNATURAL — Stage 2 Security & Data Integrity Hardening Migration
-- Non-destructive, additive migration with explicit rollback notes.
-- Fixes:
--   1. Adds public.is_admin() authorization check & SET search_path = public
--      to public.log_admin_action(...) SECURITY DEFINER RPC.
--   2. Adds SET search_path = public to guest SECURITY DEFINER RPCs.
--   3. Tightens INSERT RLS policies on customers, conversations, messages,
--      and customer_enquiries so unauthenticated guests must go through
--      validated session-token RPCs rather than direct table inserts.
-- =====================================================================

-- 1. Harden log_admin_action: require public.is_admin() and fixed search_path
CREATE OR REPLACE FUNCTION public.log_admin_action(
    p_action TEXT,
    p_target_entity TEXT,
    p_target_id TEXT DEFAULT NULL,
    p_details JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_log_id UUID;
    v_email TEXT;
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Forbidden: admin privileges required';
    END IF;

    SELECT COALESCE(email, 'admin@onznatural.com') INTO v_email
    FROM auth.users WHERE id = auth.uid();

    INSERT INTO public.admin_audit_logs (
        admin_user_id,
        admin_email,
        action,
        target_entity,
        target_id,
        details
    )
    VALUES (
        auth.uid(),
        COALESCE(v_email, 'admin@onznatural.com'),
        p_action,
        p_target_entity,
        p_target_id,
        COALESCE(p_details, '{}'::JSONB)
    )
    RETURNING id INTO v_log_id;

    RETURN v_log_id;
END;
$$;

REVOKE ALL ON FUNCTION public.log_admin_action(TEXT, TEXT, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.log_admin_action(TEXT, TEXT, TEXT, JSONB) TO authenticated;

-- 2. Harden guest SECURITY DEFINER RPCs with SET search_path = public
CREATE OR REPLACE FUNCTION public.create_or_get_guest_session(p_token_hash TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_session_id UUID;
BEGIN
    IF p_token_hash IS NULL OR length(trim(p_token_hash)) < 16 THEN
        RAISE EXCEPTION 'Invalid session token hash';
    END IF;

    SELECT id INTO v_session_id FROM public.customer_sessions
    WHERE session_token_hash = p_token_hash
    AND expires_at > NOW();

    IF v_session_id IS NULL THEN
        INSERT INTO public.customer_sessions (session_token_hash, last_activity_at)
        VALUES (p_token_hash, NOW())
        RETURNING id INTO v_session_id;
    ELSE
        UPDATE public.customer_sessions
        SET last_activity_at = NOW()
        WHERE id = v_session_id;
    END IF;

    RETURN v_session_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.start_guest_conversation(
    p_token_hash TEXT,
    p_summary TEXT DEFAULT 'Botanical AI Consultation'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_session_id UUID;
    v_conversation_id UUID;
BEGIN
    v_session_id := public.create_or_get_guest_session(p_token_hash);

    INSERT INTO public.conversations (session_id, summary, status)
    VALUES (v_session_id::TEXT, left(COALESCE(p_summary, 'Botanical AI Consultation'), 250), 'active')
    RETURNING id INTO v_conversation_id;

    RETURN v_conversation_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.append_guest_message(
    p_conversation_id UUID,
    p_token_hash TEXT,
    p_sender TEXT,
    p_content TEXT,
    p_recommended_products JSONB DEFAULT '[]'::JSONB,
    p_metadata JSONB DEFAULT '{}'::JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_session_id UUID;
    v_msg_id UUID;
BEGIN
    IF p_sender NOT IN ('customer', 'ai') THEN
        RAISE EXCEPTION 'Invalid message sender';
    END IF;

    SELECT id INTO v_session_id FROM public.customer_sessions
    WHERE session_token_hash = p_token_hash
    AND expires_at > NOW();

    IF v_session_id IS NULL THEN
        RAISE EXCEPTION 'Invalid or expired session token';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM public.conversations
        WHERE id = p_conversation_id AND session_id = v_session_id::TEXT
    ) THEN
        RAISE EXCEPTION 'Unauthorized: conversation does not belong to this session';
    END IF;

    INSERT INTO public.messages (conversation_id, sender, message_content, recommended_product_ids, metadata)
    VALUES (p_conversation_id, p_sender, left(p_content, 8000), COALESCE(p_recommended_products, '[]'::JSONB), COALESCE(p_metadata, '{}'::JSONB))
    RETURNING id INTO v_msg_id;

    UPDATE public.conversations
    SET last_activity_at = NOW(), updated_at = NOW()
    WHERE id = p_conversation_id;

    RETURN v_msg_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.submit_guest_enquiry(
    p_token_hash TEXT,
    p_customer_name TEXT,
    p_contact_details TEXT,
    p_message TEXT,
    p_enquiry_type TEXT DEFAULT 'contact_form',
    p_product_id TEXT DEFAULT NULL,
    p_customer_id UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_session_id UUID;
    v_enquiry_id UUID;
    v_recent_count INTEGER;
BEGIN
    IF p_customer_name IS NULL OR length(trim(p_customer_name)) = 0 OR p_contact_details IS NULL OR length(trim(p_contact_details)) = 0 THEN
        RAISE EXCEPTION 'Customer name and contact details are required';
    END IF;

    v_session_id := public.create_or_get_guest_session(p_token_hash);

    SELECT COUNT(*) INTO v_recent_count
    FROM public.customer_enquiries
    WHERE session_id = v_session_id::TEXT
      AND created_at > NOW() - INTERVAL '10 minutes';

    IF v_recent_count >= 5 THEN
        RAISE EXCEPTION 'Rate limit exceeded: please wait before submitting another enquiry';
    END IF;

    INSERT INTO public.customer_enquiries (
        session_id,
        customer_id,
        customer_name,
        contact_details,
        contact_info,
        enquiry_type,
        message,
        product_id,
        status
    )
    VALUES (
        v_session_id::TEXT,
        p_customer_id,
        left(trim(p_customer_name), 150),
        left(trim(p_contact_details), 200),
        left(trim(p_contact_details), 200),
        COALESCE(p_enquiry_type, 'contact_form'),
        left(COALESCE(p_message, ''), 4000),
        p_product_id,
        'new'
    )
    RETURNING id INTO v_enquiry_id;

    RETURN v_enquiry_id;
END;
$$;

-- 3. Tighten INSERT RLS policies so direct table inserts cannot bypass ownership/session RPCs
DROP POLICY IF EXISTS "Public can register customer profile" ON public.customers;
CREATE POLICY "Public can register customer profile"
  ON public.customers FOR INSERT TO public
  WITH CHECK (
    email IS NOT NULL
    AND (auth_user_id IS NULL OR auth_user_id = auth.uid())
    AND COALESCE(status, 'active') = 'active'
  );

DROP POLICY IF EXISTS "Public can create conversations" ON public.conversations;
CREATE POLICY "Authenticated users and admins can create conversations"
  ON public.conversations FOR INSERT TO authenticated
  WITH CHECK (
    public.is_admin()
    OR customer_id IN (SELECT id FROM public.customers WHERE auth_user_id = auth.uid())
  );

DROP POLICY IF EXISTS "Public can insert messages" ON public.messages;
CREATE POLICY "Authenticated owners and admins can insert messages"
  ON public.messages FOR INSERT TO authenticated
  WITH CHECK (
    public.is_admin()
    OR conversation_id IN (
      SELECT id FROM public.conversations
      WHERE customer_id IN (SELECT id FROM public.customers WHERE auth_user_id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Public can submit customer enquiries" ON public.customer_enquiries;
CREATE POLICY "Authenticated owners and admins can submit enquiries"
  ON public.customer_enquiries FOR INSERT TO authenticated
  WITH CHECK (
    public.is_admin()
    OR customer_id IS NULL
    OR customer_id IN (SELECT id FROM public.customers WHERE auth_user_id = auth.uid())
  );

-- =====================================================================
-- ROLLBACK PROCEDURE (Only if needed):
--   Re-run supabase/migrations/20261126_harden_rls_policies.sql and
--   supabase/migrations/20261127_fix_data_history_and_rpcs.sql.
-- =====================================================================
