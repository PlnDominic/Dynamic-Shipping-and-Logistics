-- Create extension if not exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Update RLS policies for shipments table to allow anonymous insertions
DROP POLICY IF EXISTS "Allow anonymous shipment inserts" ON shipments;
DROP POLICY IF EXISTS "Allow public access to shipments" ON shipments;

-- Completely disable RLS on the shipments table to allow all operations
ALTER TABLE shipments DISABLE ROW LEVEL SECURITY;

-- For extra safety, create policies that allow any operation
CREATE POLICY "Allow public access to shipments" 
  ON shipments 
  USING (true)
  WITH CHECK (true);

-- Add carrier column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'shipments' 
    AND column_name = 'carrier'
  ) THEN
    ALTER TABLE shipments ADD COLUMN carrier TEXT;
  END IF;
END
$$;

-- Add price column if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_name = 'shipments' 
    AND column_name = 'price'
  ) THEN
    ALTER TABLE shipments ADD COLUMN price DECIMAL(10, 2);
  END IF;
END
$$;

-- Update user_id constraint to allow non-authenticated users
ALTER TABLE shipments DROP CONSTRAINT IF EXISTS shipments_user_id_fkey;
ALTER TABLE shipments ALTER COLUMN user_id DROP NOT NULL;

-- Grant all privileges on the shipments table to the anon role
GRANT ALL PRIVILEGES ON TABLE shipments TO anon;
GRANT ALL PRIVILEGES ON TABLE shipments TO authenticated;
GRANT ALL PRIVILEGES ON TABLE shipments TO service_role; 