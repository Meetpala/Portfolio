# Meet Pala Soni - Portfolio

My personal portfolio: a static site in plain HTML, CSS and JavaScript, with a contact form that writes to Supabase. It covers my skills, experience and projects as a software developer working on AI/ML and DevOps.

**Live: https://meetpala.netlify.app**

## What is in here
- `index.html` - the page itself
- `style.css`, `script.js` - layout, dark/light toggle, animations
- `contact-form.js`, `supabase/schema.sql` - the contact form and the table behind it
- `analytics-config.js`, `analytics.js` - GA4, Clarity, Mixpanel and PostHog, each one off until its ID is filled in
- `og-image.png`, `favicon.ico`, `apple-touch-icon.png` - link preview and icons

## Technologies Used
- HTML5
- CSS3 (custom styles, responsive from 360px up)
- Vanilla JavaScript
- Font Awesome (icons)
- Supabase (contact form storage)

## Setup / Installation
No build step. Either open `index.html` in a browser, or serve the folder:

```
git clone https://github.com/Meetpala/Portfolio.git
cd Portfolio
python3 -m http.server
```

## Hosting
Deployed on **Netlify** from the `main` branch of this repository, so a push to `main` goes live within a minute. The link preview image and the icons are referenced with absolute URLs, so they only resolve on the deployed site, not when you open the file locally.

---

## Responsive layout

The site lays out from 360px up. Below 900px the nav collapses into the hamburger
menu, cards and the contact form go single column below 640px, and the custom
cursor is switched off on touch screens.

## Contact form

`index.html` has a contact form (name, email, phone, message) with inline
validation in `contact-form.js`. Submissions go straight into a Supabase table -
no server of your own is needed.

## Set up the contact form

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor -> New query**, paste `supabase/schema.sql`, and run it.
   That creates `contact_messages` with row level security: the public key can
   insert a row and nothing else, so nobody can read submissions from the browser.
3. In **Project Settings -> API Keys**, copy the Project URL and the publishable
   key (or the legacy `anon` public key under "View legacy API keys").
4. Paste both at the top of `contact-form.js`:

```js
var SUPABASE_URL = 'https://xxxxxxxxxxxx.supabase.co';
var SUPABASE_ANON_KEY = 'eyJhbGciOi...';
```

Until those are filled in, the form validates normally and tells the visitor the
form is not connected yet - it never fakes a success.

Read submissions in the Supabase dashboard's Table Editor, or with the service
role key from a script.

### Device fingerprint

`contact-form.js` loads ThumbmarkJS after the page and sends its fingerprint
hash with each submission as `visitor_id`, so two messages from the same
browser can be spotted in the table. If the library is blocked, slow (2.5s cap)
or throws, the message is still sent, just without the id.

On a project whose table already exists, run this once in the Supabase SQL
editor:

```sql
alter table public.contact_messages add column if not exists visitor_id text;
```

ThumbmarkJS is MIT and commercially usable. The first version of this used
FingerprintJS v4, which looks open source but ships under the Business Source
Licence 1.1 with no extra use grant: production use needs a paid licence from
FingerprintJS, Inc. It was swapped out for that reason. If anyone wants to go
back, check the licence first; the field name stays `visitor_id` either way, so
the database does not change.

### Privacy note

The footer tells visitors the site uses analytics and a device fingerprint,
that nothing is sold, and how to get in touch.

## Analytics

`analytics-config.js` holds one blank ID per tool. Fill in an ID and that tool
loads on the next page load; leave it blank and no script is fetched at all.

| Tool | Where to get the ID | Field |
| --- | --- | --- |
| Google Analytics 4 | Admin -> Data streams -> Web -> Measurement ID | `ga4.measurementId` |
| Microsoft Clarity | Settings -> Project ID | `clarity.projectId` |
| Mixpanel | Project settings -> Project token | `mixpanel.token` |
| PostHog | Project settings -> Project API key | `posthog.apiKey` (+ `apiHost` for EU) |

`analytics.js` loads whichever tools are configured and exposes
`window.trackEvent(name, props)`, which forwards an event to every active tool.
The contact form fires `contact_form_submit` with `status: success | error | not_configured`.
