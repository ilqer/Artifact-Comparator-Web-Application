-- V3__add_scoring_configuration.sql
-- Migration script for UC4-2: Scoring, Time Limits, and Passing Thresholds

-- Add scoring configuration columns to questionnaires table
ALTER TABLE questionnaires ADD COLUMN IF NOT EXISTS passing_threshold DECIMAL(5,2);
ALTER TABLE questionnaires ADD COLUMN IF NOT EXISTS time_limit_minutes INTEGER;
ALTER TABLE questionnaires ADD COLUMN IF NOT EXISTS total_points INTEGER;
ALTER TABLE questionnaires ADD COLUMN IF NOT EXISTS show_correct_answers BOOLEAN DEFAULT TRUE;
ALTER TABLE questionnaires ADD COLUMN IF NOT EXISTS randomize_questions BOOLEAN DEFAULT FALSE;
ALTER TABLE questionnaires ADD COLUMN IF NOT EXISTS randomize_options BOOLEAN DEFAULT FALSE;
ALTER TABLE questionnaires ADD COLUMN IF NOT EXISTS allow_review BOOLEAN DEFAULT TRUE;
ALTER TABLE questionnaires ADD COLUMN IF NOT EXISTS grading_method VARCHAR(50) DEFAULT 'AUTOMATIC';

-- Add check constraints
ALTER TABLE questionnaires ADD CONSTRAINT chk_passing_threshold 
    CHECK (passing_threshold IS NULL OR (passing_threshold >= 0 AND passing_threshold <= 100));

ALTER TABLE questionnaires ADD CONSTRAINT chk_time_limit 
    CHECK (time_limit_minutes IS NULL OR time_limit_minutes > 0);

ALTER TABLE questionnaires ADD CONSTRAINT chk_grading_method 
    CHECK (grading_method IN ('AUTOMATIC', 'MANUAL', 'PARTIAL_CREDIT'));

-- Create index for grading method queries
CREATE INDEX IF NOT EXISTS idx_questionnaires_grading_method ON questionnaires(grading_method);

-- Add comments
COMMENT ON COLUMN questionnaires.passing_threshold IS 'Passing percentage (0-100), NULL means no threshold';
COMMENT ON COLUMN questionnaires.time_limit_minutes IS 'Time limit in minutes, NULL means no limit';
COMMENT ON COLUMN questionnaires.total_points IS 'Total points from all questions';
COMMENT ON COLUMN questionnaires.show_correct_answers IS 'Show correct answers to participants after submission';
COMMENT ON COLUMN questionnaires.randomize_questions IS 'Randomize question order for each participant';
COMMENT ON COLUMN questionnaires.randomize_options IS 'Randomize option order for MCQ questions';
COMMENT ON COLUMN questionnaires.allow_review IS 'Allow participants to review answers before submission';
COMMENT ON COLUMN questionnaires.grading_method IS 'Method for grading: AUTOMATIC, MANUAL, or PARTIAL_CREDIT';

