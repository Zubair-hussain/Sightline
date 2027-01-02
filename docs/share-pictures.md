# Share pictures (Open Graph images)

Makes the picture people see when a link is shared on Facebook, LinkedIn, X, WhatsApp or Slack.

| Where | How to open it |
|---|---|
| Mac and Linux app, and sightaud.com/app on a Mac or Linux computer | Free tools → Share picture maker |
| The website, on every computer and phone | [sightaud.com/tools/og-checker](https://sightaud.com/tools/og-checker) → Generate an image |
| Command line, on every system, from version 1.3.0 | `npx @zubair-hussain/sightline og "My title"` |
| AI apps (MCP) | The `make_og_image` tool, from 1.3.0 |
| Hugging Face | The [demo page](https://huggingface.co/spaces/zubairH123/sightline-og) |

It isn't in the Windows app. On Windows, use the website or the command line.

## Two ways to make the picture

| | Sightline OG | Nano Banana 3 |
|---|---|---|
| Runs | On your computer, also offline | At Google, through Netlify |
| Costs | Nothing | About 3 US cents a picture |
| What it does | A small model picks the topic, feeling and colour from your words. Code then draws the background and the illustration | Google's image model paints the background |
| The words | Drawn by code, always exact | The same: the AI is told to paint no text |
| Leaves your computer | Nothing | The title, your wishes, and the picture when you change one |

Sightline OG is a small text model that makes design choices. It doesn't paint pictures itself.

## What it can do

- Exact text in any language, including right-to-left ones
- 10 backgrounds, 20 illustrations, 6 layouts and 8 feelings, so one title gives many designs
- Changes in plain English, one after another: `darker, bigger title, text in the middle, mountains`
- Sizes: Open Graph 1200x630, X 1600x900, LinkedIn 1200x627, square 1080x1080, portrait 1080x1350, story 1080x1920, Pinterest 1000x1500
- Your own photo and logo; from a page address it takes the title, description, brand colour and logo
- An SVG with separate layers for the background, the art, the words and the logo

What it can't do yet: cut an object out of a photo, repair a photo, or make 4K and 8K pictures. The model reads English best. When it isn't sure what a title is about, it leaves the illustration out. To choose one yourself, write `travel illustration` in the change box or use `--topic travel`.

## Command line

```
sightline og "48 hours in Lisbon" --subtitle "What to see first" --site hello.com
sightline og https://your-site.com --count 4
sightline og "Summer sale" --prompt "playful, orange" --size square --out sale.png
sightline og "Summer sale" --edit "darker, bigger title, no illustration"
sightline og "Summer sale" --out sale.svg
sightline og "Summer sale" --ai
```

`sightline og --help` lists every option. `--ai` uses your own `GEMINI_API_KEY` when it is set, and Google bills you. Without a key it asks Sightline's shared allowance.

Letters that Lexend doesn't have come from the fonts of your system. If a letter is missing, add a font with `--font file.ttf`.

## The Netlify function (for the owner)

`weekly/netlify/functions/picture.mts` asks Nano Banana 3 through [Netlify's AI Gateway](https://docs.netlify.com/build/ai-gateway/overview/). Netlify gives it the key by itself, so there is no key to add. It is off until you turn it on, because every picture uses credits of the Netlify account.

| Variable in Netlify | Meaning | Without it |
|---|---|---|
| `OG_AI` | `on` allows AI pictures | Off |
| `OG_AI_PER_MONTH` | Pictures for everybody together per month | 20 |
| `OG_AI_PER_PERSON` | Pictures per visitor per day | 2 |

One picture is about 6 credits. When a limit is reached, people are told to use the free designs. A failed picture is only given back when Google made nothing.

Who can use it: requests must come through sightaud.com, with the same daily pass our pages hand out. From the apps and the package they also need the header those send. Someone who copies all of that with a script could still use up the allowance, because a public app can't keep a secret. The two limits are what protects your credits.

## The model

The training code, the test titles and the model have their own project: [sightline-og](https://github.com/Zubair-hussain/sightline-og). The results are on the [model page](https://huggingface.co/zubairH123/sightline-og).

## Software and fonts used

- [resvg-wasm](https://github.com/thx/resvg-js) (MPL-2.0) turns the drawing into a PNG in the package
- [harfbuzzjs](https://github.com/harfbuzz/harfbuzzjs) (MIT) shapes Hindi, Thai and other complex scripts
- [Lexend](https://www.lexend.com) (OFL 1.1), licence in `assets/og/OFL.txt`
- The model learned from page titles in [FineWeb](https://huggingface.co/datasets/HuggingFaceFW/fineweb) (ODC-By 1.0), labelled by [Qwen3-Embedding-0.6B](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B) (Apache 2.0), and from the [xkcd colour names](https://xkcd.com/color/rgb/) (CC0)
