-- First, drop the existing trigger if it exists
DROP TRIGGER IF EXISTS shipment_status_change_notification ON public.shipments;

-- Then, drop the existing function
DROP FUNCTION IF EXISTS create_shipment_status_notification();

-- Create a new improved function that will send notifications to both customer and admins
CREATE OR REPLACE FUNCTION create_shipment_status_notification()
RETURNS TRIGGER AS $$
DECLARE
  admin_ids UUID[];
BEGIN
  -- Only proceed if status has changed
  IF OLD.status IS NULL OR OLD.status <> NEW.status THEN
    -- Create notification for the customer
    INSERT INTO public.notifications (
      title,
      message,
      type,
      recipient_id,
      is_read
    ) VALUES (
      'Shipment Status Updated',
      'Shipment #' || NEW.tracking_number || ' status changed to ' || NEW.status,
      'shipment',
      NEW.customer_id,
      false
    );
    
    -- Get all admin IDs
    SELECT ARRAY(
      SELECT id FROM public.user_profiles WHERE user_type = 'admin'
    ) INTO admin_ids;
    
    -- If admin users exist, create notifications for them
    IF array_length(admin_ids, 1) > 0 THEN
      -- For each admin, create a notification
      FOREACH admin_id IN ARRAY admin_ids LOOP
        INSERT INTO public.notifications (
          title,
          message,
          type,
          recipient_id,
          is_read
        ) VALUES (
          '[ADMIN] Shipment Status Updated',
          'Customer shipment #' || NEW.tracking_number || ' status changed to ' || NEW.status || ' (Customer ID: ' || NEW.customer_id || ')',
          'shipment',
          admin_id,
          false
        );
      END LOOP;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add the trigger back
CREATE TRIGGER shipment_status_change_notification
AFTER UPDATE ON public.shipments
FOR EACH ROW
EXECUTE FUNCTION create_shipment_status_notification(); 