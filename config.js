/*
  Kira settings you can change without touching the rest of the code.

  AI_ENDPOINT: paste the URL of your Supabase Edge Function here to turn on
  AI photo recognition for everyone who opens the app. Leave it empty and the
  camera still works: people snap a photo and pick the dish from the list.
  Example: 'https://abcdefgh.supabase.co/functions/v1/identify-dish'
*/
window.KIRA_CONFIG = {
  AI_ENDPOINT: 'https://fhvedcqvyuqqnizhiccg.supabase.co/functions/v1/identify-dish'
};
