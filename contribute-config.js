// Settings for the optional "Help improve the model" panel.
// Leave SUPABASE_URL empty to hide the panel entirely.
// The anon key is designed to be public: the database rules in supabase/setup.sql
// only let visitors ADD contributions, never read, change or delete them.
window.OVARY_CONTRIBUTE = {
  SUPABASE_URL: 'https://lpqdjouyeqogpvuhtpqf.supabase.co',        // e.g. 'https://abcdefgh.supabase.co'
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxwcWRqb3V5ZXFvZ3B2dWh0cHFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxMjE5NjIsImV4cCI6MjExMTY5Nzk2Mn0.nbL9D1oAQW0vbJicpy43n2Nj3tQK43KA7sIX1qDzCw4',   // Project Settings > API > anon public key
  BUCKET: 'contributions',
  TABLE: 'contributions',
  MAX_IMAGES: 50,
  MAX_MB_PER_IMAGE: 15
};
