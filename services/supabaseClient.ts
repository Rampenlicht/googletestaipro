
import { createClient } from '@supabase/supabase-js';

// IMPORTANT: Replace with your Supabase project URL and anon key
const supabaseUrl ='https://supabasekong-gocc8k08skoss08c08c8kkwo.rampenlicht.org';
const supabaseAnonKey ='eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsImlhdCI6MTc2MjkzODc4MCwiZXhwIjo0OTE4NjEyMzgwLCJyb2xlIjoiYW5vbiJ9.qz3GweReP1P1WwNYTcC-l6Es1kuTg7IdDQD9-Bg4s1o';

if (supabaseUrl === 'https://supabasekong-gocc8k08skoss08c08c8kkwo.rampenlicht.org' || supabaseAnonKey === 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJzdXBhYmFzZSIsImlhdCI6MTc2MjkzODc4MCwiZXhwIjo0OTE4NjEyMzgwLCJyb2xlIjoiYW5vbiJ9.qz3GweReP1P1WwNYTcC-l6Es1kuTg7IdDQD9-Bg4s1o') {
    console.warn('Supabase URL or Anon Key is not configured. Please add them to your environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) or replace the placeholders in supabaseClient.ts');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);