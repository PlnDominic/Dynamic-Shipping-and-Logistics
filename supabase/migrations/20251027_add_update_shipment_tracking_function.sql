-- Function: public.update_shipment_tracking
-- Description: Updates a shipment's tracking attributes and records a history entry.
-- This function runs with definer privileges so admins who are not Supabase-authenticated
-- can still perform updates through the admin dashboard.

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
      v_estimated_delivery := to_timestamp(p_estimated_delivery, 'YYYY-MM-DD');
    EXCEPTION
      WHEN others THEN
        RETURN jsonb_build_object(
          'success', false,
          'error', 'Invalid estimated delivery date format'
        );
    END;
  ELSE
    v_estimated_delivery := NULL;
  END IF;

  -- Update the shipment record
  UPDATE public.shipments
  SET
    status = p_status,
    current_location = p_current_location,
    estimated_delivery = v_estimated_delivery,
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
END;
$$;

-- Ensure anon and authenticated clients can execute the function
GRANT EXECUTE ON FUNCTION public.update_shipment_tracking(
  text,
  text,
  text,
  text,
  text
) TO anon, authenticated;
