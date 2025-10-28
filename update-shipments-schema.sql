-- Add price column to shipments table if it doesn't exist
ALTER TABLE shipments 
ADD COLUMN IF NOT EXISTS price DECIMAL(10, 2);

-- Add carrier column if it doesn't exist (for future use)
ALTER TABLE shipments
ADD COLUMN IF NOT EXISTS carrier TEXT;

-- Log the update
DO $$
BEGIN
    RAISE NOTICE 'Updated shipments table schema - added price and carrier columns if they did not exist';
END
$$; 