
-- Thoughtloom schema (PostgreSQL) - DRAFT pending design review


-- 1. users ("user" is a reserved word, so the table is "users")
CREATE TABLE users (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name          VARCHAR(100)  NOT NULL,
    email         VARCHAR(255)  NOT NULL UNIQUE,
    password_hash VARCHAR(255),              -- NULL for Google-only users
    google_id     VARCHAR(255)  UNIQUE,      -- NULL for password-only users
    created_at    TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ   NOT NULL DEFAULT now(),
    CONSTRAINT users_has_login_method
        CHECK (password_hash IS NOT NULL OR google_id IS NOT NULL)
);

-- 2. thought
CREATE TABLE thought (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id        BIGINT      NOT NULL
                   REFERENCES users(id) ON DELETE CASCADE,
    raw_text       TEXT        NOT NULL,
    summary        TEXT,                      -- NULL until generated
    summary_status VARCHAR(20) NOT NULL DEFAULT 'pending',
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT thought_summary_status_valid
        CHECK (summary_status IN ('pending', 'done', 'failed'))
);

-- 3. bucket (parent_bucket_id makes it self-referencing; NULL = top-level)
CREATE TABLE bucket (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id          BIGINT       NOT NULL
                     REFERENCES users(id) ON DELETE CASCADE,
    parent_bucket_id BIGINT
                     REFERENCES bucket(id) ON DELETE CASCADE,
    name             VARCHAR(100) NOT NULL,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CONSTRAINT bucket_not_own_parent
        CHECK (parent_bucket_id IS NULL OR parent_bucket_id <> id)
);

-- Unique names per user and level. Two indexes are needed because
-- NULLs count as distinct in a normal unique constraint.
CREATE UNIQUE INDEX bucket_unique_name_top_level
    ON bucket (user_id, name) WHERE parent_bucket_id IS NULL;
CREATE UNIQUE INDEX bucket_unique_name_sub_level
    ON bucket (user_id, parent_bucket_id, name) WHERE parent_bucket_id IS NOT NULL;

-- 4. bucket_link (which thought is filed in which bucket, with its title)
CREATE TABLE bucket_link (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    thought_id BIGINT      NOT NULL
               REFERENCES thought(id) ON DELETE CASCADE,
    bucket_id  BIGINT      NOT NULL
               REFERENCES bucket(id)  ON DELETE CASCADE,
    title      VARCHAR(200),                  -- NULL until AI generates it
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT bucket_link_unique_pair UNIQUE (thought_id, bucket_id)
);


-- Indexes (for the queries the pages need)

CREATE INDEX idx_thought_user_id     ON thought (user_id);
CREATE INDEX idx_bucket_user_id      ON bucket (user_id);
CREATE INDEX idx_bucket_parent_id    ON bucket (parent_bucket_id);
CREATE INDEX idx_bucket_link_bucket  ON bucket_link (bucket_id);
-- (thought_id side is already covered by the unique pair)


-- One-level sub-bucket rule (MVP), enforced by a trigger

CREATE OR REPLACE FUNCTION enforce_one_level_buckets()
RETURNS TRIGGER AS $$
DECLARE
    parent_row bucket%ROWTYPE;
BEGIN
    IF NEW.parent_bucket_id IS NOT NULL THEN
        SELECT * INTO parent_row FROM bucket WHERE id = NEW.parent_bucket_id;

        IF parent_row.parent_bucket_id IS NOT NULL THEN
            RAISE EXCEPTION 'Sub-buckets cannot have their own sub-buckets (MVP limit)';
        END IF;

        IF parent_row.user_id <> NEW.user_id THEN
            RAISE EXCEPTION 'Parent bucket must belong to the same user';
        END IF;

        -- a bucket that already has children cannot become a sub-bucket
        IF TG_OP = 'UPDATE' AND EXISTS (
            SELECT 1 FROM bucket WHERE parent_bucket_id = NEW.id
        ) THEN
            RAISE EXCEPTION 'A bucket with sub-buckets cannot become a sub-bucket';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_bucket_one_level
    BEFORE INSERT OR UPDATE ON bucket
    FOR EACH ROW EXECUTE FUNCTION enforce_one_level_buckets();


-- Keep updated_at current on edits

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated   BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_thought_updated BEFORE UPDATE ON thought
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_bucket_updated  BEFORE UPDATE ON bucket
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();