-- Migration: Add default value to notify field in study_materials table
-- This fixes the error: "Field 'notify' doesn't have a default value"

USE growed_kdu;

ALTER TABLE study_materials
MODIFY COLUMN notify BIT(1) NOT NULL DEFAULT 1;
