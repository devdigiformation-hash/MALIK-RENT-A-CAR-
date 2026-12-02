-- Malik's Rent A Car — Row-Level Security Policies (002_rls_policies.sql)
-- For Supabase / PostgreSQL multi-tenant and customer data isolation.

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE deposits ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Example tenant + user policies when running with Supabase JWT claims:
-- app.current_tenant_id and app.current_user_id / app.current_role

CREATE POLICY tenant_isolation_bookings ON bookings
  USING (tenant_id::text = current_setting('app.current_tenant_id', true))
  WITH CHECK (tenant_id::text = current_setting('app.current_tenant_id', true));

CREATE POLICY customer_own_bookings ON bookings
  FOR SELECT
  USING (
    current_setting('app.current_role', true) IN ('owner', 'manager', 'booking_agent', 'accountant')
    OR customer_id IN (
      SELECT id FROM customers WHERE user_id::text = current_setting('app.current_user_id', true)
    )
  );

CREATE POLICY staff_audit_read ON audit_events
  FOR SELECT
  USING (
    tenant_id::text = current_setting('app.current_tenant_id', true)
    AND current_setting('app.current_role', true) IN ('owner', 'manager', 'accountant')
  );
