/* =========================================
   ANALYTICS CONFIG
   -----------------------------------------
   Fill in an ID and that tool starts loading
   on the next page load. Leave it blank and
   no script is fetched at all.

   1. Google Analytics 4 -> analytics.google.com
        Admin -> Data streams -> Web -> Measurement ID  (G-XXXXXXXXXX)
   2. Microsoft Clarity  -> clarity.microsoft.com
        Settings -> Project ID                          (10 characters)
   3. Mixpanel           -> mixpanel.com
        Project settings -> Project token
   4. PostHog            -> posthog.com
        Project settings -> Project API key             (phc_...)
========================================= */
window.ANALYTICS_CONFIG = {
  ga4: {
    measurementId: 'G-TL88RCRJMX'
  },
  clarity: {
    // Paste the Clarity Project ID here: 10 characters, like 'abcdefghij'.
    // Find it at clarity.microsoft.com -> your project -> Settings ->
    // Overview -> Project ID (or in the setup snippet Clarity shows you).
    // Leave it empty and no Clarity script is loaded at all.
    projectId: ''
  },
  mixpanel: {
    token: '676c11e0da5b7fcb7f1ce377177a039e'
  },
  posthog: {
    apiKey: 'phc_rdfX4pxxaeBBVctMX8wfaCz3qHW4NibkuaJMp4EoSip5',
    apiHost: 'https://us.i.posthog.com'   // use https://eu.i.posthog.com for the EU region
  }
};
