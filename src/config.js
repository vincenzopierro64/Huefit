// Collegamento al salvataggio online (Supabase). La chiave "anon/publishable" è pubblica per natura:
// da sola non dà accesso ai dati, che sono protetti dalle regole (RLS) della tabella user_data.
export const SUPABASE_URL = "https://nggcrubhfvfwjkmqqxfu.supabase.co";
// Accesso con Google attivo (configurato su Google Cloud + Supabase)
export const GOOGLE_LOGIN = true; 
export const SUPABASE_ANON_KEY = "sb_publishable_qCQn4i863EiC8V2wht0-bg_ClI3F735";
// Indirizzo pubblico dell'app, scritto nei messaggi di condivisione (quando l'app sarà sul Play Store si potrà mettere quel link)
export const APP_LINK = "https://vincenzopierro64.github.io/Huefit/";
