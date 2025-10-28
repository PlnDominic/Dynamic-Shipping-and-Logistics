-- Create a function to insert a notification when a new contact message is received
CREATE OR REPLACE FUNCTION create_contact_message_notification()
RETURNS TRIGGER AS $$
DECLARE
    admin_ids UUID[];
BEGIN
    -- Get all admin user IDs
    SELECT array_agg(id) INTO admin_ids
    FROM public.user_profiles
    WHERE user_type = 'admin';
    
    -- For each admin, create a notification
    IF array_length(admin_ids, 1) > 0 THEN
        FOR i IN 1..array_length(admin_ids, 1) LOOP
            INSERT INTO public.notifications (
                title,
                message,
                type,
                recipient_id,
                is_read
            ) VALUES (
                'New Contact Form Message',
                'From: ' || NEW.first_name || ' ' || NEW.last_name || ' (' || NEW.email || ') - Subject: ' || NEW.subject,
                'customer',
                admin_ids[i],
                false
            );
        END LOOP;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to execute the function when a new contact message is inserted
DROP TRIGGER IF EXISTS contact_message_notification_trigger ON public.contact_messages;

CREATE TRIGGER contact_message_notification_trigger
AFTER INSERT ON public.contact_messages
FOR EACH ROW
EXECUTE FUNCTION create_contact_message_notification(); 