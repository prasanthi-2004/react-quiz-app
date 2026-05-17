import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  "https://smkxoxefwwnnwoscfdtg.supabase.co";

const supabaseKey =
  "sb_publishable_EF4UH56giD9EpngB3Pl-8g_LGVcpCc7";

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);