# Orbit Phone 0.9.0

A phone for one-on-one SillyTavern roleplay. Discord is a fictional simulation. No Discord account, bot, or real server is involved.

Messages is back with separate texting threads. Old Messages history is copied to your first text thread when available. Discord DMs stay separate. Pulse remains removed. Saved connection settings carry over. As before, re-enter the API key after refreshing.

## Update on Android

1. Extract the archive in Files. In your existing GitHub repository, choose Add file → Upload files. Select index.js, manifest.json, README.md and preview.html together. Keep those exact names at the top level. Commit to the branch you installed from.
2. In SillyTavern, open Extensions → Manage extensions. Update Orbit Phone, then refresh. If no update appears, check that GitHub shows version 0.9.0 in manifest.json and the new index.js.
3. Open Extensions → Open Orbit Phone, or tap the floating phone. The new home screen includes Discord and Music. Existing Orbit Phone V1 settings and app histories use the same storage keys.
4. For YouTube, use the installed extension or serve the preview over HTTP on localhost. Opening preview.html as a local file is suitable only for testing the other features. Active model mode uses sample replies in the preview. Custom mode makes real requests. The preview uses temporary chat data. Custom photos persist in browser storage where available. Online music uses real network requests.

## Settings → Text model

Choose the active model, a supported SillyTavern Connection Manager profile, or Custom. All phone apps share the chosen connection. The main chat keeps its own configuration.

For Custom, use an OpenAI-compatible Chat Completions provider. Enter its base URL including the API path (for example https://your-provider.example/v1), then the matching key. Models requests GET /models. Select a model or type its ID manually. Test sends a short ping to POST /chat/completions. Save applies settings. Test and generation may cost tokens.

Use a trusted HTTPS endpoint or a loopback address such as http://127.0.0.1:8788/v1 on the device running the browser. The browser must allow requests to the destination, and the provider must permit cross-origin requests including Authorization and Content-Type. If direct requests fail, set up the endpoint in SillyTavern and select the active model or a supported profile. Changing the URL clears the key field. The key stays in page memory only. Re-enter and save it after a refresh. Never put a secret in a URL, code or GitHub upload. Responses-only providers and streaming-only APIs are unsupported.

Generation shares player and character names, up to 1800 characters of card description, the selected number of recent non-system chat messages (up to 700 characters each), current input and up to 10 recent thread entries. Channels also share server, channel and member names. Setting depth to zero omits recent roleplay messages. Activity saves in chat metadata, up to 80 entries per Discord thread or 60 in Search. It can travel with exports. Existing normal roleplay messages are not modified.

## Personalize

Use Customize on the home screen or Settings → Wallpaper & icons. Choose Ocean, Dusk, Forest, Night or a photo. Pick Classic, Dark, Glass or Tinted icons. Individual JPG, PNG and WebP replacements override the icon style until reset. Images are center-cropped and stored locally for this browser and site, separate from your chat and model. Clearing site data removes them.

## Reddit, Twitter and Messages

These simulate your story. Nothing is published externally. Generate feed uses your phone model. You can also enter a topic and tap Go. Post writes locally. Tap a post to reply, then Generate replies to see characters react. Votes, likes and reposts are simulated. Each app retains 50 posts, with up to 40 replies each. Feed requests share recent story context and up to five posts. Reply requests share the selected post and up to six comments.

In Messages, tap a character or type a new name and choose New. Send a text or tap Receive a text to let the character initiate. Each contact has a separate history of up to 80 entries per roleplay chat.

## Discord

Tap the character's name for DMs. Add friend creates another fictional contact by name. Tap + to generate a server with an optional theme. It opens in the first channel with messages. Tap ‹ for channels and members. Tap a member to DM them. Tap server initials on the left rail to switch servers. The top icon returns to contacts.

Generate creates a batch without a message from you. Auto ×5 starts immediately and waits 30 seconds after each batch before the next one. It stops after five batches, on exit, on a hidden tab, on error, or when you tap Stop. A request already sent may still be billed. Stop Auto before typing. Use a model that follows JSON instructions for servers. If a response is malformed, try again or switch models. Orbit processes one generation at a time.

## Music

Open Music → Search. Type a song or artist and submit with the green search button. As you type, Orbit searches your queue, saved items and built-in picks. Discover also asks Audius and Wikidata online after submission. Provider tabs change the online sources. Built-in and library matches stay visible. The labels identify the source of each result. The two built-in versions of My Moon My Man are by Feist and FINNEAS. Favour also matches Favor.

- Audius results require public streaming permission and exclude tracks marked as previews or gated. Tap to play in Orbit. For local music, choose Add music. The search bar also accepts public HTTPS audio URLs. Browser format support and server availability vary. Hearted Audius links, six recent searches and saved video links are stored in this browser when possible. Clear recent searches by emptying the search box and tapping Clear. Imported audio files and the queue last for this page session.
- YouTube opens in a visible embedded player. Tap play and keep that page open. To change versions, use Switch upload where available. Orbit can try the next known version if the embed reports an eligible error. Some embeds do not report errors to Orbit. A blocked, removed or region-limited upload may have no alternative. The player uses standard YouTube controls and may include YouTube links. Orbit does not redirect you. No extraction, hidden video playback or preview substitution.
- Without a key, video results come from picks, saved videos and Wikidata music entries with video IDs. This is limited coverage. Paste an individual YouTube link to open another video. For broader search, use Music → Search → YouTube and enter a restricted YouTube Data API v3 key before searching. This optional key stays in memory until removed or the page reloads. Never use a chat key here. Google quota limits apply.
- Search terms go to the selected services. Artwork, thumbnails, media and embeds contact their respective hosts. Orbit uses available cover images, embedded local artwork and video thumbnails. A music icon indicates missing art. The phone does not include a Spotify subscription or guarantee any specific recording.
- Standalone HTML works for layout and local audio. For YouTube, install Orbit or run the separate Orbit-Local-0.9.cjs demo with Node.js and open http://127.0.0.1:8765/ in a browser on that device. This local server only serves the demo. It does not proxy music or bypass playback restrictions.

## Phone features

- Tap the black island for notification history and controls for the native queue. The bottom bar returns home. Lock is a visual roleplay screen, not access control. Turn on Show lock screen on open in Settings.
- Auto texts is off by default. Start it in Alerts to allow up to three model calls, one minute apart while Orbit is open. It waits when another generation is busy or a text thread is open. Closing Orbit stops future calls. An already submitted request can still be billed.
- Apps hides and restores bundled apps without deleting histories. Customize changes widget placement, icon size, fonts, wallpaper and individual icons.
- Settings → Character profile saves an avatar, nickname, bio and relationship for this chat. Profile text goes to the model. Recent public phone activity is shared between phone apps by default, up to five short entries. Disable it in Settings. This feature does not copy private threads into public feeds. Music title sharing is optional and covers the native queue only.
- Instagram supports local photo posts, stories, captions and model comments. Story entries disappear from the feed on the next visit after 24 hours. Images and profile avatars are saved in chat metadata and may appear in exports and backups. Only text is included in generation prompts.
- Search uses live English Wikipedia summaries, with attribution links. Story search remains fictional.

## Verification

Automated checks use simulated network, DOM, audio and SillyTavern interfaces. Live music playback, account eligibility, Android rendering and your individual provider remain unverified.
