-- 五险一金计算器数据库设置脚本

-- 创建城市标准表
CREATE TABLE cities (
  id SERIAL PRIMARY KEY,
  city_name TEXT NOT NULL,
  year TEXT NOT NULL,
  base_min INTEGER NOT NULL,
  base_max INTEGER NOT NULL,
  rate FLOAT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建员工工资表
CREATE TABLE salaries (
  employee_id TEXT PRIMARY KEY,
  employee_name TEXT NOT NULL,
  month TEXT NOT NULL,
  salary_amount INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建计算结果表
CREATE TABLE results (
  id SERIAL PRIMARY KEY,
  employee_name TEXT NOT NULL,
  avg_salary FLOAT NOT NULL,
  contribution_base FLOAT NOT NULL,
  company_fee FLOAT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建索引以提高查询性能
CREATE INDEX idx_salaries_employee_name ON salaries(employee_name);
CREATE INDEX idx_salaries_month ON salaries(month);
CREATE INDEX idx_results_employee_name ON results(employee_name);
CREATE INDEX idx_cities_city_name ON cities(city_name);


-- 启用RLS (Row Level Security)
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE salaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- 为cities表创建RLS策略
CREATE POLICY "Allow read access for all users" ON cities
  FOR SELECT USING (true);

CREATE POLICY "Allow insert for all users" ON cities
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow update for all users" ON cities
  FOR UPDATE USING (true);

CREATE POLICY "Allow delete for all users" ON cities
  FOR DELETE USING (true);

-- 为salaries表创建RLS策略
CREATE POLICY "Allow read access for all users" ON salaries
  FOR SELECT USING (true);

CREATE POLICY "Allow insert for all users" ON salaries
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow update for all users" ON salaries
  FOR UPDATE USING (true);

CREATE POLICY "Allow delete for all users" ON salaries
  FOR DELETE USING (true);

-- 为results表创建RLS策略
CREATE POLICY "Allow read access for all users" ON results
  FOR SELECT USING (true);

CREATE POLICY "Allow insert for all users" ON results
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow update for all users" ON results
  FOR UPDATE USING (true);

CREATE POLICY "Allow delete for all users" ON results
  FOR DELETE USING (true);