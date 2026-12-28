-- The application uses Supabase's Data API with the publishable key and
-- verified user JWTs. Grant schema usage to API roles explicitly, never PUBLIC.
-- Object grants and table-specific RLS continue to determine what is accessible.
revoke all on schema public from public;
grant usage on schema public to anon, authenticated;
