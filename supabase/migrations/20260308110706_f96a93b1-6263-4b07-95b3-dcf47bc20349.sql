
-- Create regions table
CREATE TABLE public.regions (
  region_id SERIAL PRIMARY KEY,
  region_name TEXT NOT NULL UNIQUE
);

-- Create products table
CREATE TABLE public.products (
  product_id SERIAL PRIMARY KEY,
  product_name TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL
);

-- Create customers table
CREATE TABLE public.customers (
  customer_id SERIAL PRIMARY KEY,
  customer_name TEXT NOT NULL,
  region_id INTEGER NOT NULL REFERENCES public.regions(region_id),
  signup_date DATE NOT NULL DEFAULT CURRENT_DATE
);

-- Create orders table
CREATE TABLE public.orders (
  order_id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES public.customers(customer_id),
  order_date DATE NOT NULL DEFAULT CURRENT_DATE,
  total_amount NUMERIC(10,2) NOT NULL DEFAULT 0
);

-- Create order_items table
CREATE TABLE public.order_items (
  order_item_id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES public.orders(order_id),
  product_id INTEGER NOT NULL REFERENCES public.products(product_id),
  quantity INTEGER NOT NULL DEFAULT 1,
  price NUMERIC(10,2) NOT NULL
);

-- Enable RLS on all tables (open demo - allow public read)
ALTER TABLE public.regions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Public read-only policies (open demo, no auth needed)
CREATE POLICY "Public read regions" ON public.regions FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read products" ON public.products FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read customers" ON public.customers FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read orders" ON public.orders FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public read order_items" ON public.order_items FOR SELECT TO anon, authenticated USING (true);

-- RPC: get_sales_by_period
CREATE OR REPLACE FUNCTION public.get_sales_by_period(
  p_start_date DATE DEFAULT NULL,
  p_end_date DATE DEFAULT NULL,
  p_group_by TEXT DEFAULT 'month'
)
RETURNS TABLE(period TEXT, total_revenue NUMERIC, total_orders BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    CASE p_group_by
      WHEN 'year' THEN to_char(o.order_date, 'YYYY')
      WHEN 'quarter' THEN to_char(o.order_date, 'YYYY-"Q"Q')
      ELSE to_char(o.order_date, 'YYYY-MM')
    END AS period,
    COALESCE(SUM(o.total_amount), 0) AS total_revenue,
    COUNT(*)::BIGINT AS total_orders
  FROM public.orders o
  WHERE (p_start_date IS NULL OR o.order_date >= p_start_date)
    AND (p_end_date IS NULL OR o.order_date <= p_end_date)
  GROUP BY 1
  ORDER BY 1;
END;
$$;

-- RPC: get_top_products
CREATE OR REPLACE FUNCTION public.get_top_products(
  p_limit INTEGER DEFAULT 5,
  p_metric TEXT DEFAULT 'revenue',
  p_start_date DATE DEFAULT NULL,
  p_end_date DATE DEFAULT NULL
)
RETURNS TABLE(product_name TEXT, category TEXT, metric_value NUMERIC)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.product_name,
    p.category,
    CASE p_metric
      WHEN 'quantity' THEN SUM(oi.quantity)::NUMERIC
      ELSE SUM(oi.quantity * oi.price)
    END AS metric_value
  FROM public.order_items oi
  JOIN public.products p ON p.product_id = oi.product_id
  JOIN public.orders o ON o.order_id = oi.order_id
  WHERE (p_start_date IS NULL OR o.order_date >= p_start_date)
    AND (p_end_date IS NULL OR o.order_date <= p_end_date)
  GROUP BY p.product_name, p.category
  ORDER BY metric_value DESC
  LIMIT p_limit;
END;
$$;

-- RPC: get_sales_by_region
CREATE OR REPLACE FUNCTION public.get_sales_by_region(
  p_start_date DATE DEFAULT NULL,
  p_end_date DATE DEFAULT NULL
)
RETURNS TABLE(region_name TEXT, total_revenue NUMERIC, total_orders BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    r.region_name,
    COALESCE(SUM(o.total_amount), 0) AS total_revenue,
    COUNT(o.order_id)::BIGINT AS total_orders
  FROM public.regions r
  LEFT JOIN public.customers c ON c.region_id = r.region_id
  LEFT JOIN public.orders o ON o.customer_id = c.customer_id
    AND (p_start_date IS NULL OR o.order_date >= p_start_date)
    AND (p_end_date IS NULL OR o.order_date <= p_end_date)
  GROUP BY r.region_name
  ORDER BY total_revenue DESC;
END;
$$;

-- RPC: get_revenue_comparison
CREATE OR REPLACE FUNCTION public.get_revenue_comparison(
  p_period_1_start DATE,
  p_period_1_end DATE,
  p_period_2_start DATE,
  p_period_2_end DATE
)
RETURNS TABLE(period_label TEXT, total_revenue NUMERIC, total_orders BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 'Period 1'::TEXT AS period_label,
    COALESCE(SUM(o.total_amount), 0), COUNT(*)::BIGINT
  FROM public.orders o
  WHERE o.order_date BETWEEN p_period_1_start AND p_period_1_end
  UNION ALL
  SELECT 'Period 2'::TEXT,
    COALESCE(SUM(o.total_amount), 0), COUNT(*)::BIGINT
  FROM public.orders o
  WHERE o.order_date BETWEEN p_period_2_start AND p_period_2_end;
END;
$$;

-- RPC: get_summary_stats
CREATE OR REPLACE FUNCTION public.get_summary_stats(
  p_start_date DATE DEFAULT NULL,
  p_end_date DATE DEFAULT NULL
)
RETURNS TABLE(total_revenue NUMERIC, total_orders BIGINT, average_order_value NUMERIC)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(SUM(o.total_amount), 0),
    COUNT(*)::BIGINT,
    COALESCE(AVG(o.total_amount), 0)
  FROM public.orders o
  WHERE (p_start_date IS NULL OR o.order_date >= p_start_date)
    AND (p_end_date IS NULL OR o.order_date <= p_end_date);
END;
$$;
