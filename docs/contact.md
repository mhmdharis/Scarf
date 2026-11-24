# Contact page

Route: `/pages/contact`. Header and footer already link here. Each section is kept separately in `components/local/contact/` and uses the shared SiteContainer and brand gold tokens. No original shadcn component is modified.

The design follows Pipeline’s contact page structure (image banner, help options, form, FAQ), adapted to scarves. The existing owned scarf still-life is reused. No demo store address, phone number, return promise or opening hours has been copied.

## Delivery modes

By default no messages are submitted or stored. The form validates a draft, copies it on user request, and directs the visitor to the verified Instagram profile. Clipboard failures show a selectable draft. The visitor must paste and send the message themselves. Personal details are not persisted in localStorage or logged.

Optional `CONTACT_EMAIL` can be set to the confirmed public business email in `.env.local` and the deployment environment. Restart/rebuild after changing it. This enables the reply-email field, public email link and an explicitly labelled email-app handoff via `mailto:`. It does not enable server-side email delivery. A fallback draft remains available if no email app opens.

## WordPress inbox

Activate Contact Form 7 and Flamingo on the hosted WordPress site. In **Contact → Add New**, create a form named **Storefront Contact** with these tags:

```text
[text* your-name maxlength:100]
[email* your-email maxlength:200]
[select* your-subject first_as_label "Select a topic" "Order enquiry" "Fabric & styling advice" "Returns & exchanges" "Collaboration" "Something else"]
[text order-number maxlength:60]
[textarea* your-message minlength:10 maxlength:2000]
[submit "Send Message"]
```

For dashboard-only delivery, set `skip_mail: on` in **Additional Settings** and keep Flamingo storage enabled. For email notifications, configure the Mail tab with the approved inbox, an authenticated sender and `Reply-To: [your-email]`, then verify delivery separately.

Set `CONTACT_FORM_7_ID` to the numeric `post` ID from the WordPress form's edit URL. Use `.env.local` for local testing and the deployment's environment settings for production. Restart the dev server or rebuild the deployment. The storefront sends via its same-origin `/api/contact` endpoint. The API validates field lengths and permitted topics before forwarding to Contact Form 7. Add rate limiting to the public endpoint before launch.

Submit one test enquiry and confirm it appears under **Flamingo → Inbound Messages** with the reply email, topic, message and optional order number. The storefront confirmation reports acceptance from Contact Form 7. The dashboard check verifies that storage is active.

## Checks

- Desktop/mobile layout and no horizontal overflow.
- Empty form blocks copying; whitespace-only name/message produces feedback.
- Valid draft copies, but never claims it has been sent.
- Clipboard failure provides a manual-copy alternative.
- FAQ summaries work with keyboard and touch without client JavaScript.
