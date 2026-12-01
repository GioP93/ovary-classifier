// Settings for the optional "Help improve the model" panel.
// Leave SUPABASE_URL empty to hide the panel entirely.
// The anon key is designed to be public: the database rules in supabase/setup.sql
// only let visitors ADD contributions, never read, change or delete them.
window.OVARY_CONTRIBUTE = {
  SUPABASE_URL: '',        // e.g. 'https://abcdefgh.supabase.co'
  SUPABASE_ANON_KEY: '',   // Project Settings > API > anon public key
  BUCKET: 'contributions',
  TABLE: 'contributions',
  MAX_IMAGES: 50,
  MAX_MB_PER_IMAGE: 15
};
