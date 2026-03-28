-- User administration
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Content blocks for website sections (Hero, About, etc.)
CREATE TABLE IF NOT EXISTS content_blocks (
    id SERIAL PRIMARY KEY,
    section_key VARCHAR(100) UNIQUE NOT NULL,
    content_type VARCHAR(20) NOT NULL, -- 'text' or 'image'
    value_draft TEXT,
    value_published TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Service/Product listings
CREATE TABLE IF NOT EXISTS listings (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    category TEXT,
    description TEXT,
    details TEXT,
    care_instructions TEXT,
    price DECIMAL(10, 2),
    stock INTEGER DEFAULT 0,
    colors TEXT[], -- Array of colors
    images TEXT[], -- Array of image URLs
    active BOOLEAN DEFAULT TRUE,
    status VARCHAR(20) DEFAULT 'draft', -- 'draft' or 'published'
    published_version JSONB, -- Stores published snapshot
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
