# Video आणि audio

**थोडक्यात:** लांब video मधून reels, मराठी subtitles, voice-over आणि ads चे video. आधी subtitles आणि clips; AI video नंतर, कारण त्याचा खर्च जास्त आहे.

**Page:** `/tools/content/video`: Clips, Subtitles, Make a video, Voice, My files.

**Learned from:** [Opus Clip](https://www.opus.pro/): paste a link, get clips, captions, new shape, brand template, schedule. [Pictory](https://pictory.ai/): video from text, address, slides or sound; edit by changing the text. [Adobe Podcast](https://podcast.adobe.com/en): clean the voice. [Kling](https://kling.ai/), [Higgsfield](https://higgsfield.ai/) and [Media.io](https://www.media.io/) all mention MCP or agents, so video models can be connected. [ElevenLabs](https://elevenlabs.io/) has speech, transcription and an API.

## Step 1: subtitles

Upload → speech to text with times → person corrects → style from the brand kit → burn in, or SRT and VTT file. Words of Marathi and English in one sentence must be tested with 20 real reels before choosing a model. Translation keeps the times and shortens long lines.

## Step 2: clips from a long video

1. Upload or own Google Drive. Do not download other people's YouTube videos.
2. Text with times → AI proposes 5 to 10 parts of 15 to 60 seconds, each with a reason and a title.
3. Cut at the end of a sentence and at silence.
4. From wide to 9:16: follow the face, smooth movement; two speakers one above the other.
5. Subtitles, logo, end card → approval → calendar.
6. Show "possible strength" as a guess, never "will go viral".

## Step 3: edit by text

Delete a sentence in the text, and it disappears from the video. Find "um" and long pauses. The original file is never changed; changes are a list (`cuts`, `captions`, `layers`) and can be undone.

## Step 4: video from text, blog or product

Script (30 seconds is about 70 to 80 words) → scenes → own pictures or stock → voice → music with a license → subtitles → 9:16, 1:1, 16:9. Works without an AI video model, so it is cheap.

## Step 5: AI video (connect one provider)

- Compare three providers with the same 20 briefs: quality, price per second, time, rights, storage of data. Then choose one. The layer in [00](00-how-every-tool-is-built.md) keeps a change easy.
- wan25.net is a website around a model and, as far as we could see, not proven to be its maker. Use official providers only.
- Show the price in credits before starting. One draft in low quality first.

## Voice

- Text to speech with a short sample before the full text. Test Marathi names, numbers and "₹1,999".
- Voice copies only of the person's own voice, after a spoken consent that is saved. No copies of famous people.
- Clean voice: ffmpeg filters first, a provider for difficult sound.
- Mark AI voices and AI people where a network or law asks for it.

## Motion templates

Five text animations: headline, price, counting number, list, end card. Ideas from Jitter and Paper Animator, own design. Map animation: link to Mult.dev and Google Earth Studio.

**Links only:** Riverside for interviews; Mixkit, Envato, GIPHY for clips. Read the license for each file. Popular songs from Instagram are not free for ads.

## Data and jobs

`video_projects(source_asset, timeline_json, language)`, `transcripts(words_json)`, `renders(preset, state, asset_id)`. A separate worker, one render per organization at a time in small plans, progress in percent, unfinished files deleted after 24 hours.

## Limits

Count minutes of input and seconds of AI video, never "unlimited".

## Done when

- [ ] 20 real reels: subtitles are correct enough that a person needs under 3 minutes per reel.
- [ ] A 30-minute video gives clips in 15 minutes, measured on our server.
- [ ] Subtitles are never cut off or hidden by Instagram's buttons.
- [ ] A failed render returns its credits.
