-- Add cost column to shipments table if it doesn't exist
ALTER TABLE IF EXISTS shipments 
ADD COLUMN IF NOT EXISTS cost DECIMAL(10, 2);

-- Ensure RLS policies are applied 
GRANT ALL ON shipments TO authenticated;
GRANT ALL ON shipments TO anon; 