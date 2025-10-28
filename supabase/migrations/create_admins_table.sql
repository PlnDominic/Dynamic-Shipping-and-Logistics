-- Create admins table
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'super_admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create extension for password hashing if it doesn't exist
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Drop existing functions first
DROP FUNCTION IF EXISTS check_admin_credentials(text, text);
DROP FUNCTION IF EXISTS create_admin(text, text, text, text);

-- Function to check admin credentials
CREATE OR REPLACE FUNCTION check_admin_credentials(admin_email TEXT, admin_password TEXT)
RETURNS TABLE (
  id UUID,
  email TEXT,
  name TEXT,
  role TEXT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    a.id,
    a.email,
    a.name,
    a.role
  FROM admins a
  WHERE 
    a.email = admin_email AND
    a.password_hash = crypt(admin_password, a.password_hash);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create a new admin (for initial setup)
CREATE OR REPLACE FUNCTION create_admin(
  admin_email TEXT,
  admin_password TEXT,
  admin_name TEXT,
  admin_role TEXT DEFAULT 'admin'
)
RETURNS UUID AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO admins (
    email,
    password_hash,
    name,
    role
  ) VALUES (
    admin_email,
    crypt(admin_password, gen_salt('bf')),
    admin_name,
    admin_role
  )
  RETURNING id INTO v_id;
  
  RETURN v_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Insert a default admin for testing (you should change this in production)
SELECT create_admin(
  'admin@dynamicshippingandlogistics.com',
  'Wisdom@123',
  'Admin User',
  'super_admin'
);

-- RLS Policies
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- Only allow admins to see admin data
CREATE POLICY admins_policy ON admins
  USING (auth.uid() IN (SELECT id FROM admins)); 