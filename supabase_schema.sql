/*
  SQL Schema for Nexus Card Game
  Run this in your Supabase SQL Editor
*/

-- Enable pgcrypto for password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Roles enum (Handled with DO block to avoid "already exists" error)
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('admin', 'guardian', 'user');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Ranks enum (Handled with DO block to avoid "already exists" error)
DO $$ BEGIN
    CREATE TYPE player_rank AS ENUM (
      'Wood 1', 'Wood 2', 'Wood 3',
      'Silver 1', 'Silver 2', 'Silver 3',
      'Jester 1', 'Jester 2', 'Jester 3',
      'Tarrot C', 'Tarrot B', 'Tarrot A', 'Tarrot S',
      'Joker D', 'Joker C', 'Joker B', 'Joker A', 'Joker S',
      'Ace'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  role user_role DEFAULT 'user',
  nexus_coins BIGINT DEFAULT 1000,
  rank player_rank DEFAULT 'Wood 1',
  rank_points INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  bio TEXT,
  avatar_url TEXT,
  avatar_border TEXT,
  profile_panel TEXT,
  is_banned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  last_online TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 4. Cards table
CREATE TABLE IF NOT EXISTS cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  rarity TEXT NOT NULL,
  type TEXT DEFAULT 'Cyber',
  power INTEGER NOT NULL,
  stats JSONB DEFAULT '{"hp": 0, "def": 0}'::jsonb,
  skills JSONB DEFAULT '[]'::jsonb,
  image_url TEXT,
  description TEXT,
  passive_ability TEXT,
  base_level INTEGER DEFAULT 1,
  is_event_card BOOLEAN DEFAULT false,
  combo_description TEXT
);

-- 5. User Inventory
CREATE TABLE IF NOT EXISTS user_cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  card_id UUID REFERENCES cards(id) ON DELETE CASCADE,
  level INTEGER DEFAULT 1,
  xp INTEGER DEFAULT 0,
  acquired_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 6. Events
CREATE TABLE IF NOT EXISTS events (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  banner_url TEXT,
  start_date TIMESTAMP WITH TIME ZONE,
  end_date TIMESTAMP WITH TIME ZONE,
  content_config JSONB, -- stores pack info, special cards, etc.
  is_active BOOLEAN DEFAULT TRUE
);

-- 7. Auctions (Lelang)
CREATE TABLE IF NOT EXISTS auctions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_id UUID REFERENCES profiles(id),
  card_instance_id UUID REFERENCES user_cards(id),
  start_price BIGINT NOT NULL,
  current_price BIGINT NOT NULL,
  highest_bidder_id UUID REFERENCES profiles(id),
  ends_at TIMESTAMP WITH TIME ZONE NOT NULL,
  is_completed BOOLEAN DEFAULT FALSE
);

-- 8. Trades
CREATE TABLE IF NOT EXISTS trades (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES profiles(id),
  receiver_id UUID REFERENCES profiles(id),
  sender_card_id UUID REFERENCES user_cards(id),
  receiver_card_id UUID REFERENCES user_cards(id),
  status TEXT DEFAULT 'pending', -- pending, accepted, rejected
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 9. Activity Logs
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 10. Messages (Friends & Support)
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES profiles(id),
  receiver_id UUID REFERENCES profiles(id),
  content TEXT NOT NULL,
  is_support BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 11. Deck Lineups
CREATE TABLE IF NOT EXISTS decks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT DEFAULT 'Main Deck',
  card_ids UUID[] DEFAULT '{}', -- Array of user_card IDs
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 12. Leaderboards
CREATE TABLE IF NOT EXISTS leaderboards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
  username TEXT,
  rank player_rank,
  rank_points INTEGER,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 13. Top Up Transactions
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  amount BIGINT NOT NULL,
  nexus_coins BIGINT NOT NULL,
  status TEXT DEFAULT 'completed', -- pending, completed, failed
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 14. Pack Types table
CREATE TABLE IF NOT EXISTS pack_types (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  price BIGINT NOT NULL,
  description TEXT,
  image_url TEXT,
  odds JSONB NOT NULL, -- e.g., {"Common": 0.7, "Rare": 0.2, "Epic": 0.08, "Legendary": 0.02}
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 15. Battles table for real-time turn-based gameplay
CREATE TABLE IF NOT EXISTS battles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player1_id UUID REFERENCES profiles(id),
  player2_id UUID REFERENCES profiles(id),
  player1_deck JSONB, -- Array of cards
  player2_deck JSONB, -- Array of cards
  player1_hp INTEGER DEFAULT 100,
  player2_hp INTEGER DEFAULT 100,
  current_turn UUID, -- ID of the player whose turn it is
  status TEXT DEFAULT 'searching', -- searching, active, finished
  winner_id UUID REFERENCES profiles(id),
  logs JSONB DEFAULT '[]',
  room_code TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- 16. Friends table
CREATE TABLE IF NOT EXISTS friends (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  friend_id UUID REFERENCES profiles(id),
  status TEXT DEFAULT 'pending', -- pending, accepted, blocked
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  UNIQUE(user_id, friend_id)
);

-- 17. Chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  message TEXT NOT NULL,
  type TEXT DEFAULT 'global', -- global, trade, support
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Enable Realtime for tables
DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE friends;
EXCEPTION WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE chat_messages;
EXCEPTION WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE battles;
EXCEPTION WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE transactions;
EXCEPTION WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE decks;
EXCEPTION WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE pack_types;
EXCEPTION WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE cards;
EXCEPTION WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE profiles;
EXCEPTION WHEN others THEN null; END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE activity_logs;
EXCEPTION WHEN others THEN null; END $$;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_cards_name_type ON cards (name, type);
CREATE INDEX IF NOT EXISTS idx_cards_rarity ON cards (rarity);

/*
  ===============================================================
  SEED DATA
  ===============================================================
*/

-- Seed Pack Types
INSERT INTO pack_types (name, price, description, odds) VALUES
('Standard Pack', 500, 'Basic cards for beginners', '{"Common": 0.75, "Rare": 0.2, "Epic": 0.04, "Legendary": 0.01}'),
('Nexus Elite', 2500, 'High chance for Epic and Legendary', '{"Common": 0.4, "Rare": 0.4, "Epic": 0.15, "Legendary": 0.05}'),
('Cyber Void', 5000, 'Exclusive Void and Cyber cards', '{"Common": 0.2, "Rare": 0.5, "Epic": 0.2, "Legendary": 0.1}')
ON CONFLICT DO NOTHING;

-- Seed Admin Account (Example)
INSERT INTO auth.users (
  id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, aud, role
) VALUES (
  'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d',
  'admin@nexus.com',
  crypt('adminpassword123', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"username":"NexusAdmin"}',
  now(),
  now(),
  'authenticated',
  'authenticated'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (
  id, username, role, nexus_coins, rank, rank_points, bio
) VALUES (
  'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d',
  'NexusAdmin',
  'admin',
  999999,
  'Ace',
  9999,
  'System Administrator of Nexus-OS'
) ON CONFLICT (id) DO NOTHING;
