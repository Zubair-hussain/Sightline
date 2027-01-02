# Sightline details

How to use Sightline from your language: 20 languages, 54 tasks each.

Sightline is a Node.js program. It audits any website, whatever that site is built with. Other languages start it as a child process, or call a Sightline server you run.

| Language | Pages |
|---|---|
| TypeScript | [typescript](typescript/README.md) |
| JavaScript | [javascript](javascript/README.md) |
| Python | [python](python/README.md) |
| Java | [java](java/README.md) |
| C# | [csharp](csharp/README.md) |
| Go | [go](go/README.md) |
| Rust | [rust](rust/README.md) |
| PHP | [php](php/README.md) |
| Ruby | [ruby](ruby/README.md) |
| Kotlin | [kotlin](kotlin/README.md) |
| Swift | [swift](swift/README.md) |
| Dart | [dart](dart/README.md) |
| Elixir | [elixir](elixir/README.md) |
| Perl | [perl](perl/README.md) |
| R | [r](r/README.md) |
| Lua | [lua](lua/README.md) |
| Bash | [bash](bash/README.md) |
| PowerShell | [powershell](powershell/README.md) |
| Scala | [scala](scala/README.md) |
| Groovy | [groovy](groovy/README.md) |

In a terminal: `npx @zubair-hussain/sightline details <language> <task>` (version 1.2.0 and newer).

## Without npm

The [desktop app](https://github.com/Zubair-hussain/Sightline/releases/latest) and the [web app](https://sightaud.com/app) need neither npm nor Node.js.

## How far the examples are checked

- TypeScript, JavaScript, Python, Perl, Bash and PowerShell: every page's code is syntax-checked by `npm test`.
- The other 14 languages were written by hand and have not been compiled or run.
- Edit `src/engine/details/`, then run `npm run docs:details`. Do not edit the generated pages.

See [ARCHITECTURE.md](ARCHITECTURE.md) for how the pieces fit together.
