// Connect to SupaBase API

import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://zusfscxyywgjcsjnqlgc.supabase.co'
const supabaseKey = 'process.env.eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1c2ZzY3h5eXdnamNzam5xbGdjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk5Njk3MjYsImV4cCI6MjA3NTU0NTcyNn0.9FL - gFcmt4YpyDWaPtDQLOBOg6Yv0gv3gH1IX6ShEHs';
const supabase = createClient(supabaseUrl, supabaseKey)