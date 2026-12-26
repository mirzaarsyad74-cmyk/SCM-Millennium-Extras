# SCM Millennium Extras

Unified public repository for the optional Steam Millennium theme and plugins auto-managed by **SteamCloudManager (SCM)**:

| Item | Folder | Version | Customizations | Upstream / License |
| :--- | :--- | :--- | :--- | :--- |
| **Glass Dusk** | `glass-dusk/` | `2.2.1` | Horizontal Store buttons (SUO / SteamTools / Restart Steam / PCGW / SteamDB), readable frosted breadcrumb pill, raised cover layout, Library `Guide` pill & modal styling, auto-rotate `6s` Store slideshow | [Yareli0i/glass-dusk](https://github.com/Yareli0i/glass-dusk) (MIT) |
| **HLTB for Steam** | `hltb-for-millennium/` | `2.3.1` | Unmodified upstream release | [jcdoll/hltb-millennium-plugin](https://github.com/jcdoll/hltb-millennium-plugin) (MIT) |
| **Achievement Styles** | `achievement-styles/` | `1.0.2` | Locked to Xbox style, Xbox logo replaced with Steam logo, Steam Native palette (`#171a21` / `#1b2838` / `#66c0f4`), color picker removed | [lokalizator-repo/Achievement-Styles](https://github.com/lokalizator-repo/Achievement-Styles) (MIT) |

## Updating & Publishing a New Release

1. Edit any file under `glass-dusk/`, `hltb-for-millennium/`, or `achievement-styles/`.
2. Update the version number in the relevant `skin.json`, `plugin.json`, or `millennium.toml`.
3. Commit and push a new tag (e.g. `git tag v1.0.1 && git push origin main --tags`).
4. GitHub Actions automatically builds `trophy-styles.star`, packages `glass-dusk.zip` and `hltb-for-millennium.zip`, generates `catalog.json` with SHA-256 checksums, and publishes the Release.
5. **SteamCloudManager** checks `releases/latest/download/catalog.json` and auto-updates users automatically.
