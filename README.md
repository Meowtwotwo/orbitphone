# Orbit Phone 0.2.0

A phone for one-on-one SillyTavern roleplay. Discord is a fictional simulation. No Discord account, bot, or real server is involved.

## Update on Android

1. Extract the archive in Files. In your existing GitHub repository, choose Add file → Upload files. Select index.js, manifest.json, README.md and preview.html together. Keep those exact names at the top level. Commit to the branch you installed from.
2. In SillyTavern, open Extensions → Manage extensions. Update Orbit Phone, then refresh. If no update appears, check that GitHub shows version 0.2.0 in manifest.json and the new index.js.
3. Open Extensions → Open Orbit Phone, or tap the floating phone. The new home screen includes Discord and Music. Existing Orbit Phone V1 settings and app histories use the same storage keys.
4. To preview without installing, open preview.html next to index.js in a desktop browser. Active model mode uses sample replies in the preview. Custom mode makes real requests. The preview does not persist data.

## Settings → Text model

Choose the active model, a supported SillyTavern Connection Manager profile, or Custom. All phone apps share the chosen connection. The main chat keeps its own configuration.

For Custom, use an OpenAI-compatible Chat Completions provider. Enter its base URL including the API path (for example https://your-provider.example/v1), then the matching key. Models requests GET /models. Select a model or type its ID manually. Test sends a short ping to POST /chat/completions. Save applies settings. Test and generation may cost tokens.

Use a trusted HTTPS endpoint or a loopback address such as http://127.0.0.1:8788/v1 on the device running the browser. The browser must allow requests to the destination, and the provider must permit cross-origin requests including Authorization and Content-Type. If direct requests fail, set up the endpoint in SillyTavern and select the active model or a supported profile. Changing the URL clears the key field. The key stays in page memory only. Re-enter and save it after a refresh. Never put a secret in a URL, code or GitHub upload. Responses-only providers and streaming-only APIs are unsupported.

Generation shares player and character names, up to 1800 characters of card description, the selected number of recent non-system chat messages (up to 700 characters each), current input and up to 10 recent thread entries. Channels also share server, channel and member names. Setting depth to zero omits recent roleplay messages. Activity saves in chat metadata, up to 80 entries per Discord thread or 60 per legacy app. It can travel with exports. Existing normal roleplay messages are not modified.

## Discord

Tap the character's name for DMs. Add friend creates another fictional contact by name. Tap + to generate a server with an optional theme. It opens in the first channel with messages. Tap ‹ for channels and members. Tap a member to DM them. The left rail switches servers. DM returns to contacts.

Generate creates a batch without a message from you. Auto ×5 starts immediately and waits 30 seconds after each batch before the next one. It stops after five batches, on exit, on a hidden tab, on error, or when you tap Stop. A request already sent may still be billed. Stop Auto before typing. Use a model that follows JSON instructions for servers. If a response is malformed, try again or switch models. Orbit processes one generation at a time.

## Music

Tap Add music and select one or more local audio files. Use the player for play, pause and seeking. Tap a song to select it. Use Mix to shuffle, Loop to repeat a track, or Clear queue to release the files. Search filters the current queue. Audio is local and never sent to the model. Playback depends on browser codec and Android background playback support. Re-add files after reloading. No streaming catalog is included.

## Verification

Tested with simulated SillyTavern, DOM, audio and network interfaces. Live provider responses, actual playback and mobile rendering still require device testing.
