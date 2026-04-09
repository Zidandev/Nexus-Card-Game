import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cegvktgkqduiemvdidhn.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNlZ3ZrdGdrcWR1aWVtdmRpZGhuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU2OTA0NjIsImV4cCI6MjA5MTI2NjQ2Mn0.-Y28AqVySH2iXkYTI9GKWanyDiBkAgC3-ooXkdxuY8M';

export const supabase = createClient(supabaseUrl, supabaseKey);
