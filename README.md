# AUX–70, LEAD–70 and QuadraVerb

[AUX–70 · mixer send](https://angusofstockholm.github.io/aux-editors/) · [LEAD–70 · direct input](https://angusofstockholm.github.io/aux-editors/index.html?mode=lead) · [Open QuadraVerb](https://angusofstockholm.github.io/aux-editors/quadraverb.html)

Use the header to switch editors. The editors run entirely in your browser. Both Zoom editors can communicate with an MS-70CDR+ over Web MIDI in a compatible browser such as desktop Chrome. The QuadraVerb Plus editor drafts offline and can send one QuadMode patch at a time to the edit buffer via Web MIDI. Switching editors leaves the hardware alone. All three editors connect on demand.

## Send a patch

In any editor, click **Send patch** in the top right. Check the patch and destination, then click **Confirm** on the same button. Escape or a click elsewhere cancels the preview. Editing a sound stays local until you send it.

**Config** sits beside Send patch. Use it to inspect the connected Zoom or select the MIDI output feeding the QuadraVerb. Chrome may ask for MIDI and SysEx permission. The Zoom reads the sound back after a transfer. For a one-way QuadraVerb connection, the editor reports the output used and you can check the name on the rack.

Each browser keeps its own patches, ratings and settings. Opening the hosted site starts a separate library from the downloaded version. To move a sound between computers, export it and open the file in the corresponding editor. Use **Export** and **Open .zptc** for CDR+, or **Export JSON** and **Import** for QuadraVerb.

## LEAD–70

Open [LEAD–70](index.html?mode=lead) or choose it in the header. Plug the instrument into L/MONO or both stereo inputs, then route the outputs to a mixer or audio interface. Blue identifies the direct-input editor.

- **New patch** opens the complete library. Pick a module to create a named draft immediately. Click the patch name or description to change it. **Add module** extends the chain up to six slots, subject to the processor’s DSP limit.
- Any of the 149 effects can start a patch, including Line Selector. One-module Ping-Pong Delay is the first starter. New modules use their native defaults. Mix, Balance, wet and dry levels, Dry switches and output choices are editable wherever the model supplies them.
- **Module on/off** toggles the selected module in the draft. Line Selector routes around the remaining chain when off. **Module settings** changes the algorithm, position or individual values and can remove a module.
- Use the BPM field for patch tempo. Zoom’s built-in **Tap Tempo** utility takes one slot for footswitch tapping. You can also tap the circle in the editor. Each patch can have one BPM module. See the [Zoom manual](https://zoomcorp.com/manuals/ms-70cdrplus-en/) and [BPM module ID notes](https://github.com/thammer/stomphacks/blob/main/docs/effect-ids.md).
- Changes save automatically in a separate local bank. **Save copy** duplicates a patch. The two Zoom editors share ratings, usage counts and the chain display direction. **Export** downloads a .zptc file. **Open .zptc → Rebuild** or **Config → Rebuild locally** copies supported modules, values, bypass states, tempo and description with standard serial routing and level 100. Use **Export original** to keep an unmodified backup.
- To play the patch, select the destination on the CDR+ and use **Send patch → Confirm**. Readback checks the active edit buffer. With AUTO SAVE off, use **MENU → SAVE PATCH** on the unit to store the sound before switching memories. Sending does not change global settings.

The eight direct-input starters have file and simulation checks only. Run `node tests/lead.cjs` to test native defaults, ranges, bypass, tempo, patch files and simulated MIDI. The AUX–70 instructions below apply to the mixer-send editor.

## AUX–Q

For the Alesis QuadraVerb, open [AUX–Q](quadraverb.html) directly in Chrome. It shares the radar component and has a separate local patch bank. Q toggles Focus and Quad, and 1–4 focus individual modules. Click the module type to choose a flavor, or the patch name to edit its details. Drafts save in this browser. Export JSON saves a portable AUX–Q copy. The EQ sketch is illustrative. **Send patch → Confirm** loads the temporary edit buffer. Orbital Garden was displayed and auditioned on Plus firmware 2.02. Individual parameters have not been independently checked. See [transfer notes](quad/transfer.html) for cabling and saving.

## AUX–70

Open [index.html](index.html) directly in Chrome. Keep the adjacent JavaScript and CSS files together. There is no server, build step, account, network dependency or software audio engine. The MS-70CDR+ handles all audio processing. The radar chart edits the selected module. Each spoke runs from the minimum at the center to the maximum at the edge.

## Start with a pluck

1. Keep the synth on its usual mixer channel. Start with the return muted and aux level down. Connect a post-fader aux send to L/MONO. Bring the processor outputs back on a stereo return or a pair of line inputs panned left and right. Keep the return's own send to this aux fully down.
2. Select **Pulse Grid**. In the processor menu, turn **AUTO SAVE off** and choose a spare memory. The default on the processor is on. The processor can start with an empty patch.
3. Close other MIDI editors. Connect a USB data cable. **Config → Export original** makes an optional backup. Choose **Send patch → Confirm** and stay on this memory until verification finishes. Save on the processor before switching patches if you want to keep it.
4. Check for missing modules or DSP overload. Start at a low level. Listen to just the return, keeping the send active. A short synth pluck should produce the first repeat about 250 ms later, with no immediate attack. Restore the main channel and blend with the mixer. Mute the return before bypassing the processor, disabling the first module or changing patches.
5. For a pad, try **Glass Hall**. Its 42 ms pre-delay makes space for the attack. For softer movement try **Slow Drift**. Use **Backwash** for reverse swells into shimmer.

## Reading the chain

**← Zoom** matches the [Zoom display](https://zoomcorp.com/manuals/ms-70cdrplus-en/). Input is on the right, and the signal flows left. **Left to right →** flips the view. Both keep the same slot numbers, settings and file data. Slot 01 always processes the input first. In Backwash, Reverse Reverb (01) feeds Shimmer Reverb+ (02). Use **Module settings** to actually move a module.

To remove a module, select it in the chain and choose **Module settings → Remove module**. The change is saved immediately in the local bank. **Delete** removes an entire custom patch. If removal is unavailable, the dialog explains which module needs to stay or be replaced. The processor changes only after you use **Send patch → Confirm**.

**Config** reads the current edit buffer. For a multi-module patch with the same name as the editor it compares the module IDs in order and flags reversed or different chains. Saving a patch to memory is a separate step on the processor.

## From mono digital synth to stereo return

Choose **New patch** and select a chain. The editor fills in a name and a description. Edit either before creating your copy. These starters leave the original bank alone.

| Starter | Processing order from input to output | Try it with |
| --- | --- | --- |
| [Ping-Pong](presets/Ping-Pong.70cdrp.zptc) | Slap Back Delay → Ping-Pong Delay | A clean 250 ms tap followed by alternating stereo repeats |
| [Glass Orchard](presets/Glass%20Orchard.70cdrp.zptc) | Reverse Reverb → Particle Reverb (Mono off) | Short FM bells with space between notes |
| [Bent Silk](presets/Bent%20Silk.70cdrp.zptc) | Tri Chorus → Random Filter → Stereo Chorus | A sustained, bright mono wavetable patch |
| [Pixel Ferry](presets/Pixel%20Ferry.70cdrp.zptc) | Lo-Fi Reverb → Ping-Pong Delay | A sparse, clocked sequence |

For alternating echoes, choose **New patch → Ping-Pong → Create patch**. The editor opens on Ping-Pong Delay in slot 02. The first module provides a single tap with Dry off because Zoom’s P-P Delay has no separate dry control. With an existing wet first stage, use **Add module** and search for `pingpong`, `ping pong` or `P-P Delay`.

The first-slot picker searches all 149 modules. Badges identify modules that need a later slot. The orange filter strip lists active filters and how many matches they hide. **Clear filters** keeps the search text.

For a different chain, open **Module library**. Combine **Lush**, **Quirky** and **Stereo / pan** for five suggested finishes. A stereo badge indicates a stereo option or left/right motion. Some modes put the incoming signal on one side and the new voice on the other. New placements favor stereo options where defined. Later processing can collapse the image, so try a stereo module last and use both outputs. A stereo badge alone cannot guarantee width on every source or setting.

The library shows all 149 module definitions in the local backup with original SVG glyphs, synth suggestions and individual links to the [Zoom FX list](https://zoomcorp.com/media/documents/E_MS-70CDRplus_FX-list.pdf). Only the manual links need a network connection. When Zoom names a specific piece of gear, the description ends with a cue such as **Think: EH Small Stone**. The cue includes the mode or preset when specified. Search by gear, module name, Zoom abbreviation, description or illustration. For example, “DD20” finds Smooth Delay and “mortar” finds Bit Crusher. Hover over a drawing for its title. See the [complete glyph sheet](module-glyphs.svg) for all 149 designs. **Synth picks** is an editorial order. Click a star to give a personal 1–5 rating. Click the same star to clear it. **Top rated** breaks ties by number of uses, **Most used** breaks ties by rating, then both use alphabetical order.

Each added module, applied replacement or slot in a newly created patch counts as one use. Counts begin with this version. Browsing, cancelling, tweaking, moving, copying, rebuilding and MIDI activity leave the counts alone. Removing a module keeps the history. Ratings and counts live in this browser alongside the bank, separately from patch files and processor memory.

## Make a patch

Click the patch name or its description, then choose **Save details**. An empty field shows **Add description**. The editor accepts a single line of up to 124 printable ASCII characters, matching the longest English description in the reference bank. Clearing the description is supported. Descriptions stay with local copies, exported files and full-patch sends. **Parameters only** leaves the processor’s description unchanged.

The heading above the radar identifies the selected module and its slot. Selecting another slot updates the heading and controls without changing the patch description.

- **New patch** starts with a choice of 18 modules with independent dry switches or dry levels. Slot 1 is enabled with DRY off. All further modules process that signal in series. A downstream MIX control can pass the previous module’s signal along with the new one. MIX alone is not evidence that the original synth signal has been removed.
- **Add module** offers 148 selectable modules. Line Selector is shown for reference because its bypass routing is outside the serial editor. Drive Echo's DRY setting changes preamp coloration and cannot mute the original signal, so Drive Echo is available after slot 1. Click any slot to edit it. Click a spoke to jump to a value, or drag its point along that axis. Hold Shift while dragging for fine adjustment. Edit a number directly or use the arrow keys. Switches stay separate from the numeric axes. Models with one or two adjustable numbers use horizontal sliders. More than seven axes are split over two pages. A **#** marks a raw parameter index, including many tempo-linked delay times. Check the processor display for the exact subdivision or value. A raw index is not a time in milliseconds. **Module settings** changes the algorithm and lets you reorder or remove modules. A move that would lose the wet first stage is unavailable. Slap Back uses manual time, 1–300 ms.
- The six-slot limit is structural. Available DSP varies by combination. Check the actual processor before using a new patch live.
- Edits stay in the current browser's local storage when available. Moving the app, changing browsers or clearing site data can lose local patches. **Save copy** duplicates a patch locally. **Export** downloads a standalone .70cdrp.zptc. The [presets](presets/) folder contains the eight original patches and four stereo starters.
- **Open .zptc** inspects one or more files. **Rebuild** makes a new copy only for supported, fully enabled chains with an appropriate first stage. It turns dry switches off and dry levels down and rebuilds the settings at level 100, 120 BPM with default routing. It keeps the English description (TXE1) within the editor limit. Other metadata is not retained. Keep the source files.

## Hardware scope

The MIDI adapter recognizes the shared **ZOOM MS Plus Series** port on macOS and model-specific MS-70CDR+ names. It requires a single matching input and output and verifies the MS-70CDR+ identity 52 6E 00 26 00. If more than one candidate is present, disconnect the extra MS Plus devices and retry.

- **Send patch → Confirm** loads the local name, description, chain and values into the processor’s current edit buffer, using standard routing, level 100 and 120 BPM. It works from an empty patch and replaces any unsaved edits there.
- **Parameters only** is offered for matching enabled chains. It keeps the existing name, description, level, tempo and routing.
- The editor checks the memory number when reported, re-reads the current patch before sending, rejects changed data and checks the module chain and values after sending. It does not write a bank or change global settings. AUTO SAVE can persist edits when on. Leave it off during testing. The editor leaves that setting alone.

Hardware checks on an MS-70CDR+ via Chrome on macOS confirmed identity, current-patch reads, and full upload and readback of Glass Hall and Backwash from empty patches. On memory 98 a second read confirmed both Backwash slots and DRY off in slot 01. Parameter-only sends and description transfers have simulation coverage. Audio, available DSP for arbitrary combinations and external editor import have not been verified.

## Implementation and checks

This is an independent, offline implementation based on Waveformer’s [Zoom Explorer](https://github.com/thammer/zoom-explorer) protocol documentation and [ZoomPatch.ts](https://github.com/thammer/zoom-explorer/blob/main/src/ZoomPatch.ts) PTCF layout. It uses MS+ messages 64 13 / 64 12 for current-patch reads and 64 20 for parameter edits. It follows [ZoomDevice.ts](https://github.com/thammer/zoom-explorer/blob/main/src/ZoomDevice.ts) for the 28 current-patch transfer with 848 bytes of padded data packed into MIDI-safe groups. Module IDs, indices and parameter ranges were cross-checked against MS-70CDR+ backup data and the [Zoom FX list](https://zoomcorp.com/media/documents/E_MS-70CDRplus_FX-list.pdf). See the [Zoom manual](https://zoomcorp.com/manuals/ms-70cdrplus-en/) for saving and cabling. No firmware or existing patch bank is bundled.

The module tables come from the local MS-70CDR+ backup. To regenerate them from the same backup, run `node tools/catalog.cjs "/path/to/backup"`. This reads ZD2 metadata. The independent SVG drawings in `glyphs.js` use the Zoom module codes as keys. Run `node tools/glyph-sheet.cjs` to rebuild the labeled sheet. Module descriptions and listening suggestions are in `guide.js`. The expanded algorithms and starter sounds have file and simulation checks only. Audition them with the return low before live use.

Optional developer checks require Node.js only. Run `node tests/check.cjs` to test file round trips, wet-first validation and simulated MIDI. Append a directory path containing native .zptc files to check decoding against a backup. Run `node tests/quad.cjs` for the QuadraVerb and `node tests/deploy.cjs` for the shared controls. Tests do not connect to MIDI ports.
