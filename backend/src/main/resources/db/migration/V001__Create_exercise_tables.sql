-- Create exercise_types table
CREATE TABLE IF NOT EXISTS exercise_types (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL, -- strength, cardio, flexibility, sports
    muscle_groups TEXT, -- JSON array as string
    equipment_needed VARCHAR(255),
    difficulty_level VARCHAR(20), -- beginner, intermediate, advanced
    instructions TEXT,
    is_custom BOOLEAN DEFAULT 0, -- 0 for predefined, 1 for custom
    created_by INTEGER, -- user_id who created custom exercise
    created_at DATETIME NOT NULL DEFAULT (datetime('now')),
    updated_at DATETIME NOT NULL DEFAULT (datetime('now')),
    deleted INTEGER DEFAULT 0 -- logical delete field
);

-- Create exercise_sessions table
CREATE TABLE IF NOT EXISTS exercise_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name VARCHAR(255) NOT NULL,
    session_date DATETIME NOT NULL,
    duration_minutes INTEGER DEFAULT 0,
    location VARCHAR(255),
    notes TEXT,
    status VARCHAR(20) DEFAULT 'planned', -- planned, in_progress, completed, cancelled
    total_calories_burned INTEGER DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT (datetime('now')),
    updated_at DATETIME NOT NULL DEFAULT (datetime('now')),
    deleted INTEGER DEFAULT 0
);

-- Create exercise_logs table
CREATE TABLE IF NOT EXISTS exercise_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL,
    exercise_type_id INTEGER NOT NULL,
    order_in_session INTEGER NOT NULL,

    -- Strength training fields
    sets INTEGER,
    reps_per_set TEXT, -- JSON array as string for variable reps
    weight_kg TEXT, -- JSON array as string for variable weights
    rest_seconds INTEGER,

    -- Cardio fields
    duration_minutes INTEGER,
    distance_km REAL,
    calories_burned INTEGER,
    average_heart_rate INTEGER,
    max_heart_rate INTEGER,

    -- General fields
    notes TEXT,
    perceived_exertion INTEGER, -- 1-10 scale (RPE)
    completed BOOLEAN DEFAULT 0,

    created_at DATETIME NOT NULL DEFAULT (datetime('now')),
    updated_at DATETIME NOT NULL DEFAULT (datetime('now')),
    deleted INTEGER DEFAULT 0,

    FOREIGN KEY (session_id) REFERENCES exercise_sessions(id),
    FOREIGN KEY (exercise_type_id) REFERENCES exercise_types(id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_exercise_types_category ON exercise_types(category);
CREATE INDEX IF NOT EXISTS idx_exercise_types_is_custom ON exercise_types(is_custom);
CREATE INDEX IF NOT EXISTS idx_exercise_types_created_by ON exercise_types(created_by);
CREATE INDEX IF NOT EXISTS idx_exercise_types_name ON exercise_types(name);

CREATE INDEX IF NOT EXISTS idx_exercise_sessions_user_id ON exercise_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_exercise_sessions_status ON exercise_sessions(status);
CREATE INDEX IF NOT EXISTS idx_exercise_sessions_session_date ON exercise_sessions(session_date);
CREATE INDEX IF NOT EXISTS idx_exercise_sessions_user_date ON exercise_sessions(user_id, session_date);

CREATE INDEX IF NOT EXISTS idx_exercise_logs_session_id ON exercise_logs(session_id);
CREATE INDEX IF NOT EXISTS idx_exercise_logs_exercise_type_id ON exercise_logs(exercise_type_id);
CREATE INDEX IF NOT EXISTS idx_exercise_logs_order ON exercise_logs(session_id, order_in_session);
CREATE INDEX IF NOT EXISTS idx_exercise_logs_completed ON exercise_logs(completed);