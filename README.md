# Orbit Phone 0.1.0
Experimental SillyTavern UI extension for individual character chats. Open preview.html beside index.js in a browser for an offline demo. The demo uses canned replies and saves nothing.

## Install
1. Extract the ZIP. Copy the OrbitPhone folder containing manifest.json directly into SillyTavern/public/scripts/extensions/third-party/ on the device running SillyTavern. Avoid a second nested OrbitPhone folder.
2. Reload SillyTavern and open a one-on-one chat with a working API connection. Tap the green phone on the right. Close with ×.
3. In Settings, keep the active model or select a supported saved Connection Manager profile if listed. The separate connection feature is experimental. If it fails, manually select the active model. Configure keys and endpoints in SillyTavern.
4. Send a text, refresh Pulse or type a fictional search. Each action requests a model generation and may cost tokens. Search never consults real websites. No automatic updates or background generation.
5. To disable, use Manage Extensions or remove the folder and reload. Existing phone history remains in saved chats.

## What is shared
The selected model gets your names, up to 1800 characters of the character description, the last four non-system messages by default (adjustable, 700 characters each), your input and up to six recent entries in the current phone app. Choose 0 to omit recent roleplay messages. Only use providers you trust. Orbit stores no keys. Phone entries are kept in chat metadata (60 per app) and may travel with exported chats. It does not insert phone events into normal roleplay prompts. Separate apps have separate histories. Switching chats drops pending results but may still incur a charge.

## Compatibility
Uses SillyTavern.getContext(), generateRaw, chatMetadata, saveMetadata and CHAT_CHANGED. Optional profile support uses ConnectionManagerRequestService. Tested with simulated interfaces only. No server plugin or npm packages required.
https://docs.sillytavern.app/for-contributors/writing-extensions/
