/*
  # Store Rating Platform Database Schema

  1. New Tables
    - `users`
      - `id` (uuid, primary key)
      - `name` (text, 20-60 chars)
      - `email` (text, unique)
      - `password` (text, hashed)
      - `address` (text, max 400 chars)
      - `role` (enum: admin, user, store_owner)
      - `created_at` (timestamp)
    
    - `stores`
      - `id` (uuid, primary key)
      - `name` (text)
      - `address` (text)
      - `owner_id` (uuid, FK to users.id)
      - `created_at` (timestamp)
    
    - `ratings`
      - `id` (uuid, primary key)
      - `user_id` (uuid, FK to users.id)
      - `store_id` (uuid, FK to stores.id)
      - `rating` (integer, 1-5)
      - `created_at` (timestamp)
      - Unique constraint on (user_id, store_id)

  2. Security
    - Enable RLS on all tables
    - Add role-based policies for each table
    - Admin can access all data
    - Users can only access their own data
    - Store owners can access their store's data

  3. Sample Data
    - Create predefined admin user
*/

-- Create custom role enum
CREATE TYPE user_role AS ENUM ('admin', 'user', 'store_owner');

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 20 AND 60),
  email text UNIQUE NOT NULL,
  password text NOT NULL,
  address text CHECK (char_length(address) <= 400),
  role user_role NOT NULL DEFAULT 'user',
  created_at timestamptz DEFAULT now()
);

-- Stores table
CREATE TABLE IF NOT EXISTS stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text,
  owner_id uuid REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Ratings table
CREATE TABLE IF NOT EXISTS ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, store_id)
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Admins can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Users can view own data"
  ON users FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can update own data"
  ON users FOR UPDATE
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Admins can insert users"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Allow user registration"
  ON users FOR INSERT
  TO anon
  WITH CHECK (role IN ('user', 'store_owner'));

-- Stores table policies
CREATE POLICY "Everyone can view stores"
  ON stores FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert stores"
  ON stores FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Store owners can view own store"
  ON stores FOR SELECT
  TO authenticated
  USING (owner_id = auth.uid());

-- Ratings table policies
CREATE POLICY "Users can view all ratings"
  ON ratings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own ratings"
  ON ratings FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own ratings"
  ON ratings FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid());

-- Create predefined admin user (password: Admin123!)
INSERT INTO users (name, email, password, address, role)
VALUES (
  'System Administrator User Account',
  'admin@system.com',
  '$2b$10$rQJ5K7sF8yL9nM3pO6qR2eH4xW1nZ7vC8dK2mF5gJ8hL6nP9qT3sU',
  '123 Admin Street, System City, SC 12345',
  'admin'
) ON CONFLICT (email) DO NOTHING;