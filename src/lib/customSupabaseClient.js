import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dgtftiegkilydmafxoax.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRndGZ0aWVna2lseWRtYWZ4b2F4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxMjMxNjMsImV4cCI6MjA3NzY5OTE2M30.gZowuxW4XNTEZz-TduiDNfd5Lwyxr1vsfLlwbCZoHWw';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);