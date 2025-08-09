
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://akzjocbwkwkqdstgyecq.supabase.co'; 
const supabaseKey = 'sb_publishable_n0IJ8LMwSU1G7SdLR25NCg_RGIFzOux';                       

const supabase = createClient(supabaseUrl, supabaseKey);

module.exports = { supabase };
