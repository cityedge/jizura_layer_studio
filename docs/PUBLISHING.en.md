# Packaging and publishing

## Publishing v1.6.0

Publish the contents of the new `upload/` folder and tag that commit `v1.6.0`. Attach `JIZURA-Layer-Studio-v1.6.0.zip` to the new release. Use the 1.6.0 entry in `CHANGELOG.md` for the release description. Keep the v1.5.5 tag, release and ZIP available.

After publication, check the **v1.6.0** header in both languages and open each manual from **User guide**.

Switch a project from 16:9 at 30 fps to 9:16 at 60 fps. Check that the layout adapts while each cut keeps its effects and colors. Save a new JSON copy, reopen it, switch back to the original settings and check again. Replace a single hold effect in Detailed mode and verify that the exported video preserves the other effects and colors.

Fine-tune the colors, redraw a cue, turn off Snap to beat and save a project JSON file. In another tab, open the JSON and reload the original song, background video and external spectrum files one at a time. At each step, check the saved cuts, effects, colors and snap setting. While paused, use Shift+Left/Right to check that the video and custom band update together.

Open **Blacklist…** beside **Motion library…**, exclude one part in the current cut, then return it to future draws using **Allow again**. To check the JSON round trip, export the list before removing the entry, then choose **Merge from JSON…** to restore it.

For existing workflows, verify Binary/Alpha modes, background color opacity, decorative-number hiding (preserving lyrics and [timestamp]), themes with cue keys 0–9, JSON restoration of settings and fillers, and short pair/simple MP4 exports including titles. The manuals include the Difference-based alpha compositing workflow. The legacy deletion instructions below cover obsolete files left from earlier multilingual releases.

Publish this derivative as an independent repository without GitHub Fork, git push or upstream synchronization. Preserve the original copyright, MIT license and third-party notices.


For v1.5.3, drag a custom band and toggle it for one subtitle. Set different landscape and portrait positions, reset one orientation, undo the reset, reopen the project JSON and export a short MP4.

Checks for the v1.5.2 features

- With no saved preference, looping starts Off. Whole-piece/line/cut/Off choices survive reload and Reset project.
- When SRT cues end before the song, whole-piece looping plays the outro and returns to zero. Seek into the outro and check slow and Legacy 1× playback too.
- Alpha-mode native spectrum edges have no baked dark fringe; external spectrum grayscale mattes preserve coverage. Verify previews, simple videos and pair exports; Binary behavior stays unchanged.

Also verify the v1.5.1 features:

- Apply global motion pitch with Auto-compose or the Motion pitch partial-change button. Apply the separate cue value with key 8, and confirm global application clears local pitch overrides except on locked cues.
- Subtitle timestamps, audio and beats remain unchanged at ×0.3, ×1.0 and ×1.2. Undo/Redo, JSON reopening and motion-library save/apply retain pitch.
- Palette changes the primary color across the style's supported range, while Palette fine-tune retains it. Include the Horror theme in this check.

Also verify the v1.5.0 additions:

- User-theme creation, distribution controls and JSON transfer; deleting a theme preserves applied cue settings and the key 9 baseline.
- Motion-library save, audition, apply, rename, delete and JSON import. Applied cues remain independent of collection edits.
- Global Palette, Palette fine-tune and Fonts; cue key 7; chronological global/cue Undo/Redo; palettes and cut structure after reopening JSON.
- Installed-font listing and fallback name entry; title sizing in 0.5% steps.
- Reset project clears current media, cues and history while retaining shared user themes and motions.

Also check stable center-pane offset during card changes, technique selection, seeking/dragging the last timeline cue, and Mobile mode.

## Create the upload folder

From the repository root, using Python 3.10 or later (standard library only):

```text
python tools/package_release.py
```

Use the Python executable for your environment. The script rebuilds all HTML editions and creates a new timestamped directory under `dist/`. Use `--output PATH` to choose another parent directory. It does not overwrite previous bundles or perform Git/network operations.

- `upload/`: app, source, documentation and licenses.
- `UPLOAD_README.txt`: destination instructions.
- `SHA256SUMS.txt`: hashes of files in `upload/`.

An allowlist excludes Git history, virtual environments, input media, generated tests and upstream AE/CEP distributions. The included source and build scripts can rebuild the published HTML.

## Upload to GitHub

1. Create an independent repository in your account, for example `JIZURA-layer-studio`. Do not use Fork; automatic README/license creation is unnecessary.
2. Drag the **contents** of `upload/` into the repository upload screen. Keep `index.html`, `README.md` and `LICENSE` at repository root, not inside an `upload/` folder.
3. Upload in batches if necessary: root files, then `app/`, `src/`, each language folder, etc. Browser uploads are limited to 25 MiB per file and 100 files at a time.
4. Use the web page’s “Commit changes” action. No local git push is needed.
5. Check the file paths, including `en/index.html`.

See [GitHub’s upload instructions](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository).

## Optional GitHub Pages

After all files are uploaded, go to Settings → Pages, choose “Deploy from a branch”, the uploaded branch (usually main), and `/ (root)`. Pages availability depends on your plan and repository visibility. Open the URL GitHub provides after deployment. Test language switching, both dialogs and a short MP4 pair export on that URL. Allow multiple downloads when prompted, or use the individual save links.

See [GitHub’s Pages source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

For updates, change source, VERSION and CHANGELOG, test, generate a new bundle and manually upload its files. Delete obsolete/renamed files on GitHub too; uploads alone do not remove them. Verify the displayed version after Pages updates. Local commits can remain private recovery records. Upstream updates are optional.

## Updating the old language editions

When updating from layer.13 / layer.14 to the Japanese/English edition, upload the new files, then delete the 18 obsolete paths in `DELETE_FROM_REPOSITORY.txt`. The same list is stored in [tools/obsolete_files.txt](../tools/obsolete_files.txt). Skip absent files. The list covers five old language HTML files, three README translations and ten translation sources. Do not delete the entire `app/` folder.

Open each old file on GitHub and use the top-right menu → Delete file → Commit changes. If an old language directory contains only the obsolete HTML, use Delete directory instead. Review the deletion before committing. The new language menu should contain only Japanese and English. Old files left online still serve the old app at their URLs; uploading alone does not remove them. You do not need to recreate the repository.

See [GitHub's file and directory deletion instructions](https://docs.github.com/en/repositories/working-with-files/managing-files/deleting-files-in-a-repository).

## Site URL

The default canonical and OG URL is https://cityedge.github.io/jizura_layer_studio/. Language links are relative. Override `JIZURA_SITE_URL` for another site, or set it to an empty string to omit site metadata.

Edit identity in `app/publication.py` and `app/body.html`, and guides in `app/guide.ja.html` and `app/guide.en.html`. Full notices are embedded from LICENSE and THIRD_PARTY_NOTICES.md at build time. Do not edit generated HTML alone.

## Release ZIP and site URL

Packaging also creates a ZIP with `index.html` at archive root. Attach it to GitHub Releases; upload the extracted files to update Pages. Preserve the Mediabunny source archive and license. The default canonical/OG site URL is https://cityedge.github.io/jizura_layer_studio/; override `JIZURA_SITE_URL` for a different site or set it to an empty string to omit these tags.
