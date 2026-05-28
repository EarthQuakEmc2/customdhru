import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://qstpjzwhkujaamqrfvix.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImU3ZGVmZGIwLTcxYWItNDBkZC1hODgwLTAwNGJiZDVkNzdiMSJ9.eyJwcm9qZWN0SWQiOiJxc3Rwanp3aGt1amFhbXFyZnZpeCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzc5ODUzNzkzLCJleHAiOjIwOTUyMTM3OTMsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.AuW9JxKDPpfiyzAxmlitz_MfD-l4v8LobUUiKMLfFUQ';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };