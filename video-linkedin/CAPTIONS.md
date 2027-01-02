# LinkedIn captions

One per post. The links go in the first comment.

## 1. Leaked API keys in the AI era (post this one with the video)

API keys that leaked in 2022 were tested again in January 2026.

More than 64% still worked.

AI coding is adding to the pile. GitGuardian counted 28.65 million new secrets in public GitHub commits in 2025. Commits made with Claude Code leaked them at a rate of 3.2%, against 1.5% for public commits overall.

It's easy to miss. You ask an AI to connect your app to OpenAI or Supabase, it works first time, and the key can end up in your frontend bundle, where anyone with DevTools can read it. Deleting the line later doesn't help, because the key is still in your Git history.

Check your own site today:

1. Search your live JavaScript and public source maps for keys.
2. Open yoursite.com/.env and yoursite.com/.git/config. You want a 404 or 403.
3. Search every branch of your Git history, including deleted lines.
4. Found a key? Revoke it before you clean up the code.

I built Sightline to do the first three. It looks for 51 kinds of keys, including OpenAI, Anthropic, Stripe and AWS, and masks them in the report. It's free and open source.

The video is a real audit of my own site: 100 for exposed secrets, 62 for Cloudflare security. I have work to do too.

How does your team catch keys before they ship?

#cybersecurity #AI #vibecoding #webdev

First comment:

Free audit: https://sightaud.com
Code: https://github.com/Zubair-hussain/Sightline
Numbers: https://blog.gitguardian.com/the-state-of-secrets-sprawl-2026/

## 2. The NemesIIS worm (post it soon, it is news now)

A worm is attacking Windows web servers, and it finds them by reading their HTTP headers.

It uses CVE-2026-142748, known as NemesIIS: remote code execution in ASP.NET on .NET Framework 3.5 and 4.x. The attacker needs no login, and nobody has to click anything. Microsoft says the worm scans for IIS and ASP.NET identifiers in response headers and page content, then attacks.

See what your server tells strangers:

curl -I https://yoursite.com

X-AspNet-Version and X-Powered-By: ASP.NET both give you away. Hiding them won't save an unpatched server, so the order matters:

1. Install the December 8 .NET Framework update and the separate December 10 IIS update (CVE-2026-105519).
2. Reboot the whole server. Microsoft says restarting IIS is not enough.
3. If it was online and unpatched, look for webshells and strange child processes under w3wp.exe. If you suspect a break-in, replace your machine keys, because a patch doesn't cancel stolen ones.
4. Then remove the version headers.

My open source audit tool, Sightline, flags those headers on any site. It doesn't test for the CVE itself, so patch first.

If you know someone who runs IIS, send them this.

#cybersecurity #dotnet #infosec #sysadmin

First comment:

Microsoft's guidance: https://www.microsoft.com/en-us/security/blog/2026/12/11/critical-asp-net-iis-vulnerabilities-exploitation-mitigation-microsoft-defender-guidance/
Check your headers: https://sightaud.com

## 3. Public source maps

In November 2025, Apple exposed the front-end code of its App Store website.

In March 2026, Anthropic exposed the source of Claude Code.

The same kind of file did it both times: a source map.

Source maps turn minified JavaScript back into the code you wrote, with your comments, file names and internal API routes. They're useful while you debug. If they reach production, anyone can download them.

To check your site, open DevTools, go to Sources, and look for your original folders. If you can read your own components there, so can everyone else.

To fix it, upload the .map files to your error tracker and delete them from the build before you deploy.

Sightline looks for public source maps on your site, then searches the code inside them for leaked keys. It's free and open source.

Did you find your src folder?

#webdev #javascript #cybersecurity #frontend

First comment:

Free audit: https://sightaud.com
Claude Code: https://www.csoonline.com/article/4152830/anthropic-employee-error-exposes-claude-code-source-2.html
Apple: https://securityboulevard.com/2025/12/apples-app-store-source-map-leak-a-preventable-vulnerability-we-found-in-70-of-organizations/
