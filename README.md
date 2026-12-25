# Damwys

Scan, measure and collect South African dam and river fish. Works without signal once it has been opened once.

## Put it online from your phone

1. Unzip the file. On iPhone, tap it in Files. On Android, tap it in Files by Google and choose Extract.
2. On github.com, make a new **public** repository, for example `damwys`.
3. Tap **uploading an existing file** (or Add file, Upload files). Pick **all** the files from the unzipped folder, not the zip and not a folder. Wait until every file is listed, then tap **Commit changes**.
4. In the repository, open **Settings**, then **Pages**. Under Branch choose `main` and `/ (root)`, then **Save**.
5. Wait about two minutes. Your app is at `https://YOUR-NAME.github.io/damwys/`.

If the menu is hard to find on your phone, choose "Desktop site" in the browser.

## Install it

- **Android (Chrome):** open the address, tap the three dots, then **Install app** or **Add to Home screen**.
- **iPhone (Safari):** open the address, tap Share, then **Add to Home Screen**.

Open it once with signal and leave it for a minute. After that it opens offline.

## Update it

Upload the new files over the old ones. The app picks them up the next time it opens with signal, and shows them the time after that. Catches and cards stay on the phone.

## What works where

| | On your own site |
|---|---|
| Outline, measuring, air timer, map, bite clock, cards | Yes, also offline |
| Location pin from the phone | Yes, if you allow location |
| Vibration when a pack opens | Android only, iPhones do not allow it in web apps |
| Telling a fish from a person or a thing | Yes, also offline |
| Weather, best times and which bank | Needs signal to refresh. The last forecast for each water stays on the phone |
| Naming the fish by itself | Needs an Anthropic API key (Logbook), and signal. Without it the app ranks the closest species and you choose |
| Sharing spots | Sends a link to a friend. There is no shared public map without a server |

Do not put an API key in these files. The repository is public.

## Credits

Satellite pictures: Sentinel-2 cloudless, https://s2maps.eu, by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016), CC BY 4.0. Shorelines: Digital Earth Africa, CC BY 4.0. Rivers: OpenStreetMap contributors (ODbL) and Natural Earth. Weather: Open-Meteo.com, CC BY 4.0, free for non-commercial use up to its daily limit. Fish check: EfficientNet-Lite0, Apache 2.0. Fish photos: named on each fish page and in the Logbook. **Many are licensed for non-commercial use only**, so replace those or ask the photographers before you charge money for the app.
