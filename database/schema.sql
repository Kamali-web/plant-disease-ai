CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'farmer',
  created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS plants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES users(id),
  name VARCHAR(120) NOT NULL,
  species VARCHAR(120) NOT NULL,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS disease_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  disease_name VARCHAR(160) UNIQUE NOT NULL,
  symptoms TEXT[] NOT NULL,
  causes TEXT[] NOT NULL,
  prevention TEXT[] NOT NULL,
  treatments TEXT[] NOT NULL
);

CREATE TABLE IF NOT EXISTS scan_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  plant_type VARCHAR(120) NOT NULL,
  disease_name VARCHAR(160),
  confidence DOUBLE PRECISION NOT NULL,
  healthy BOOLEAN NOT NULL,
  image_url VARCHAR(500),
  created_at TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS treatments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  disease_report_id UUID NOT NULL REFERENCES disease_reports(id),
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  treatment_type VARCHAR(80) NOT NULL
);
