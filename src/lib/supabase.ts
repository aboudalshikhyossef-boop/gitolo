import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://askysroeihdwrrkvdlzg.supabase.co';
const supabaseAnonKey = 'sb_publishable_MFUQMgbhSAUeXOQbM9O-Lg_amONgDED';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
