# Own domain: Cloudflare to Vercel

The domain is bought and managed in Cloudflare. The site stays on Vercel. No
code changes: everything below is a setting.

Replace `yourdomain.com` with the real one. The main address is the plain one,
without `www`. Do the steps in order: the old address is redirected last, once
the new one works.

## 1. Buy it in Cloudflare

1. Create an account at [dash.cloudflare.com](https://dash.cloudflare.com),
   confirm the email and turn on two-step login.
2. Open [Register domains](https://dash.cloudflare.com/?to=/:account/registrar/register),
   search for the name and select **Purchase**.
3. Choose 1 year and fill in the contact details. Only plain letters are
   accepted, so write `Minoza`, not `Miñoza`.
4. Check the spelling, then pay. Auto-renew is already on.
5. Confirm the domain's contact email if Cloudflare sends a message about it.
   Unconfirmed, the domain is put on hold and the site goes offline.

## 2. Add it in Vercel

1. Open the project, then **Settings → Domains → Add Existing**.
2. Enter `yourdomain.com` and include the `www` one when Vercel offers it.
3. Vercel suggests `www` as the main address. Choose the other way round:
   `www.yourdomain.com` redirects to `yourdomain.com`.
4. Leave the page open. It shows the two records for the next step.

## 3. Add the records in Cloudflare

Open the domain, then [DNS → Records](https://dash.cloudflare.com/?to=/:account/:zone/dns/records),
and select **Add record** for each. Copy the content from Vercel, because it
differs from project to project.

| Type | Name | Content | Proxy status |
| --- | --- | --- | --- |
| `A` | `@` | The IP address Vercel shows | **DNS only** (grey cloud) |
| `CNAME` | `www` | The address Vercel shows | **DNS only** (grey cloud) |

- Turn the orange cloud off on both. With it on, Vercel can't check the domain
  properly and the site can end up in a redirect loop.
- Delete any other `A`, `AAAA` or `CNAME` record for `@` or `www`.

Back in Vercel, both domains should turn valid, usually within minutes. Vercel
then adds the HTTPS certificate by itself.

## 4. Allow it in Sanity

1. Open the project at [sanity.io/manage](https://www.sanity.io/manage), then
   **API → CORS origins → Add CORS origin**.
2. Enter `https://yourdomain.com`, with no slash at the end.
3. Turn on **Allow credentials**, which the Studio needs to log in.

Without this, `/studio` doesn't load on the new address and the résumé pop-up
shows a link in place of the pages.

## 5. Tell the site its address

1. In Vercel, open **Settings → Environment Variables**.
2. Set `NEXT_PUBLIC_SITE_URL` to `https://yourdomain.com` for **Production**.
   If it is already there, change it.
3. Open **Deployments**, then **Redeploy** the latest one. The value is only
   read while the site is being built.

This is the address in the sitemap, the preview cards and the canonical tag,
which tells Google which address is the real one.

## 6. Redirect the old address

Only once `https://yourdomain.com` opens the site:

1. In **Settings → Domains**, select **Edit** on `mikearthurminoza.vercel.app`.
2. Redirect it to `yourdomain.com`, as a permanent redirect (308).

Keep this for good. Old links keep working, and Google passes on what it knows
about the old address. It asks for at least a year.

## 7. Add it to Google

1. In [Search Console](https://search.google.com/search-console), add a property
   of the type **Domain** and enter `yourdomain.com`.
2. Copy the `TXT` record it shows. In Cloudflare, add it with the type `TXT` and
   the name `@`.
3. Select **Verify**. If it isn't found yet, try again later.
4. Under **Sitemaps**, submit `https://yourdomain.com/sitemap.xml`.

Keep the record, or Google stops trusting the property. Nothing goes in Studio:
"Google Search Console code" is for an address without its own domain.

If the old address was already in Search Console, also use its **Change of
address** tool.

## 8. Email at the domain (optional)

Cloudflare can forward `hello@yourdomain.com` to an existing inbox for free.

1. Open [Email Routing](https://dash.cloudflare.com/?to=/:account/email-service/routing),
   select **Onboard Domain** and choose the domain. Cloudflare adds the records.
2. Under **Destination addresses**, add the inbox and confirm it from the email.
3. Under **Routing Rules**, create a rule from `hello` to that inbox.
4. Test it from a different account than the inbox.

This only receives. A reply still comes from the inbox's own address.

## Check it

In PowerShell, with the real domain in place of `yourdomain.com`:

```powershell
Resolve-DnsName yourdomain.com -Type A -Server 1.1.1.1
```

Shows the IP address from Vercel.

```powershell
curl.exe -sI https://www.yourdomain.com/services | Select-String "^HTTP|^Location"
```

```powershell
curl.exe -sI https://mikearthurminoza.vercel.app/services | Select-String "^HTTP|^Location"
```

Both show `308` and `Location: https://yourdomain.com/services`. If one shows
`307`, edit it in **Settings → Domains** and make it permanent.

```powershell
[regex]::Match((curl.exe -s https://yourdomain.com | Out-String), '<link rel="canonical"[^>]*>').Value
```

```powershell
curl.exe -s https://yourdomain.com/sitemap.xml | Select-String "<loc>"
```

Both show the new domain and no `vercel.app` address of this site.

Then, in the browser on the new address:

- [ ] The résumé pop-up shows the pages, not only a link
- [ ] `/studio` opens and logs in
- [ ] The assistant answers a question
- [ ] A link to the site shows its preview card in a chat app

Last, put the new address on GitHub, on LinkedIn and in the résumé.

## If something is wrong

| What you see | Why | Fix |
| --- | --- | --- |
| Vercel says the domain's configuration is invalid | A record is wrong or missing, or the cloud is orange | Compare with step 3, then wait a few minutes |
| "Too many redirects" | The cloud is orange | Set both records to **DNS only** |
| The résumé shows only a link, or Studio doesn't load | The address isn't allowed in Sanity | Step 4. It must start with `https://` and have no slash at the end |
| Previews, the sitemap or Google show the old address | The site was built with the old one | Step 5, then redeploy |
| The domain opens a parking page | Its contact email was never confirmed | Confirm it in Cloudflare |
| Forwarded email doesn't arrive | The inbox isn't confirmed, or the test came from the same account | Step 8, and look in spam |

## Where this comes from

Checked in December 2026. Menus move, so these are the places to look:
[adding a domain](https://vercel.com/docs/domains/working-with-domains/add-a-domain),
[redirecting one](https://vercel.com/docs/domains/working-with-domains/deploying-and-redirecting) and
[Cloudflare in front of Vercel](https://vercel.com/docs/security/reverse-proxy) at Vercel;
[buying a domain](https://developers.cloudflare.com/registrar/get-started/register-domain/),
[DNS records](https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-dns-records/) and
[email](https://developers.cloudflare.com/email-service/get-started/route-emails/) at Cloudflare;
[CORS origins](https://www.sanity.io/docs/content-lake/cors) at Sanity;
[verifying a site](https://support.google.com/webmasters/answer/9008080) and
[moving one](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes) at Google.
