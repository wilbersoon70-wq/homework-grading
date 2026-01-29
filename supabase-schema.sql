-- 创建作业批次表
CREATE TABLE homework_batches (
  id TEXT PRIMARY KEY,
  total_files INTEGER NOT NULL,
  completed_files INTEGER DEFAULT 0,
  processing_files INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending', -- pending, processing, completed, error
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建作业文件表
CREATE TABLE homework_files (
  id TEXT PRIMARY KEY,
  batch_id TEXT REFERENCES homework_batches(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  size INTEGER NOT NULL,
  type TEXT NOT NULL,
  url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, processing, completed, error
  result JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建作业报告表
CREATE TABLE homework_reports (
  id SERIAL PRIMARY KEY,
  batch_id TEXT REFERENCES homework_batches(id) ON DELETE CASCADE,
  total_files INTEGER NOT NULL,
  completed_files INTEGER NOT NULL,
  accuracy_rate DECIMAL(5,2) NOT NULL,
  error_rate DECIMAL(5,2) NOT NULL,
  error_questions JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX idx_homework_files_batch_id ON homework_files(batch_id);
CREATE INDEX idx_homework_reports_batch_id ON homework_reports(batch_id);

-- 创建Storage bucket (在Supabase Dashboard中手动创建)
-- Bucket name: homework-files
-- Public: true
