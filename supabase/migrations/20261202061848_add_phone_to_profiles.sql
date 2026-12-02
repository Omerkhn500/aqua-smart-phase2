/*
# Add phone number to profiles

1. Plain-English summary
   Farmers can now store a contact phone number on their profile, editable
   from the new Profile screen.

2. Modified Tables
   - `profiles`: adds a `phone` text column (optional, empty by default).
     No existing data is changed or removed.

3. Security
   - No policy changes: the existing owner-only policies already cover the
     new column, and the table-wide UPDATE grant already includes it.
*/

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone text NOT NULL DEFAULT '';
