-- Rental Marketplace Schema

-- 1. USERS TABLE (extends auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('owner', 'renter', 'scout', 'admin')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. OWNERS TABLE
CREATE TABLE owners (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  company_name TEXT,
  verification_status TEXT DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
  proof_of_ownership_url TEXT,
  phone_number TEXT NOT NULL,
  stripe_customer_id TEXT,
  subscription_status TEXT DEFAULT 'inactive' CHECK (subscription_status IN ('active', 'inactive', 'cancelled')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. PROPERTIES TABLE
CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip_code TEXT NOT NULL,
  lat DECIMAL(10, 8),
  lng DECIMAL(11, 8),
  property_type TEXT,
  bedrooms INT,
  bathrooms INT,
  sqft INT,
  rent_price DECIMAL(10, 2),
  description TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'delisted')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_properties_owner_id ON properties(owner_id);
CREATE INDEX idx_properties_address ON properties(address);

-- 4. PROPERTY IMAGES TABLE
CREATE TABLE property_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_property_images_property_id ON property_images(property_id);

-- 5. LEADS TABLE (Scout submissions)
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scout_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip_code TEXT NOT NULL,
  notes TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'matched', 'rejected')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_leads_scout_id ON leads(scout_id);
CREATE INDEX idx_leads_address ON leads(property_address, city, state, zip_code);

-- 6. LEAD IMAGES TABLE
CREATE TABLE lead_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_lead_images_lead_id ON lead_images(lead_id);

-- 7. PAYMENTS TABLE
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES owners(id) ON DELETE CASCADE,
  stripe_payment_id TEXT UNIQUE,
  amount DECIMAL(10, 2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'succeeded', 'failed')),
  payment_type TEXT CHECK (payment_type IN ('subscription', 'one_time')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_owner_id ON payments(owner_id);

-- 8. NOTIFICATIONS TABLE (for audit trail)
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  message TEXT NOT NULL,
  notification_type TEXT,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  read_at TIMESTAMP
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);

-- ROW LEVEL SECURITY POLICIES

-- OWNERS - can only view/edit their own data
ALTER TABLE owners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can view their own profile" ON owners
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "Owners can update their own profile" ON owners
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "Admins can view all owners" ON owners
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- PROPERTIES - Owners manage, Renters view public, Scouts view all
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can view their own properties" ON properties
  FOR SELECT USING (owner_id = auth.uid());

CREATE POLICY "Renters can view active properties" ON properties
  FOR SELECT USING (
    status = 'active' AND 
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'renter')
  );

CREATE POLICY "Scouts can view all properties" ON properties
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'scout')
  );

CREATE POLICY "Owners can insert properties" ON properties
  FOR INSERT WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Owners can update their properties" ON properties
  FOR UPDATE USING (owner_id = auth.uid());

CREATE POLICY "Admins can view all properties" ON properties
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- LEADS - Scouts submit, Owners view their matched leads, Admins see all
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Scouts can view their leads" ON leads
  FOR SELECT USING (scout_id = auth.uid());

CREATE POLICY "Scouts can insert leads" ON leads
  FOR INSERT WITH CHECK (scout_id = auth.uid());

CREATE POLICY "Admins can view all leads" ON leads
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- PAYMENTS - Users view their own, Admins view all
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can view their payments" ON payments
  FOR SELECT USING (owner_id = auth.uid());

CREATE POLICY "Admins can view all payments" ON payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- NOTIFICATIONS - Users view their own
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their notifications" ON notifications
  FOR SELECT USING (user_id = auth.uid());

-- STORAGE BUCKETS (for document uploads)
INSERT INTO storage.buckets (id, name, public) VALUES ('proof-of-ownership', 'proof-of-ownership', FALSE);
INSERT INTO storage.buckets (id, name, public) VALUES ('property-images', 'property-images', TRUE);
INSERT INTO storage.buckets (id, name, public) VALUES ('lead-images', 'lead-images', FALSE);

-- STORAGE POLICIES
CREATE POLICY "Owners can upload ownership proofs" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'proof-of-ownership' AND 
    owner = auth.uid()
  );

CREATE POLICY "Owners can view their ownership proofs" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'proof-of-ownership' AND 
    owner = auth.uid()
  );

CREATE POLICY "Anyone can view property images" ON storage.objects
  FOR SELECT USING (bucket_id = 'property-images');

CREATE POLICY "Owners can upload property images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'property-images' AND 
    owner = auth.uid()
  );
