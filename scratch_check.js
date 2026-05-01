import { createClient } from "@supabase/supabase-js";
import fs from "fs";

const supabaseUrl = process.env.VITE_SUPABASE_URL || "https://vutbvewcibjteglkqwxy.supabase.co";
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ1dGJ2ZXdjaWJqdGVnbGtxd3h5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5Njc2NjQsImV4cCI6MjA5MDU0MzY2NH0.jW2vWmolXvF8PXaLbhFKqD7-8tBJcVMfgtnZIgTZejk";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function check() {
  const { data: steps } = await supabase.from("crop_growing_steps").select("*").limit(2);
  const { data: diseases } = await supabase.from("crop_diseases").select("*").limit(2);
  console.log("Steps:");
  console.log(JSON.stringify(steps, null, 2));
  console.log("Diseases:");
  console.log(JSON.stringify(diseases, null, 2));
}

check();
