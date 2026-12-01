# Sources for episode 1

Checked on December 1, 2026. Figures marked "self-reported" come from the company itself.

## The framework war cooled

- State of JS 2025 (fielded November 2025, published February 2026): "things have been remarkably stable over the past year, with no change in usage rankings apart from Alpine.js and HTMX switching places." React also tops the survey's list of things front-end developers struggle with. https://2025.stateofjs.com/en-US/libraries/front-end-frameworks/
- React used by 83.6 percent of respondents. InfoQ, March 20, 2026. https://www.infoq.com/news/2026/03/state-of-js-survey-2025
- Vue used by about half of respondents. Read from the official chart. Check the chart before quoting.
- "The framework wars are effectively over." Strapi, March 18, 2026. https://strapi.io/blog/state-of-javascript-2025-key-takeaways
- Vue's own survey: 93.4 percent would use it again. https://monterail.com/stateofvue

## Shopify went native

- "Native is now the future of mobile at Shopify", September 10, 2026. "We are making this change because agents have reduced the advantages of sharing implementation, while the advantages of building for each platform remain." https://shopify.engineering/back-to-native
- "How we rebuilt the Shopify app in 12 weeks", November 10, 2026. "Thirty engineers just rebuilt the Shopify app from React Native to Swift and Kotlin in 12 weeks." "Agents wrote most of the code." 300+ screens. Android launch 1.71 s to 0.87 s. iOS peak memory 730 MB to 190 MB. Android crash-free sessions 99.66% to 99.98%. https://shopify.engineering/shopify-app-rebuild
- "Three hundred and sixty engineer-weeks" is derived: thirty engineers times twelve weeks. Shopify does not state that figure.
- The other side: Flutter's blog, May 18, 2026, argues separate native apps "scale poorly" with LLMs. https://flutter.dev/blog/flutters-multiplatform-value-for-agentic-development

## Electron is still here

- Claude desktop is an Electron app. Boris Cherny, Claude Code team, on Hacker News, February 21, 2026: "Some of the engineers working on the app worked on Electron back in the day, so preferred building non-natively. It's also a nice way to share code so we're guaranteed that features across web and desktop have the same look and feel. Finally, Claude is great at it." https://news.ycombinator.com/item?id=47106368
- OpenCode Desktop moved from Tauri to Electron, April 19, 2026: "Tauri uses WebKit on macOS and Linux, which not only has worse performance than Chromium when rendering our app but also has minor inconsistencies with it, especially around styles." https://dev.to/brendonovich/moving-opencode-desktop-to-electron-4hip
- The OpenCode quote "a trade-off we're willing to make" answers the question "Doesn't Electron produce larger app bundles than Tauri?". It is about bundle size. Neither OpenCode nor the Anthropic engineer put a number on what they saved, and the episode says so.
- WatchMe moved the other way, Electron to Tauri, September 11, 2026, and found the agent had verified in Chromium while the app runs in WKWebView. https://dev.to/hamdi_laadhari/from-289-mb-to-15-mb-what-migrating-from-electron-to-tauri-actually-cost-n46
- Tauri 3.0 alpha adds a bundled Chromium option: "every user runs the same Chromium version on Windows, macOS, and Linux, and you choose which one." https://v3.tauri.app/develop/cef
- npm weekly downloads for the week of November 15. Electron: 843,650 (2024), 1,712,931 (2025), 12,895,664 (2026). Tauri CLI: 83,348, 198,693, 4,829,613. CI installs count. https://api.npmjs.org/downloads

## Discord left Electron

- InfoQ, November 19, 2026. CTO Stanislav Vishnevskiy: "That means Electron goes away, and so does React Native, mobile keeps native UI but shares app code with desktop via Rust." Early build: about 290 MB of desktop memory, near-instant cold start against 5.5 s on Electron. https://www.infoq.com/news/2026/11/discord-rust-rewrite-gpui-zed

## NSH

- Eight backends, each drawing with the platform's own UI. https://nsh.dev/docs/platforms
- Build and run: Oxc strips types, NSH's JSX compiler turns JSX into direct calls to the native renderer, rolldown bundles, the result is compiled to QuickJS bytecode. "the counter example is under 1 KB of JS". At run time a TSX app's logic runs in QuickJS; the reactive graph, renderer, layout, diffing and text are Rust. A Rust app has no QuickJS. https://nsh.dev/docs/architecture
- Comparison with React Native, Flutter, Electron and Tauri. The docs say "NSH's components are the mobile set". https://nsh.dev/docs/comparison
- "Longbridge builds NSH for its own clients. The first need was a plugin layer for the mobile client." https://nsh.dev/docs
- Repository facts, GitHub API, December 1, 2026: created October 14, 2026. 13 releases. v0.7.2 on November 27. 3,708 stars. 2,862 commits. The top two authors made 1,603 of them (huacnlee 983, madcodelife 620). License Apache-2.0. https://github.com/longbridge/nsh
- Google's A2UI 1.0 (November 17, 2026) added A2UI Express, a compact syntax, because standard JSON "carries heavy syntactic overhead" and "every output token adds latency". https://flutter.dev/blog/a2ui-launch
- The five points in the closing: docs served as plain text for models and one command line for the whole loop (https://nsh.dev/docs), headless `nsh test` (https://nsh.dev/docs/testing-and-trace.md), signed packages and the sandbox (https://nsh.dev/docs/signed-packages.md, https://nsh.dev/docs/sandbox-and-capabilities.md), and the app owning its own visual design (https://nsh.dev/docs).
- Performance numbers on nsh.dev (first frame about 1 ms, web version 1.1 MB) are self-measured.
- The size comparison in the episode, measured on December 1, 2026 on one machine: the web version of a small teleprompter built on NSH has a first screen of 1.26 MB with brotli. A stock Vite 8.4 and React 19.3 hello world ships 69 KB of gzipped JavaScript, 267 KB in total. The compression differs, and brotli is the smaller of the two, so the comparison does not disadvantage NSH. About eighteen times.

## Who pays

- MongoDB changed its license on October 16, 2018 (SSPL). https://www.mongodb.com/company/newsroom/press-releases/mongodb-issues-new-server-side-public-license-for-mongodb-community-server
- HashiCorp changed Terraform's license on August 10, 2023 (BSL). https://www.hashicorp.com/en/blog/hashicorp-adopts-business-source-license
- Redis changed its license on March 20, 2024. https://redis.io/blog/redis-adopts-dual-source-available-licensing/
- Valkey launched March 28, 2024, backed by AWS, Google Cloud, Oracle, Ericsson and Snap. https://www.linuxfoundation.org/press/linux-foundation-launches-open-source-valkey-community
- Mozilla's 2020 layoffs reached Rust team members. The Rust Foundation followed in February 2021 with AWS, Huawei, Google, Microsoft and Mozilla. https://blog.rust-lang.org/2020/08/18/laying-the-foundation-for-rusts-future/ , https://techcrunch.com/2021/02/08/the-rust-programming-language-finds-a-new-home-in-a-non-profit-foundation

## Longbridge

- A brokerage in Singapore, founded March 2019. https://longbridge.com/sg/about.md
- Licensed by the Monetary Authority of Singapore (CMS101211). Registered with FINRA in the US (CRD 314519).
- Self-reported: over 150 million US dollars raised in total, profitable as of June 2024, nearly 400 employees. https://www.prnewswire.com/apac/news-releases/longbridge-group-singapore-secures-additional-usd-100-million-in-funding-achieves-profitability-and-accelerates-global-expansion-of-its-securities--technology-business-model-302185639.html
- Valuation, revenue and profit are not public.
- Also open-sources GPUI Kit, "Used to build Longbridge Pro from day one". https://github.com/longbridge/gpui-kit
