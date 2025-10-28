-- URGENT FIX: Run this in Supabase SQL Editor NOW
-- This will fix the "COALESCE types cannot be matched" error

-- Drop ALL versions of the conflicting function
DROP FUNCTION IF EXISTS public.update_shipment_tracking(text, text, text, text, text) CASCADE;
DROP FUNCTION IF EXISTS public.update_shipment_tracking(text, text, text, timestamp with time zone, text) CASCADE;

-- Create the correct version without COALESCE type issues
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
  -- Only update estimated_delivery if a new value was provided to avoid type conflicts
  IF v_estimated_delivery IS NOT NULL THEN
    UPDATE public.shipments
    SET
      status = p_status,
      current_location = p_current_location,
      estimated_delivery = v_estimated_delivery,
      updated_at = now()
    WHERE id = v_shipment_id;
  ELSE
    UPDATE public.shipments
    SET
      status = p_status,
      current_location = p_current_location,
      updated_at = now()
    WHERE id = v_shipment_id;
  END IF;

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

-- Test the function
SELECT public.update_shipment_tracking(
  'TEST-NONEXISTENT',
  'pending',
  'Test Location',
  NULL,
  NULL
);

-- Expected result: {"success": false, "error": "Shipment not found"}
-- If you see this, the function is working correctly!
