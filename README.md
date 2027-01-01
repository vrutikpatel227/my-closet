# My Closet
Digital wardrobe with photo upload, outfit suggestions, season view, Admin panel and Google Drive sync.

## Setup
1. Create a GitHub account and a new public repository named my-closet.
2. Extract the ZIP and upload all files inside it (index.html must be at the top level), then commit.
3. Repository Settings → Pages → Deploy from a branch → main, / (root) → Save. Your link is https://USERNAME.github.io/my-closet/
4. At console.cloud.google.com create a project and enable the Google Drive API.
5. Open Google Auth Platform (OAuth consent screen), choose External and add your email as a test user.
6. Create an OAuth client ID of type Web application. Authorised JavaScript origin: https://USERNAME.github.io (nothing after it).
7. Paste the Client ID into config.js on GitHub and commit. Never upload a client secret or API key.
8. Open your link, unlock the Admin panel and tap Connect Google Drive. Use the same Google account on every device.
9. Google sign-in lasts about an hour. Tap the cloud button to reconnect.

## Admin PIN
Each visitor creates their own PIN on their own device. It only locks the Admin panel; it is not strong security. Forgot it? Back up is in Drive: clear this site’s browser data, then reconnect. Without Drive or a backup file, clearing data erases your clothes.

## My week
Log what you wore, see the last 7 days and get a suggestion that avoids recently worn pieces. The diary syncs through Drive (it is not part of the backup file).

## PIN in Drive
Forgot the Admin PIN? Open Google Drive → My Closet → Admin → Admin PIN. Edit the number there to change it; open devices update in about 15 seconds. The PIN is plain text there, so do not share that folder.

## Privacy
Visitors never see your wardrobe: it stays in your browser and your Drive. Never commit API keys, client secrets, backups or personal photos.

## Credits
Based on the ReWear starter kit by @buildai.with.shubh. Get permission before publishing its code and images.

## Today's outfit
Tap a box on the main page, search and pick, then Wear this today. Set Home/Outside and New/Old when adding or editing clothes. Items sent to laundry are skipped in suggestions until marked washed.

## Install as an app (PWA)
Open your GitHub Pages link once while online.
- Android (Chrome): menu ⋮ > Install app / Add to Home screen.
- iPhone (Safari): Share > Add to Home Screen.
- Laptop (Chrome/Edge): install icon in the address bar.
The app opens offline after the first visit; Drive sync needs internet.
"# my-closet" 
