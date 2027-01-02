# Sightline privacy policy

Version: 2027-01-01

This policy explains what information Sightline handles. It covers the desktop app for **Windows, macOS and Linux**, the web app at sightaud.com, the command-line tool, the MCP server for AI apps, and the sightaud.com website. It is read together with the terms of use at https://sightaud.com/terms.

## 1. The short version

- **The desktop app has no ads, no analytics and no account.** Your audit history and settings stay on your computer.
- **We do not sell personal information for money.** Personalized ads on the website can count as "sharing" under some US state laws. Section 7 says how to opt out.
- **The website uses Google AdSense, Google Analytics, Google Tag Manager and Microsoft Clarity.** Visitors in the European Economic Area, the United Kingdom and Switzerland are asked for consent before these use cookies.
- **The live chat on the website stores the messages you type** so that replies can reach you. Do not share passwords or API keys in it.

## 2. The desktop app, CLI and MCP server

- **Audit history and settings** are stored in files on your computer. Sightline does not upload them anywhere.
- **A Cloudflare API token**, if you add one, is stored encrypted with your operating system's keychain when it is available, and is sent only to Cloudflare.
- **Websites you audit** are opened in the app's own private built-in browser, with no logins or cookies. To run the checks it also contacts DNS servers and public certificate-transparency logs. The addresses you audit are sent to those services as part of the lookup.
- **Files and folders** are read only when you choose them, for example a code repository you ask Sightline to scan for leaked secrets. Their contents are not sent to us. If you turn on key verification, a detected key is sent only to the service that issued it, read-only, to check whether it still works, and only after you confirm.
- **The share picture maker** works on your computer. Only if you press "Paint with Nano Banana 3" or use `--ai` does it send the title, your wishes and, when you change a picture, that picture to Google. This goes through sightaud.com and Netlify, or straight to Google when you use your own Gemini key. We don't keep the text or the pictures. To hold the daily limit we store a count under a code made from your IP address; the code changes every day.
- **Update check:** at most once a day the app asks GitHub whether a newer version exists. That request contains no personal data beyond what any web request includes, such as your IP address.
- **Crash and usage data are not collected.**

## 3. The web app at sightaud.com/app

When you run an audit in the web app, the address you enter is sent to our server so that it can fetch and analyze that site. The result is returned to you. The audit servers do not keep the audited content after the request finishes, and they do not use the page analytics tags described below. Like any web server, they may keep standard request logs (IP address, time, address requested) for security and to limit abuse.

## 4. The website sightaud.com

- **Google Analytics and Google Tag Manager** measure visits (pages viewed, approximate location, device and browser). They can set cookies. In the EEA, the United Kingdom and Switzerland they stay off until you consent.
- **Microsoft Clarity** shows us how pages are used: clicks, scrolling, mouse movement and replays of visits. It can set cookies, and Microsoft receives this data. See https://privacy.microsoft.com/privacystatement.
- **Google AdSense** shows ads. Google and its partners can use cookies to show and measure ads. The key button in the sidebar turns ads off: your choice is saved in your browser only, and the ad script is then not loaded. You can manage ad personalization at https://adssettings.google.com and learn how Google uses data at https://policies.google.com/technologies/partner-sites.
- **Zubair Chat** is a live chat in the bottom-right corner. An AI assistant answers instantly, and Zubair can join the same conversation. The messages you type, and any name or email you choose to give, are stored by the chat service so that replies can reach you. The chat widget does not use cookies.
- **Blog:** blog posts are fetched from Blogger when the site is built; reading them does not send your data to Blogger from your browser.
- **Downloads** are served from GitHub releases. GitHub sees your IP address when you download.
- **Weekly report:** if you sign up at sightaud.com/weekly-report we store your name, email address and website address, and pass them to our email sender, which sends you the weekly report. Your email is used only for this. To stop abuse we keep a one-way hash of your IP address and email for each sign-up attempt, which is deleted after 3 days. Cloudflare Turnstile checks that you are a person and sees your IP address and browser details. The data is stored in a Neon Postgres database. Every report has a one-click unsubscribe link; write to us to have your record deleted.
- **A security cookie** named `imam` shows our servers that a request comes from one of our own pages. It holds only an expiry time and a signature, says nothing about you and ends after one day.
- **"New" labels** in the menu disappear one by one as you open each feature. The names of the features you opened are saved in your browser only and are never sent to us. In the EEA, the United Kingdom and Switzerland they are forgotten when you close the tab.
- **Menu size and reading without ads** are saved in your browser only, when you press those buttons.
- **Your terms choice** is remembered in your browser (local storage on your device) so the download window does not ask again for the same version of the terms.

## 5. Information we do not collect

Sightline does not ask for, and does not need, your name, your passwords, payment details or your other apps' data. The desktop app does not read your browser's logins, cookies or saved passwords.

## 6. Sharing

We share information only with the services named above (Google, Microsoft, GitHub, the chat service and the hosting providers that run the website and audit servers), and only as needed to run them, or when the law requires it.

## 7. Your choices and rights

- Use the desktop app, CLI or MCP server to keep your audits on your computer. The free share pictures are made there too; only the Nano Banana 3 button and `--ai` send something out.
- Decline or withdraw cookie consent in the consent message on the website, and clear cookies and local storage in your browser at any time.
- Opt out of personalized ads and ad "sharing", wherever you live: press the key button in the sidebar, or use a browser that sends the Global Privacy Control signal. In both cases the ad script is not loaded. We treat you the same either way.
- Ask us to see, correct or delete a chat conversation or other data we hold about you, using the contact options in section 9. Depending on where you live (for example under the GDPR or the CCPA) you may have additional rights, including to complain to your local data protection authority.

## 8. Children and changes

Sightline is not directed at children under 13. We may update this policy. When we do, the version date at the top changes and the website and the desktop app ask you to accept the new version before you download or continue.

## 9. Contact

Use GitHub Issues or Discussions: https://github.com/Zubair-hussain/Sightline/issues. For security problems, follow https://github.com/Zubair-hussain/Sightline/blob/main/SECURITY.md.
