# Java

Files read: `.java`.

## What is checked

| Found | Example |
| --- | --- |
| Classes, interfaces, enums, records | `class Parser {}`, `public interface Store {}`, `enum Mode {}` |
| Methods with a modifier | `private static void helper()`, `public int total()` |

Methods need at least one modifier (`public`, `private`, `protected`, `static`, ...) to be detected. Fields are not checked.

`public` and `protected` items get medium confidence (`[exported]`).

## Run it

```bash
npx @zubair-hussain/sightline unused ./my-app/src
```

`target/`, `build/`, `.gradle/` and `.idea/` are skipped.

## Never reported

* A class whose name matches its file (`App` in `App.java`): the file is the entry point.
* `main`, `toString`, `equals`, `hashCode`, `compareTo`, `run`, `call`, `close`.
* Getters and setters (`getName`, `setName`, `isActive`): frameworks call them by reflection.
* Anything under an annotation, such as `@Override`, `@Test`, `@Bean`, `@GetMapping`, `@Scheduled`, `@PostConstruct`. These are called by a framework. `@SuppressWarnings`, `@Deprecated` and `@Nullable` do not hide an item.
* A line with `// sightline-ignore-unused` on or above it.

## Typical result

```java
public class App {
  public static void main(String[] args) { used(); }
  private static void used() {}
  private static void leftover() {}   // reported: never called
}
class Orphan {}                        // reported: never used
```

## Tips

* Overloaded methods share a name. They are reported only when **no** overload is called anywhere.
* Methods called through reflection, a DI container's string names or a config file are reported by mistake. Mark them with `// sightline-ignore-unused`.
