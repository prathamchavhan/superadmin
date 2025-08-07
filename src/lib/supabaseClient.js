// lib/supabaseClient.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://kqztjnusrlwzlqkugwlt.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtxenRqbnVzcmx3emxxa3Vnd2x0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwODM4NTIsImV4cCI6MjA2ODY1OTg1Mn0.CHCE6vVxHDQjupR0swS3VcZJBJ87E7euZTktSK9Kg6M";

export const supabase = createClient(supabaseUrl, supabaseKey);
