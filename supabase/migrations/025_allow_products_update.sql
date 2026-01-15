-- Allow anonymous users to update product prices
-- This is needed for price crawling scripts

-- Drop existing update policy if exists
DROP POLICY IF EXISTS "Allow price updates" ON products;

-- Create new policy to allow updates on price-related fields
CREATE POLICY "Allow price updates" ON products
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Also ensure select is allowed
DROP POLICY IF EXISTS "Allow public read access" ON products;

CREATE POLICY "Allow public read access" ON products
  FOR SELECT
  USING (true);
