# Manual Migration Required

## Issue
The database has conflicting RPC function overloads causing: 
"Could not choose the best candidate function" error

## Solution
**URGENT**: You MUST run this SQL in your Supabase SQL Editor NOW to fix the tracking update errors.

## Quick Fix (Use this file)
The easiest way is to use the `apply-migration-directly.sql` file which includes the fix AND a test query.

OR follow the steps below:

### Step 1: Open Supabase Dashboard
1. Go to https://supabase.com/dashboard
2. Select your project
3. Click "SQL Editor" in the left sidebar
4. Click "New Query"

### Step 2: Paste and Run This SQL

```sql
-- Drop any existing versions of the update_shipment_tracking function
DROP FUNCTION IF EXISTS public.update_shipment_tracking(text, text, text, text, text);
DROP FUNCTION IF EXISTS public.update_shipment_tracking(text, text, text, timestamp with time zone, text);

-- Create the definitive version with proper parameter types
CREATE OR REPLACE FUNCTION public.update_shipment_tracking(
  p_tracking_number text,
  p_status text,
  p_current_location text,
  p_estimated_delivery text DEFAULT NULL,
  p_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_shipment_id uuid;
  v_estimated_delivery timestamptz;
BEGIN
  -- Locate the shipment by tracking number
  SELECT id
    INTO v_shipment_id
  FROM public.shipments
  WHERE tracking_number = p_tracking_number
  LIMIT 1;

  IF v_shipment_id IS NULL THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Shipment not found'
    );
  END IF;

  -- Parse the estimated delivery date when provided
  IF COALESCE(trim(p_estimated_delivery), '') <> '' THEN
    BEGIN
      -- Try multiple date formats
      BEGIN
        v_estimated_delivery := p_estimated_delivery::timestamptz;
      EXCEPTION
        WHEN others THEN
          BEGIN
            v_estimated_delivery := to_timestamp(p_estimated_delivery, 'YYYY-MM-DD')::timestamptz;
          EXCEPTION
            WHEN others THEN
              RETURN jsonb_build_object(
                'success', false,
                'error', 'Invalid estimated delivery date format. Use YYYY-MM-DD or ISO 8601 format.'
              );
          END;
      END;
    END;
  ELSE
    v_estimated_delivery := NULL;
  END IF;

  -- Update the shipment record
  UPDATE public.shipments
  SET
    status = p_status,
    current_location = p_current_location,
    estimated_delivery = COALESCE(v_estimated_delivery, estimated_delivery),
    updated_at = now()
  WHERE id = v_shipment_id;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', 'Failed to update shipment'
    );
  END IF;

  -- Record the update in shipment history
  INSERT INTO public.shipment_history (
    shipment_id,
    status,
    location,
    notes,
    created_at,
    created_by
  )
  VALUES (
    v_shipment_id,
    p_status,
    p_current_location,
    COALESCE(NULLIF(trim(p_notes), ''), 'Status updated via admin dashboard'),
    now(),
    NULL
  );

  RETURN jsonb_build_object(
    'success', true,
    'shipment_id', v_shipment_id
  );
EXCEPTION
  WHEN others THEN
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION public.update_shipment_tracking(text, text, text, text, text) TO anon, authenticated, service_role;

-- Comment on the function
COMMENT ON FUNCTION public.update_shipment_tracking IS 'Updates shipment tracking information and records history. Runs with SECURITY DEFINER to bypass RLS.';
```

### Step 3: Verify
Click "Run" button at the bottom right. You should see "Success. No rows returned."

### Step 4: Test
Run this test query to verify the function works:

```sql
SELECT public.update_shipment_tracking(
  'NONEXISTENT-TEST',
  'pending',
  'Test Location',
  NULL,
  NULL
);
```

Expected result: `{"success": false, "error": "Shipment not found"}`

If you see this, the function is working correctly!

## Alternative: Quick Test Without Migration

If you want to test immediately without fixing the RPC function, you can:

1. Deploy the current code (which has fallback logic)
2. The tracking page will now auto-populate current_location from origin
3. Status updates should work with the workaround in place

The RPC fix is still recommended for proper functionality.
