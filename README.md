# Dory

<p align="center">
  <img src="docs/dory.png" alt="Dory, a blue tang in pixel art" width="240">
</p>

Like the fish from _Finding Nemo_, you keep forgetting things: here, the desktop, text and shell shortcuts that would make you faster. Dory is a GNOME Shell extension that keeps them one click away in the top bar.

- A keyboard icon in the top bar opens a menu grouped by topic: the GNOME desktop, screenshots, text in any app, and the shell (bash and zsh).
- Add your own shortcuts in the settings window, or with `gsettings` and Home Manager. Turn the built-in shortcuts off if you only want yours.
- **Ctrl+Alt+Super+S** opens the menu from anywhere, even while an auto-hiding top bar is hidden.
- Hovering a row (or reaching it with the keyboard) shows its details. Details appear below the full label when the label is too long for the menu.
- At most one section is open at a time. The menu keeps a fixed width; click a header to open or close its section.
- It is a native GNOME popup menu and follows the light and dark styles.

Requires GNOME Shell 49 or 50.

![Dory's menu open in the top bar, with the fzf section expanded](docs/screenshot.png)

## Usage

Click the keyboard icon in the GNOME top bar to browse shortcuts. Use **Ctrl+Alt+Super+S** to open the menu from anywhere.

Open the settings window using **Edit shortcuts…** in the menu, the Extensions app, or:

```sh
gnome-extensions prefs dory@mowerick.github.io
```

In settings, you can:

- turn the built-in shortcuts off, or copy them into your own shortcuts to change or remove individual entries;
- add, edit, reorder and remove sections and shortcuts;
- add optional details that appear on hover;
- import sections from a JSON file and export your own configuration.

The menu updates as soon as anything changes; there is nothing to restart.

## Custom shortcut format

Your sections use the same format as the built-in [`shortcuts.json`](shortcuts.json):

```json
[
  {
    "title": "Shell (bash and zsh)",
    "icon": "utilities-terminal-symbolic",
    "items": [
      {
        "keys": ["Ctrl", "W"],
        "label": "Delete the previous word",
        "details": "Deletes the word left of the cursor; Ctrl+Y pastes it back."
      }
    ]
  }
]
```

Each section has these fields:

| Field   | Meaning                                                                                              |
| ------- | ---------------------------------------------------------------------------------------------------- |
| `title` | The section header.                                                                                  |
| `icon`  | An icon name from your icon theme, preferably a symbolic icon such as `utilities-terminal-symbolic`. |
| `items` | The rows, in menu order.                                                                             |

Each row has these fields:

| Field      | Required | Meaning                                                                       |
| ---------- | -------- | ----------------------------------------------------------------------------- |
| `keys`     | No       | The keycap shown on the right of the row. Omit it for a row without a keycap. |
| `label`    | Yes      | The row text.                                                                 |
| `details`  | No       | A longer explanation shown when hovering over or keyboard-focusing the row.   |
| `sequence` | No       | Set to `true` when the combinations in `keys` are pressed one after another.  |

### `keys` syntax

`keys` accepts the following forms:

| Write                                                    | Means                                      | Shown as                      |
| -------------------------------------------------------- | ------------------------------------------ | ----------------------------- |
| `["Ctrl", "R"]`                                          | One combination; keys are joined with `+`. | `Ctrl + R`                    |
| `[["Ctrl", "A"], ["Ctrl", "E"]]`                         | Alternatives.                              | `Ctrl + A / E`                |
| `[["Ctrl", "Z"], ["Ctrl", "Shift", "Z"]]`                | Alternatives with different modifiers.     | `Ctrl + Z / Ctrl + Shift + Z` |
| `[["Ctrl", "X"], ["Ctrl", "E"]]` with `"sequence": true` | Combinations pressed one after another.    | `Ctrl + X Ctrl + E`           |
| `"Ctrl+A / Ctrl+E"`                                      | Text form used in the settings window.     | `Ctrl + A / E`                |

Alternatives that share modifiers are shortened in the keycap. Other key names are shown as written, except these names, which are drawn using GNOME symbolic icons:

| Write          | Icon                   |
| -------------- | ---------------------- |
| `larrow`       | `go-previous-symbolic` |
| `rarrow`       | `go-next-symbolic`     |
| `uarrow`       | `go-up-symbolic`       |
| `darrow`       | `go-down-symbolic`     |
| `+` or `plus`  | `list-add-symbolic`    |
| `-` or `minus` | `list-remove-symbolic` |

The built-in list contains GNOME's default bindings and the standard Emacs-style line editing shortcuts for bash and zsh.

### Section icons

Each section's `icon` is drawn beside its title. Use a symbolic icon (a name ending in `-symbolic`) so it uses the menu's text colour and follows light and dark styles. Any symbolic icon in your theme should work. Examples from GNOME's default Adwaita theme:

| Icon name                          | For example                |
| ---------------------------------- | -------------------------- |
| `input-keyboard-symbolic`          | General keyboard shortcuts |
| `utilities-terminal-symbolic`      | Shell and terminal         |
| `accessories-text-editor-symbolic` | Editors                    |
| `document-edit-symbolic`           | Text editing               |
| `web-browser-symbolic`             | Browser                    |
| `folder-symbolic`                  | Files                      |
| `edit-find-symbolic`               | Searching                  |
| `camera-photo-symbolic`            | Screenshots                |
| `video-display-symbolic`           | Windows and displays       |
| `media-playback-start-symbolic`    | Media players              |
| `applications-games-symbolic`      | Games                      |
| `preferences-system-symbolic`      | System and settings        |

To find more icons:

- [Icon Library](https://flathub.org/apps/org.gnome.design.IconLibrary) is a GNOME app that shows symbolic icons, supports searching, and copies icon names.
- Browse [Adwaita symbolic icons](https://gitlab.gnome.org/GNOME/adwaita-icon-theme/-/tree/master/Adwaita/symbolic), organized into folders such as `actions`, `apps` and `devices`.
- The [Icon Naming Specification](https://specifications.freedesktop.org/icon-naming-spec/latest/) lists standard names provided by icon themes.

If `icon` is omitted or empty, Dory uses `input-keyboard-symbolic`. If your theme does not contain a name, GNOME displays its missing-image icon; the settings window flags unknown names while you type. The icons inside keycaps are separate from section icons; only arrow, plus and minus keys get symbolic icons as described above.

## Configure with `gsettings`

The settings window stores configuration in two keys, which you can also set directly:

| Key                      | Type    | Default | Meaning                                                    |
| ------------------------ | ------- | ------- | ---------------------------------------------------------- |
| `show-default-shortcuts` | Boolean | `true`  | Whether to show the built-in sections.                     |
| `custom-shortcuts`       | String  | `'[]'`  | Your sections as JSON, listed after the built-in sections. |

For example, to add a Git section:

```sh
gsettings --schemadir ~/.local/share/gnome-shell/extensions/dory@mowerick.github.io/schemas \
  set org.gnome.shell.extensions.dory custom-shortcuts \
  '[{"title":"Git","icon":"utilities-terminal-symbolic","items":[{"keys":["Ctrl","G"],"label":"Open lazygit"}]}]'
```

Entries that cannot be read are skipped and logged with `journalctl --user -g Dory` rather than breaking the menu. The settings window shows how many entries were skipped.

## Change the menu shortcut

The default shortcut is **Ctrl+Alt+Super+S**. Change it with:

```sh
gsettings --schemadir ~/.local/share/gnome-shell/extensions/dory@mowerick.github.io/schemas \
  set org.gnome.shell.extensions.dory toggle-menu "['<Control><Alt><Super>s']"
```

## Install

### Manual installation

Manual installation requires Node.js and `glib-compile-schemas`.

```sh
npm ci
npm run install-local
```

On GNOME Wayland, new extensions are only picked up at login, so log out and back in. Then enable Dory:

```sh
gnome-extensions enable dory@mowerick.github.io
```

### Home Manager configuration

Home Manager can manage custom shortcuts through dconf:

```nix
dconf.settings."org/gnome/shell/extensions/dory" = {
  show-default-shortcuts = true;
  custom-shortcuts = builtins.toJSON [
    {
      title = "Git";
      icon = "utilities-terminal-symbolic";
      items = [
        {
          keys = [ "Ctrl" "G" ];
          label = "Open lazygit";
          details = "Opens lazygit in the current repository."; # shown on hover
        }
        {
          keys = [ [ "Alt" "larrow" ] [ "Alt" "rarrow" ] ];
          label = "Previous / next hunk";
        }
      ];
    }
  ];
};
```

Home Manager writes these keys on every switch, so changes made in the settings window last only until the next switch.

## Development

GNOME Shell on Wayland only loads new extension code at login. Instead of logging out after every change, run a second GNOME Shell in a window and restart that.

Once, enable the extension (this works before GNOME Shell has seen it):

```sh
gsettings set org.gnome.shell enabled-extensions \
  "$(gsettings get org.gnome.shell enabled-extensions | sed "s/]$/, 'dory@mowerick.github.io']/")"
```

After each change, build, install and start a nested shell:

```sh
npm run dev
```

The shell opens in a 1600×900 window and prints extension errors and `console.log` output to the terminal. Close the window to stop it.

Useful checks and packaging commands:

- `npm run check` type-checks without building.
- `npm run lint` runs ESLint and Prettier.
- `npm run pack` builds the zip for extensions.gnome.org. It requires `zip`, which `nix develop` provides.

The extension is written in TypeScript under `src/` and compiled to `dist/`, which is what gets installed:

| Path               | Contents                                                                  |
| ------------------ | ------------------------------------------------------------------------- |
| `src/extension.ts` | Entry point; GNOME Shell loads it as `extension.js`.                      |
| `src/prefs.ts`     | Settings window entry point, loaded as `prefs.js`.                        |
| `src/prefs/`       | Settings window, shortcut editing, import and export.                     |
| `src/menu/`        | Menu contents, sections accordion and rows.                               |
| `src/shortcuts/`   | Shortcut format, types, validation and keycap formatting; shared by both. |
| `src/ui/`          | Tooltip for cut-off labels.                                               |
| `src/panel/`       | Handling an auto-hidden top bar while the menu is open.                   |

### Releasing

1. Raise `version-name` in `metadata.json` to the next version, then commit and push to `main`.
2. Tag that commit with the same version and push the tag:

   ```sh
   git tag v2 && git push origin v2
   ```

   GitHub Actions checks and builds it, then publishes a release with the zip attached. The release fails if the tag does not match `version-name` or is not on `main`.

3. Download the zip from the release and upload it at [extensions.gnome.org/upload](https://extensions.gnome.org/upload/), where it waits for review.

## Nix

### Nix flake

Add Dory as an input and install the package with Home Manager:

```nix
{
  inputs.dory.url = "github:Mowerick/Dory";

  # Home Manager
  home.packages = [ inputs.dory.packages.${pkgs.stdenv.hostPlatform.system}.default ];
  dconf.settings."org/gnome/shell".enabled-extensions = [ "dory@mowerick.github.io" ];
}
```

Alternatively, `overlays.default` adds it as `pkgs.gnomeExtensions.dory`.

### Development shell

`nix develop` provides the development dependencies, including Node.js, `glib-compile-schemas`, and `zip`.
