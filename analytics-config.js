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
    measurementId: ''      // 'G-XXXXXXXXXX'
  },
  clarity: {
    projectId: ''          // 'abcdefghij'
  },
  mixpanel: {
    token: ''              // '1a2b3c4d5e6f7890'
  },
  posthog: {
    apiKey: '',            // 'phc_xxxxxxxxxxxxxxxx'
    apiHost: 'https://us.i.posthog.com'   // use https://eu.i.posthog.com for the EU region
  }
};
