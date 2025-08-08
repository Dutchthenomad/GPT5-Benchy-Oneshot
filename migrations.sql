-- migrations.sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS games (
    id VARCHAR(255) PRIMARY KEY,
    version VARCHAR(10),
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    final_tick_count INTEGER,
    peak_multiplier NUMERIC(20,10),
    average_multiplier NUMERIC(20,10),
    total_trades INTEGER,
    rugged BOOLEAN DEFAULT FALSE,
    server_seed TEXT,
    server_seed_hash TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE IF NOT EXISTS game_ticks (
    id BIGSERIAL PRIMARY KEY,
    game_id VARCHAR(255) REFERENCES games(id),
    tick_index INTEGER NOT NULL,
    price NUMERIC(20,10) NOT NULL,
    ts TIMESTAMP WITH TIME ZONE NOT NULL,
    UNIQUE(game_id, tick_index)
);

CREATE TABLE IF NOT EXISTS trades (
    id BIGSERIAL PRIMARY KEY,
    game_id VARCHAR(255) REFERENCES games(id),
    username VARCHAR(255) NOT NULL,
    trade_type VARCHAR(10) NOT NULL,
    quantity NUMERIC(20,10) NOT NULL,
    price NUMERIC(20,10) NOT NULL,
    coin_address VARCHAR(255),
    tick_index INTEGER,
    ts TIMESTAMP WITH TIME ZONE NOT NULL,
    is_practice BOOLEAN GENERATED ALWAYS AS (coin_address IS NOT NULL) STORED
);
CREATE INDEX IF NOT EXISTS idx_game_trades ON trades(game_id, ts);

CREATE TABLE IF NOT EXISTS candles (
    id BIGSERIAL PRIMARY KEY,
    game_id VARCHAR(255) REFERENCES games(id),
    candle_index INTEGER NOT NULL,
    open_price NUMERIC(20,10) NOT NULL,
    high_price NUMERIC(20,10) NOT NULL,
    low_price NUMERIC(20,10) NOT NULL,
    close_price NUMERIC(20,10) NOT NULL,
    start_tick INTEGER NOT NULL,
    end_tick INTEGER NOT NULL,
    ts TIMESTAMP WITH TIME ZONE NOT NULL,
    UNIQUE(game_id, candle_index)
);

CREATE TABLE IF NOT EXISTS events (
    id BIGSERIAL PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL,
    event_version VARCHAR(10) DEFAULT '1.0',
    game_id VARCHAR(255),
    ts TIMESTAMP WITH TIME ZONE NOT NULL,
    raw_data JSONB NOT NULL,
    processed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_event_type ON events(event_type);
CREATE INDEX IF NOT EXISTS idx_event_ts ON events(ts);

CREATE TABLE IF NOT EXISTS special_events (
    id BIGSERIAL PRIMARY KEY,
    event_category VARCHAR(50) NOT NULL,
    game_id VARCHAR(255) REFERENCES games(id),
    tick_index INTEGER,
    event_data JSONB NOT NULL,
    rarity_score NUMERIC(10,8),
    ts TIMESTAMP WITH TIME ZONE NOT NULL,
    notified BOOLEAN DEFAULT FALSE
);
CREATE INDEX IF NOT EXISTS idx_special_category ON special_events(event_category);

CREATE TABLE IF NOT EXISTS metrics (
    id BIGSERIAL PRIMARY KEY,
    metric_name VARCHAR(100) NOT NULL,
    game_id VARCHAR(255),
    tick_index INTEGER,
    metric_value NUMERIC(20,10),
    metric_metadata JSONB,
    ts TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_metrics_name ON metrics(metric_name, ts);

CREATE TABLE IF NOT EXISTS game_phases (
    id BIGSERIAL PRIMARY KEY,
    game_id VARCHAR(255) REFERENCES games(id),
    phase VARCHAR(50) NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    metadata JSONB
);

CREATE TABLE IF NOT EXISTS prng_verifications (
    id BIGSERIAL PRIMARY KEY,
    game_id VARCHAR(255) REFERENCES games(id),
    server_seed TEXT,
    expected_peak NUMERIC(20,10),
    actual_peak NUMERIC(20,10),
    match_result BOOLEAN,
    verification_time TIMESTAMP WITH TIME ZONE DEFAULT now()
);
