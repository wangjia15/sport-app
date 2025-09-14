-- Migration to create exercise_templates table for workout templates

CREATE TABLE IF NOT EXISTS exercise_templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL DEFAULT 'mixed',
    duration_minutes INTEGER,
    difficulty_level VARCHAR(20) NOT NULL DEFAULT 'intermediate',
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    exercise_data TEXT NOT NULL, -- JSON string containing exercise template data
    tags VARCHAR(500), -- JSON array for template categorization
    used_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted INTEGER NOT NULL DEFAULT 0
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_exercise_templates_user_id ON exercise_templates(user_id);
CREATE INDEX IF NOT EXISTS idx_exercise_templates_category ON exercise_templates(category);
CREATE INDEX IF NOT EXISTS idx_exercise_templates_difficulty ON exercise_templates(difficulty_level);
CREATE INDEX IF NOT EXISTS idx_exercise_templates_public ON exercise_templates(is_public);
CREATE INDEX IF NOT EXISTS idx_exercise_templates_used_count ON exercise_templates(used_count);
CREATE INDEX IF NOT EXISTS idx_exercise_templates_deleted ON exercise_templates(deleted);
CREATE INDEX IF NOT EXISTS idx_exercise_templates_created_at ON exercise_templates(created_at);
CREATE INDEX IF NOT EXISTS idx_exercise_templates_updated_at ON exercise_templates(updated_at);

-- Composite indexes for common query patterns
CREATE INDEX IF NOT EXISTS idx_exercise_templates_user_public ON exercise_templates(user_id, is_public, deleted);
CREATE INDEX IF NOT EXISTS idx_exercise_templates_category_user ON exercise_templates(category, user_id, deleted);
CREATE INDEX IF NOT EXISTS idx_exercise_templates_difficulty_user ON exercise_templates(difficulty_level, user_id, deleted);