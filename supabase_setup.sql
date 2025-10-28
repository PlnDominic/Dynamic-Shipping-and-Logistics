-- USERS TABLE (extends the default Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  user_type TEXT DEFAULT 'customer' CHECK (user_type IN ('customer', 'admin'))
);

-- SHIPMENTS TABLE
CREATE TABLE IF NOT EXISTS public.shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  tracking_number TEXT UNIQUE NOT NULL,
  origin TEXT NOT NULL,
  destination TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'in_transit', 'delivered', 'cancelled')),
  current_location TEXT,
  carrier TEXT NOT NULL,
  weight DECIMAL(10, 2) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  estimated_delivery TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- SHIPMENT HISTORY (for tracking updates)
CREATE TABLE IF NOT EXISTS public.shipment_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID REFERENCES public.shipments(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  location TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  created_by UUID REFERENCES auth.users(id)
);

-- NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('alert', 'update', 'shipment', 'customer', 'system')),
  recipient_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- ADMIN SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.admin_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  notification_preferences JSONB DEFAULT '{"email": true, "push": false, "sms": false}',
  appearance_settings JSONB DEFAULT '{"theme": "system", "language": "en", "timezone": "UTC", "date_format": "MM/DD/YYYY"}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- View for analytics data (aggregate shipment data)
CREATE OR REPLACE VIEW public.shipment_analytics AS
SELECT
  date_trunc('day', created_at) AS date,
  COUNT(*) AS total_shipments,
  COUNT(*) FILTER (WHERE status = 'delivered') AS delivered_shipments,
  COUNT(*) FILTER (WHERE status = 'pending') AS pending_shipments,
  SUM(price) AS total_revenue
FROM
  public.shipments
GROUP BY
  date_trunc('day', created_at)
ORDER BY
  date_trunc('day', created_at);

-- Create a function to get new customers over time
CREATE OR REPLACE FUNCTION public.get_new_customers_by_period(
  period_type TEXT DEFAULT 'day'
)
RETURNS TABLE (
  period TIMESTAMP WITH TIME ZONE,
  new_customers BIGINT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    date_trunc(period_type, created_at) AS period,
    COUNT(*) AS new_customers
  FROM
    auth.users
  WHERE
    id IN (SELECT id FROM public.user_profiles WHERE user_type = 'customer')
  GROUP BY
    date_trunc(period_type, created_at)
  ORDER BY
    period;
END;
$$;

-- TRIGGER for updating the 'updated_at' field
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers to tables
CREATE TRIGGER set_user_profiles_updated_at
BEFORE UPDATE ON public.user_profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_shipments_updated_at
BEFORE UPDATE ON public.shipments
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_admin_settings_updated_at
BEFORE UPDATE ON public.admin_settings
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Automatically create system notification when shipment status changes
CREATE OR REPLACE FUNCTION create_shipment_status_notification()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS NULL OR OLD.status <> NEW.status THEN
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
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER shipment_status_change_notification
AFTER UPDATE ON public.shipments
FOR EACH ROW
EXECUTE FUNCTION create_shipment_status_notification();

-- RLS POLICIES

-- Enable RLS on all tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipment_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;

-- User Profiles Policies
-- Admins can read all profiles
CREATE POLICY "Admins can read all profiles"
ON public.user_profiles
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND user_type = 'admin'
  )
);

-- Users can read their own profile
CREATE POLICY "Users can read own profile"
ON public.user_profiles
FOR SELECT
USING (id = auth.uid());

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
ON public.user_profiles
FOR UPDATE
USING (id = auth.uid());

-- Shipments Policies
-- Admins can read all shipments
CREATE POLICY "Admins can read all shipments"
ON public.shipments
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND user_type = 'admin'
  )
);

-- Admins can update all shipments
CREATE POLICY "Admins can update all shipments"
ON public.shipments
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND user_type = 'admin'
  )
);

-- Customers can read their own shipments
CREATE POLICY "Customers can read own shipments"
ON public.shipments
FOR SELECT
USING (customer_id = auth.uid());

-- Customers can insert their own shipments
CREATE POLICY "Customers can insert own shipments"
ON public.shipments
FOR INSERT
WITH CHECK (customer_id = auth.uid());

-- Shipment History Policies
-- Admins can read all shipment history
CREATE POLICY "Admins can read all shipment history"
ON public.shipment_history
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND user_type = 'admin'
  )
);

-- Admins can insert shipment history
CREATE POLICY "Admins can insert shipment history"
ON public.shipment_history
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND user_type = 'admin'
  )
);

-- Customers can read shipment history for their shipments
CREATE POLICY "Customers can read own shipment history"
ON public.shipment_history
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.shipments
    WHERE shipments.id = shipment_history.shipment_id
    AND shipments.customer_id = auth.uid()
  )
);

-- Notifications Policies
-- Admins can read all notifications
CREATE POLICY "Admins can read all notifications"
ON public.notifications
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND user_type = 'admin'
  )
);

-- Admins can update all notifications
CREATE POLICY "Admins can update all notifications"
ON public.notifications
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND user_type = 'admin'
  )
);

-- Admins can insert notifications
CREATE POLICY "Admins can insert notifications"
ON public.notifications
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND user_type = 'admin'
  )
);

-- Users can read their own notifications
CREATE POLICY "Users can read own notifications"
ON public.notifications
FOR SELECT
USING (recipient_id = auth.uid());

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update own notifications"
ON public.notifications
FOR UPDATE
USING (recipient_id = auth.uid());

-- Admin Settings Policies
-- Admins can manage their own settings
CREATE POLICY "Admins can manage own settings"
ON public.admin_settings
FOR ALL
USING (admin_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX idx_shipments_customer_id ON public.shipments(customer_id);
CREATE INDEX idx_shipments_tracking_number ON public.shipments(tracking_number);
CREATE INDEX idx_shipments_status ON public.shipments(status);
CREATE INDEX idx_shipment_history_shipment_id ON public.shipment_history(shipment_id);
CREATE INDEX idx_notifications_recipient_id ON public.notifications(recipient_id);
CREATE INDEX idx_notifications_is_read ON public.notifications(is_read);

-- Create admin user function (to be called from your application)
CREATE OR REPLACE FUNCTION create_admin_user(
  email TEXT,
  password TEXT,
  name TEXT
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_user_id UUID;
BEGIN
  -- Insert user into auth.users (this is a simplified version; in production, use proper auth methods)
  INSERT INTO auth.users (email, encrypted_password, email_confirmed_at, raw_app_meta_data)
  VALUES (
    email,
    -- This is not the actual encryption method used by Supabase, in production use proper auth methods
    crypt(password, gen_salt('bf')),
    now(),
    '{"provider": "email", "providers": ["email"]}'::JSONB
  )
  RETURNING id INTO new_user_id;
  
  -- Create admin profile
  INSERT INTO public.user_profiles (id, name, email, user_type)
  VALUES (new_user_id, name, email, 'admin');
  
  -- Create default admin settings
  INSERT INTO public.admin_settings (admin_id)
  VALUES (new_user_id);
  
  RETURN new_user_id;
END;
$$; 