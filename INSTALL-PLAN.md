# Vault build plan (run tonight once the Mac is linked)

Goal: the user's vault looks like the setups on TikTok, a glowing "spider web" graph,
plus web clipping and plugins. Target vault: ~/Documents/Claude Brain (also Personal OS if linked).
Follow the vault's "06 Claude/How Claude Uses This Vault" note.

## 0. Safety first
- Back up `.obsidian/` of each vault to `.obsidian.backup-YYYYMMDD/` before touching it.
- Never overwrite existing notes; merge settings JSON instead of replacing it.
- Ask the user to quit Obsidian before writing config, then reopen.

## 1. Plugins (kit: plugins/, ids = folder names)
Copy each folder into `<vault>/.obsidian/plugins/<id>/`, then add the ids to
`.obsidian/community-plugins.json` (merge). The user must turn off Restricted mode once
(Settings > Community plugins), which Obsidian requires.
- 3d-graph-new: spinning 3D web (the TikTok look)
- brain-graph: 2D/3D "brain" graph with pulses along links
- dataview: live tables/lists from notes
- obsidian-tasks-plugin: tasks across the vault
- calendar: daily-note calendar in the sidebar
- homepage: open the Home dashboard on launch
- obsidian-custom-frames: embed websites (YouTube Studio, Buffer, TikTok Studio) as panes
- obsidian-excalidraw-plugin: drawings/diagrams
- obsidian-kanban: content pipeline board
- templater-obsidian: note templates
- obsidian-icon-folder (Iconize): folder icons
- obsidian-style-settings: theme tweaks
Theme: themes/Minimal -> `.obsidian/themes/Minimal/`, set "cssTheme":"Minimal" in appearance.json, dark mode.

## 2. Spider-web graph
- graph.json: see kit/graph.json (thin lines, small nodes, long links, strong repel,
  tags shown as nodes, orphans hidden, one color group per top-level folder).
  Fill color groups from the real folder names.
- The web only looks like a web if notes LINK to each other. Do a linking pass:
  - a Home note linking every area/project hub;
  - one hub note (MOC) per area/project linking its notes;
  - add [[links]] between related notes (people, tools, platforms, topics) and a few shared
    tags (#hardhat, #youtube, #tiktok, #instagram, #tool, #idea);
  - create small "concept" notes that many notes point to (e.g. Buffer, Windsor, Speko,
    Edward voice, GRODT engine, YouTube, TikTok, Instagram), which become the web's hubs.
- Open the 3D graph and Brain Graph, screenshot, adjust forces until it reads as a web.

## 3. Saving websites
- Obsidian Web Clipper (Chrome extension, official, free): user installs it; set vault +
  a "Clippings" folder; add a template "Hard Hat research" (title, url, author, date,
  tags: [clipping, hardhat], highlights) -> kit/webclipper-hardhat-template.json.
- Custom Frames: add YouTube Studio, Buffer, TikTok Studio as frames.

## 4. Dashboards (Bases + Dataview)
- Home.md: links to hubs, today's tasks (Tasks query), recent clippings (Dataview), calendar.
- Hard Hat post tracker (.base): one note per post with date, platform, topic, format, views,
  likes, saves, shares, follows; views: table by date, gallery, by platform.
- Content pipeline (Kanban): Ideas -> Scripting -> Rendering -> Scheduled -> Posted.

## 5. Show the user
- Screenshot the 3D graph and Home; send them; explain how to open each view.
