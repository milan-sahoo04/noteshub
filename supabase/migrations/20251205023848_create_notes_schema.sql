/*
  # Create Notes Sharing App Schema

  1. New Tables
    - `notes`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `description` (text)
      - `subject` (text, not null)
      - `course` (text)
      - `tags` (text array)
      - `file_url` (text, not null)
      - `file_name` (text, not null)
      - `file_size` (integer)
      - `file_type` (text)
      - `uploaded_by` (uuid, foreign key to auth.users)
      - `is_public` (boolean, default true)
      - `views` (integer, default 0)
      - `downloads` (integer, default 0)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `note_ratings`
      - `id` (uuid, primary key)
      - `note_id` (uuid, foreign key)
      - `user_id` (uuid, foreign key)
      - `rating` (integer, 1-5)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `notes` and `note_ratings`
    - Add policies for public/private access
    - Add policies for user uploads and ratings
*/

CREATE TABLE IF NOT EXISTS notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  subject text NOT NULL,
  course text,
  tags text[] DEFAULT '{}',
  file_url text NOT NULL,
  file_name text NOT NULL,
  file_size integer,
  file_type text,
  uploaded_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_public boolean DEFAULT true,
  views integer DEFAULT 0,
  downloads integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS note_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  note_id uuid NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at timestamptz DEFAULT now(),
  UNIQUE(note_id, user_id)
);

ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE note_ratings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public notes are readable by everyone"
  ON notes
  FOR SELECT
  USING (is_public = true);

CREATE POLICY "Users can read their own private notes"
  ON notes
  FOR SELECT
  TO authenticated
  USING (uploaded_by = auth.uid() OR is_public = true);

CREATE POLICY "Authenticated users can upload notes"
  ON notes
  FOR INSERT
  TO authenticated
  WITH CHECK (uploaded_by = auth.uid());

CREATE POLICY "Users can update their own notes"
  ON notes
  FOR UPDATE
  TO authenticated
  USING (uploaded_by = auth.uid())
  WITH CHECK (uploaded_by = auth.uid());

CREATE POLICY "Users can delete their own notes"
  ON notes
  FOR DELETE
  TO authenticated
  USING (uploaded_by = auth.uid());

CREATE POLICY "Anyone can rate public notes"
  ON note_ratings
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can view ratings"
  ON note_ratings
  FOR SELECT
  USING (true);

CREATE INDEX idx_notes_uploaded_by ON notes(uploaded_by);
CREATE INDEX idx_notes_subject ON notes(subject);
CREATE INDEX idx_notes_is_public ON notes(is_public);
CREATE INDEX idx_notes_created_at ON notes(created_at DESC);
CREATE INDEX idx_note_ratings_note_id ON note_ratings(note_id);
