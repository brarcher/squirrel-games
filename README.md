# Squirrel Games

A growing collection of local-first browser games starring squirrels. These games are vibecoded imagination explorations of games involving squirrels—built to be playful, cozy, kid-friendly, and playable completely locally with zero external network dependencies.

**Play online now (no setup required):** https://brarcher.github.io/squirrel-games/

## Games

### Squirrel Wash Simulator (`/squirrel-wash-simulator/` · [Play Online](https://brarcher.github.io/squirrel-games/squirrel-wash-simulator/))
Start out as a broke backyard squirrel washer with worn-out gear and build a worldwide squirrel-washing business!

- **Hands-on 6-step washing:** Wet, shampoo, scrub away mud (and Cheeto dust!), rinse, dry (towel or hair dryer—watch out for squirrel stress on High!), and style with a comb or hair gel.
- **Squirrel personalities & wishes:** Each squirrel arrives with a punny name, fur color, personality, and 1–2 visual Wish Badges for bonus nut tips—plus rare VIP **Chez Cheeto Fingerz** tipping valuable diamond jewelry!
- **Two-currency economy:** Convert squirrel nuts and found human treasures into cash through upgradeable outlets (from Sidewalk Acorn Flour up to Local Bakery Wholesale and the Squirrelville Auction House, with optional Auto-Sell).
- **7-phase business development journey:** Upgrade your gear, unlock your indoor **Storefront Salon**, set prices & learn supply and demand, hire staff for Tub #2, build an **Automated Squirrel-Wash Tunnel**, open branches across the **Squirrelville Town Map**, build your own **Brand & Supply Chain Factories**, license **Regional Franchises**, and fund **Community Legacy** landmarks for the optional Golden Acorn Empire Trophy.
- **100% local:** Synthesized 16-bit cartoon chiptune music & SFX via Web Audio API, single-slot `localStorage` auto-save, and strict local-only `Content-Security-Policy` headers (`connect-src 'none'`).

### Squirrel Quest (`/squirrel-quest/` · [Play Online](https://brarcher.github.io/squirrel-games/squirrel-quest/))
An HD-2D side-scrolling roguelike adventure following **Pip**, a scarf-wearing squirrel hero fighting through themed stages to restore peace to the world!

- **Procedurally varied themed stages:** Explore **The Grassland**, **The Forest**, **The Ocean** (underwater swimming!), **The Volcano**, **The Mine** (3-floor cavern), **The Snowy Peaks**, and **The Dreary Swamp**—each with unique mechanics, enemies, minibosses, stage bosses, and custom Web Audio soundtracks.
- **RPG progression & roguelike perks:** Battle with sword and bow, save healing potions for tough fights, level up with stat boosts at the end of each stage, pick roguelike perks, and resume automatically from your latest stage checkpoint via `localStorage`.

## Building & Running

This workspace uses **Bazel** (pinned in `.bazelversion`).

- **Build the web bundle (default target):**
  ```sh
  bazel build //:default
  ```
- **Run the local development webserver** (defaults to `http://127.0.0.1:8000`):
  ```sh
  bazel run //:serve
  ```
  Then open http://127.0.0.1:8000 to view the **Squirrel Games** hub menu and launch any game.
  *(Override the port with `PORT=9000 bazel run //:serve` or `bazel run //:serve -- --port 9000`.)*
- **Run unit tests:**
  ```sh
  bazel test //...
  ```
  Or directly with Node.js:
  ```sh
  node --test docs/squirrel-wash-simulator/test/*.test.mjs docs/squirrel-quest/test/*.test.mjs
  ```

## Hosting on GitHub Pages

The live site is hosted at https://brarcher.github.io/squirrel-games/.

All site files live directly in `docs/` using pure static HTML, CSS, SVG, and ES Modules with relative paths (no build step required):

1. Push this repository to GitHub.
2. Open **Settings → Pages → Build and deployment**.
3. Set **Source** to **Deploy from a branch**, choose **`main`** and **`/docs`**, and click **Save**.

## License

This project is licensed under the **BSD 3-Clause License**. See [LICENSE](LICENSE) for full details.
