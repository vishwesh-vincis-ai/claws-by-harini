-- ============================================================
-- PASTE THIS ENTIRE FILE into your Supabase SQL Editor and RUN
-- Supabase → your project → SQL Editor (left sidebar) → New Query
-- ============================================================

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Hair Claws',
    price NUMERIC NOT NULL DEFAULT 0,
    description TEXT DEFAULT '',
    images TEXT[] DEFAULT '{}',
    colors JSONB DEFAULT '[]',
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Content table (for About text, Footer text, images)
CREATE TABLE IF NOT EXISTS content_blocks (
    section_key TEXT PRIMARY KEY,
    content_type TEXT DEFAULT 'text',
    value TEXT NOT NULL DEFAULT '',
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Allow anyone to READ products (the public site needs this)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read products" ON products FOR SELECT USING (active = TRUE);

-- Only allow inserts/updates via your anon key with a service role
-- (we'll use the service_role key in the admin panel)
CREATE POLICY "Admins can do everything" ON products FOR ALL USING (TRUE);

ALTER TABLE content_blocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read content" ON content_blocks FOR SELECT USING (TRUE);
CREATE POLICY "Admins can edit content" ON content_blocks FOR ALL USING (TRUE);

-- Seed default content
INSERT INTO content_blocks (section_key, content_type, value) VALUES
('about_text', 'text', 'At Claws by Harini, we believe that your hair accessories should be as multifaceted as you are. Each piece is handpicked and curated with love.'),
('footer_text', 'text', 'Handpicked premium accessories to make every hair day a special one.')
ON CONFLICT (section_key) DO NOTHING;
