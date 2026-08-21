-- ═══════════════════════════════════════════════════════════════════════════
-- ONEHP — Full Database Migration
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── Helper: updated_at trigger function ────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ─── Helper: Level calculation from total XP ────────────────────────────────
-- XP required for level N → N+1 = 500 + ((N - 1) × 250)
-- This mirrors src/lib/game/levels.ts exactly.

CREATE OR REPLACE FUNCTION calculate_level_from_total_xp(p_total_xp BIGINT)
RETURNS TABLE(level INT, current_xp INT, xp_for_next_level INT) AS $$
DECLARE
  v_level INT := 1;
  v_remaining BIGINT := p_total_xp;
  v_required INT;
BEGIN
  LOOP
    v_required := 500 + ((v_level - 1) * 250);
    IF v_remaining < v_required THEN
      RETURN QUERY SELECT v_level, v_remaining::INT, v_required;
      RETURN;
    END IF;
    v_remaining := v_remaining - v_required;
    v_level := v_level + 1;
  END LOOP;
END;
$$ LANGUAGE plpgsql IMMUTABLE;


-- ═══════════════════════════════════════════════════════════════════════════
-- TABLES
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── profiles ───────────────────────────────────────────────────────────────

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  level INT NOT NULL DEFAULT 1,
  current_xp INT NOT NULL DEFAULT 0,
  total_xp BIGINT NOT NULL DEFAULT 0,
  game_mode TEXT NOT NULL DEFAULT 'NORMAL' CHECK (game_mode IN ('NORMAL', 'HARD', 'NIGHTMARE')),
  current_streak INT NOT NULL DEFAULT 0,
  missions_completed INT NOT NULL DEFAULT 0,
  onboarding_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ─── objectives ─────────────────────────────────────────────────────────────

CREATE TABLE objectives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  target_type TEXT NOT NULL DEFAULT 'CUSTOM' CHECK (target_type IN ('CUSTOM', 'COUNT', 'NUMERIC', 'DURATION')),
  current_value NUMERIC NOT NULL DEFAULT 0,
  target_value NUMERIC,
  unit TEXT,
  deadline DATE,
  run_type TEXT NOT NULL DEFAULT 'SOLO' CHECK (run_type IN ('SOLO', 'GAME_MASTER')),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED', 'ABANDONED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER objectives_updated_at
  BEFORE UPDATE ON objectives
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_objectives_user_id ON objectives(user_id);
CREATE INDEX idx_objectives_status ON objectives(user_id, status);

-- ─── checkpoints ────────────────────────────────────────────────────────────

CREATE TABLE checkpoints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  objective_id UUID NOT NULL REFERENCES objectives(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  position INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER checkpoints_updated_at
  BEFORE UPDATE ON checkpoints
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_checkpoints_objective ON checkpoints(objective_id);
CREATE INDEX idx_checkpoints_user ON checkpoints(user_id);

-- ─── quests ─────────────────────────────────────────────────────────────────

CREATE TABLE quests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  checkpoint_id UUID NOT NULL REFERENCES checkpoints(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  position INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER quests_updated_at
  BEFORE UPDATE ON quests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_quests_checkpoint ON quests(checkpoint_id);
CREATE INDEX idx_quests_user ON quests(user_id);

-- ─── missions ───────────────────────────────────────────────────────────────

CREATE TABLE missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quest_id UUID NOT NULL REFERENCES quests(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  difficulty TEXT NOT NULL DEFAULT 'MEDIUM' CHECK (difficulty IN ('EASY', 'MEDIUM', 'HARD', 'EXTREME')),
  position INT NOT NULL DEFAULT 0,
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED')),
  completed_at TIMESTAMPTZ,
  xp_awarded INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER missions_updated_at
  BEFORE UPDATE ON missions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX idx_missions_quest ON missions(quest_id);
CREATE INDEX idx_missions_user ON missions(user_id);
CREATE INDEX idx_missions_due_date ON missions(user_id, due_date) WHERE status = 'ACTIVE';

-- ─── game_events ────────────────────────────────────────────────────────────

CREATE TABLE game_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  related_entity_type TEXT,
  related_entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_game_events_user ON game_events(user_id);
CREATE INDEX idx_game_events_created ON game_events(user_id, created_at DESC);


-- ═══════════════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ═══════════════════════════════════════════════════════════════════════════

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE objectives ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkpoints ENABLE ROW LEVEL SECURITY;
ALTER TABLE quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_events ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- objectives
CREATE POLICY "Users can view own objectives" ON objectives FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own objectives" ON objectives FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own objectives" ON objectives FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own objectives" ON objectives FOR DELETE USING (auth.uid() = user_id);

-- checkpoints
CREATE POLICY "Users can view own checkpoints" ON checkpoints FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own checkpoints" ON checkpoints FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own checkpoints" ON checkpoints FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own checkpoints" ON checkpoints FOR DELETE USING (auth.uid() = user_id);

-- quests
CREATE POLICY "Users can view own quests" ON quests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own quests" ON quests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own quests" ON quests FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own quests" ON quests FOR DELETE USING (auth.uid() = user_id);

-- missions
CREATE POLICY "Users can view own missions" ON missions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own missions" ON missions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own missions" ON missions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own missions" ON missions FOR DELETE USING (auth.uid() = user_id);

-- game_events
CREATE POLICY "Users can view own events" ON game_events FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own events" ON game_events FOR INSERT WITH CHECK (auth.uid() = user_id);


-- ═══════════════════════════════════════════════════════════════════════════
-- TRIGGERS & FUNCTIONS
-- ═══════════════════════════════════════════════════════════════════════════

-- ─── Auto-create minimal profile on signup ──────────────────────────────────

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();


-- ═══════════════════════════════════════════════════════════════════════════
-- ATOMIC MISSION COMPLETION RPC
-- ═══════════════════════════════════════════════════════════════════════════
-- This function executes atomically within a single transaction.
-- It prevents duplicate XP even under concurrent requests by checking
-- mission status before awarding.

CREATE OR REPLACE FUNCTION complete_mission(p_mission_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_mission RECORD;
  v_profile RECORD;
  v_base_xp INT;
  v_multiplier NUMERIC;
  v_xp_awarded INT;
  v_new_total_xp BIGINT;
  v_level_info RECORD;
  v_old_level INT;
  v_result JSONB;
BEGIN
  -- 1. Lock and fetch the mission (FOR UPDATE prevents concurrent completion)
  SELECT * INTO v_mission
  FROM missions
  WHERE id = p_mission_id AND user_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Mission not found');
  END IF;

  -- 2. Prevent duplicate completion
  IF v_mission.status = 'COMPLETED' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Mission already completed');
  END IF;

  -- 3. Fetch and lock the player profile
  SELECT * INTO v_profile
  FROM profiles
  WHERE id = auth.uid()
  FOR UPDATE;

  -- 4. Calculate XP
  v_base_xp := CASE v_mission.difficulty
    WHEN 'EASY' THEN 25
    WHEN 'MEDIUM' THEN 50
    WHEN 'HARD' THEN 100
    WHEN 'EXTREME' THEN 200
    ELSE 50
  END;

  v_multiplier := CASE v_profile.game_mode
    WHEN 'NORMAL' THEN 1.0
    WHEN 'HARD' THEN 1.5
    WHEN 'NIGHTMARE' THEN 2.0
    ELSE 1.0
  END;

  v_xp_awarded := FLOOR(v_base_xp * v_multiplier);
  v_new_total_xp := v_profile.total_xp + v_xp_awarded;
  v_old_level := v_profile.level;

  -- 5. Calculate new level from total XP
  SELECT * INTO v_level_info FROM calculate_level_from_total_xp(v_new_total_xp);

  -- 6. Mark mission as completed
  UPDATE missions
  SET status = 'COMPLETED',
      completed_at = NOW(),
      xp_awarded = v_xp_awarded
  WHERE id = p_mission_id;

  -- 7. Update player profile atomically
  UPDATE profiles
  SET total_xp = v_new_total_xp,
      level = v_level_info.level,
      current_xp = v_level_info.current_xp,
      missions_completed = missions_completed + 1
  WHERE id = auth.uid();

  -- 8. Create MISSION_COMPLETED event
  INSERT INTO game_events (user_id, event_type, related_entity_type, related_entity_id, metadata)
  VALUES (
    auth.uid(),
    'MISSION_COMPLETED',
    'mission',
    p_mission_id,
    jsonb_build_object(
      'mission_title', v_mission.title,
      'difficulty', v_mission.difficulty,
      'xp_awarded', v_xp_awarded
    )
  );

  -- 9. Create XP_EARNED event
  INSERT INTO game_events (user_id, event_type, related_entity_type, related_entity_id, metadata)
  VALUES (
    auth.uid(),
    'XP_EARNED',
    'mission',
    p_mission_id,
    jsonb_build_object('xp', v_xp_awarded, 'source', 'mission_completion')
  );

  -- 10. Create LEVEL_UP event if leveled up
  IF v_level_info.level > v_old_level THEN
    INSERT INTO game_events (user_id, event_type, related_entity_type, related_entity_id, metadata)
    VALUES (
      auth.uid(),
      'LEVEL_UP',
      'profile',
      auth.uid(),
      jsonb_build_object(
        'old_level', v_old_level,
        'new_level', v_level_info.level,
        'total_xp', v_new_total_xp
      )
    );
  END IF;

  -- 11. Build result
  v_result := jsonb_build_object(
    'success', true,
    'xp_awarded', v_xp_awarded,
    'new_total_xp', v_new_total_xp,
    'new_level', v_level_info.level,
    'new_current_xp', v_level_info.current_xp,
    'xp_for_next_level', v_level_info.xp_for_next_level,
    'leveled_up', v_level_info.level > v_old_level,
    'old_level', v_old_level
  );

  RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- ═══════════════════════════════════════════════════════════════════════════
-- ATOMIC MISSION UNCOMPLETION RPC
-- ═══════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION uncomplete_mission(p_mission_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_mission RECORD;
  v_profile RECORD;
  v_xp_to_remove INT;
  v_new_total_xp BIGINT;
  v_level_info RECORD;
BEGIN
  -- 1. Lock and fetch the mission
  SELECT * INTO v_mission
  FROM missions
  WHERE id = p_mission_id AND user_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Mission not found');
  END IF;

  -- 2. Must be completed to uncomplete
  IF v_mission.status != 'COMPLETED' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Mission is not completed');
  END IF;

  v_xp_to_remove := COALESCE(v_mission.xp_awarded, 0);

  -- 3. Fetch and lock the player profile
  SELECT * INTO v_profile
  FROM profiles
  WHERE id = auth.uid()
  FOR UPDATE;

  -- 4. Calculate new total XP (never go below 0)
  v_new_total_xp := GREATEST(0, v_profile.total_xp - v_xp_to_remove);

  -- 5. Calculate new level from total XP
  SELECT * INTO v_level_info FROM calculate_level_from_total_xp(v_new_total_xp);

  -- 6. Unmark mission
  UPDATE missions
  SET status = 'ACTIVE',
      completed_at = NULL,
      xp_awarded = NULL
  WHERE id = p_mission_id;

  -- 7. Update player profile
  UPDATE profiles
  SET total_xp = v_new_total_xp,
      level = v_level_info.level,
      current_xp = v_level_info.current_xp,
      missions_completed = GREATEST(0, missions_completed - 1)
  WHERE id = auth.uid();

  -- 8. Create event
  INSERT INTO game_events (user_id, event_type, related_entity_type, related_entity_id, metadata)
  VALUES (
    auth.uid(),
    'MISSION_UNCOMPLETED',
    'mission',
    p_mission_id,
    jsonb_build_object(
      'mission_title', v_mission.title,
      'xp_removed', v_xp_to_remove
    )
  );

  RETURN jsonb_build_object(
    'success', true,
    'xp_removed', v_xp_to_remove,
    'new_total_xp', v_new_total_xp,
    'new_level', v_level_info.level,
    'new_current_xp', v_level_info.current_xp
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
