# Questions a front-end developer asks before trying NSH

Short answers, checked against the NSH docs on December 1, 2026. Numbers were measured on one machine (Apple Silicon Mac) and are marked as such.

## 1. What is NSH, and how is it related to React?

NSH (Native Shell) is a native UI framework, open-sourced by Longbridge. You write the interface in TSX, which looks like React. It is not React. There is no virtual DOM, a component runs once, and state uses signals, closer to Solid.

## 2. How do I install it and run a first app?

On macOS, `brew install longbridge/tap/nsh`. Other systems: see nsh.dev. Then `nsh init my-app --template ts`, and `nsh run` opens a native Mac window, `nsh run --target web` opens a browser, `nsh run --target ios` needs Xcode. Saving a TSX file hot-updates the running app.

The docs come as plain text for models at nsh.dev/llms.txt, and `npx skills add longbridge/nsh` installs the guides as skills for a coding agent.

## 3. Which platforms does it run on?

Eight backends: iOS, Android, macOS, Windows, Linux, the web, the terminal, and GPUI. Each uses the platform's own controls: UIKit on an iPhone, GTK 4 on Linux, HTML in a browser.

## 4. Do I have to know Rust?

No. A whole app can be TSX. Heavy work can be written in Rust. Both run on one engine and call each other.

## 5. How is it different from writing a web page?

There is no DOM, no browser engine, and no CSS file. Layout is flexbox and grid. Styles go in `style` or in Tailwind class names, which are checked at build time. `document`, `localStorage`, and `requestAnimationFrame` don't exist. Each has a replacement.

## 6. Can I use React's hooks?

No. State is `signal()`, derived values are computed, side effects are effects. A component runs once. When a signal changes, only the expressions that read it run again.

## 7. When is JSX processed, and what happens at run time?

At build time. NSH's own compiler turns JSX into direct calls to the native renderer, strips the types, and compiles the bundle to QuickJS bytecode. At run time QuickJS runs only your logic. Layout, diffing, text, and animation are Rust, and the main thread never waits for JavaScript. An app written entirely in Rust has no QuickJS at all.

## 8. How do I handle platform differences?

Most code doesn't need to. Where it does, use props like `ios={{}}`, `android={{}}`, `web={{}}`, or `platform.os` and `platform.select`.

## 9. How long does a build take?

Measured on one machine, December 1, 2026, on a small app of about 2,000 lines of TSX:

- Compiling the TSX: about 40 milliseconds.
- Packaging for the web: about 8 seconds. Nearly all of it is assembling and compressing the prebuilt runtime.
- Packaging for macOS: about 2 seconds.

No Rust is compiled unless you write Rust or build your own runner.

## 10. How big is the output?

Same app, same machine:

- Web: the whole site is about 6.5 MB. The first screen loads about 1.26 MB with brotli, 5.2 MB uncompressed, and almost all of that is the engine, one 5.15 MB WebAssembly file. Your own code is small. The teleprompter's is 23 KB of JavaScript, 8 KB with brotli.
- macOS: the `.app` is 51 MB with the prebuilt runtime, which includes every native feature. nsh.dev lists 19.8 MB for its own sample.
- For comparison, a stock Vite and React hello world builds to 267 KB in total, with 69 KB of gzipped JavaScript. That is a different app, so read it as the cost of each runtime, not as a like-for-like test.

## 11. How do I test and package?

`nsh check` type-checks. `nsh test` runs without a window, and the same tests also run in real Mac, Windows, and Linux windows, an iOS simulator, an Android device, and a browser. `nsh package --target macos` makes an app. Each desktop app is packaged on its own system. The web target is a static site.

## 12. How do I call a device API, like the gyroscope or the camera?

Checked on December 1, 2026, at version 0.7. NSH has no built-in camera, motion-sensor, location, Bluetooth, or microphone API. Its modules cover the interface, the window, files, networking, updates, and `Haptics` in `nsh/mobile`. There is no general permission-request call either. `AppSettings` in `nsh/mobile` opens the app's page in the system settings, so a user can turn a permission back on.

The docs describe three ways to reach a device API:

1. Write a Rust module. Mark it with `#[native_module("app/native")]` and TSX imports its functions, classes, and components like any other module, with TypeScript declarations generated from the Rust. Rust is compiled into the app and runs with the app's trust. `run_on_main_thread` is there for platform APIs that only work on the main thread. The docs show files, the clipboard, and sign-in as examples, not a sensor.
2. Register a native component. The app that embeds NSH registers a view by name, any `UIView` on iOS or `android.view.View` on Android, a camera preview for instance. TSX declares it with `nativeComponent()`, passes props, and receives events. Imperative calls go through the element's ref. The app's own Rust crate can register components too. A name nothing registered renders an empty view.
3. Use a web view. Pages in a WebView can call `getUserMedia` for the microphone and the camera, with the matching capability and a secure context.

What an app may reach is listed as capabilities: which hosts it may fetch from, which pages a web view may show, whether it may change the status bar. A standalone app that declares none is unrestricted. A signed package delivered at run time may do only what it lists. Rust code and the host's native components are outside that list.

One pattern to know: you can import `nsh/mobile` on every platform, so one bundle runs everywhere. Where something doesn't exist, a call returns at once or rejects with `ERR_FEATURE_UNAVAILABLE_ON_PLATFORM`.

## 13. How mature is it, and when should I not use it?

It was open-sourced in October 2026. It is at version 0.7, one company drives it, and the license is Apache 2.0. The components are the mobile set. Desktop controls and a third-party ecosystem are not there yet.

The docs list four cases where another option fits better: the UI is really a web page. The set of screens is small and fixed. You already write in another cross-platform framework. You need a large ecosystem of packages.

## React, React Native, NSH, and MyGo side by side

Measured figures are from December 1, 2026, on one Apple Silicon Mac. "Not measured" means nobody built it for this table.

| | React | React Native | NSH | MyGo |
|---|---|---|---|---|
| What it is | A library for web interfaces | A framework for native mobile apps | A native UI framework for every platform | Desktop apps in Go, with a native UI or a web page |
| What draws the UI | The browser's DOM | The platform's own views on iOS and Android | The platform's own UI on each platform. No browser engine | Native mode: MyGo itself, on the GPU. Web mode: the webview the OS already has |
| Platforms | Browsers | iOS and Android. Windows and macOS through separate projects | iOS, Android, macOS, Windows, Linux, web, terminal, GPUI | Windows, macOS, Linux. iOS and Android, per its README |
| You write in | JavaScript or TypeScript | JavaScript or TypeScript, with React | TSX, or Rust, or both | Go |
| How your code runs | In the browser's JavaScript engine | JavaScript on the device, driving native views | TSX on QuickJS. Layout, rendering, and text in Rust. A Rust app has no JavaScript engine | A compiled Go binary |
| Build time | 0.5 s for a stock Vite hello world | Not measured | 40 ms for the TSX. About 8 s to package for web, about 2 s for macOS. A 2,000-line app | Not measured |
| Output size | 267 KB in total, 69 KB of gzipped JS | Not measured | Web: about 6.5 MB, first screen about 1.26 MB with brotli. macOS app: 51 MB | "A single Go binary of a few megabytes", from its README |
| Backed by | Meta | Meta | Longbridge, a brokerage in Singapore | egoist, one developer |
| License | MIT | MIT | Apache 2.0 | MIT |

Sources: nsh.dev (docs, modules, architecture, platforms, comparison, rust, native components, sandbox and capabilities), github.com/longbridge/nsh, github.com/egoist/mygo, and a local build of the teleprompter in `teleprompter-nsh/` and of Vite 8.4 with React 19.3.
