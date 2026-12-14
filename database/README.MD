# Thoughtloom Database Schema

1. **Purpose:** PostgreSQL schema for Thoughtloom. It stores users, their thoughts (raw text plus AI summary), buckets (with one level of sub-buckets) and the links that file thoughts into buckets.

2. **Tables:**
   - `users`: accounts, with email/password or Google login
   - `thought`: raw text, summary and summary status
   - `bucket`: user-created buckets; `parent_bucket_id` makes a sub-bucket (NULL = top-level)
   - `bucket_link`: files a thought in a bucket and holds the AI title for that pairing

3. **Rules built in:**
   - Foreign keys with `ON DELETE CASCADE`: deleting a user removes their data, and deleting a bucket removes its sub-buckets and links
   - A thought can't be linked to the same bucket twice
   - A trigger enforces the one-level sub-bucket limit
   - A trigger keeps `updated_at` current

4. **How to run:**
   ```
   psql -U <your_user> -d <your_database> -f database/schema.sql
   ```
   Create the database first, and run the script on an empty database.

5. **Notes:**
   - This is a draft pending design review.
   - The backend must delete any thought left with no bucket links after a bucket is deleted.
   - Passwords must be hashed by the backend before saving; the database only stores `password_hash`.