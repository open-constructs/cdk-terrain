# Changelog

## [0.25.4](https://github.com/open-constructs/cdk-terrain/compare/v0.25.3...v0.25.4) (2026-12-28)


### Features

* **cli:** use local state by default for init ([#702](https://github.com/open-constructs/cdk-terrain/issues/702)) ([3f54227](https://github.com/open-constructs/cdk-terrain/commit/3f542271f55bcd813b5fd7366dcffe4f08402c5e))


### Bug Fixes

* **lib:** pin symlink mode to 0777 in canonical hash and zip archive ([#677](https://github.com/open-constructs/cdk-terrain/issues/677)) ([97c5ddc](https://github.com/open-constructs/cdk-terrain/commit/97c5ddc34a0acb60ef234f98bd1a7090111c39ca))


### Miscellaneous Chores

* npm-check-updates && pnpm update ([#435](https://github.com/open-constructs/cdk-terrain/issues/435)) ([d06bb31](https://github.com/open-constructs/cdk-terrain/commit/d06bb311e29e84afb95fa0dcdf3a0c0b4d106f01))

## [0.25.3](https://github.com/open-constructs/cdk-terrain/compare/v0.25.2...v0.25.3) (2026-12-19)


### Features

* **lib:** add OpenTofu state and plan encryption ([#611](https://github.com/open-constructs/cdk-terrain/issues/611)) ([824f130](https://github.com/open-constructs/cdk-terrain/commit/824f1308f5f7ba67dcff4b19fd1634e9b9c21d13))
* **lib:** add typed OpenTofu key providers and the external method ([#623](https://github.com/open-constructs/cdk-terrain/issues/623)) ([015ac63](https://github.com/open-constructs/cdk-terrain/commit/015ac63af3002a6149b60490576061a5b8e2c31e))
* **lib:** support destroy in the resource lifecycle block ([#673](https://github.com/open-constructs/cdk-terrain/issues/673)) ([04fa6ef](https://github.com/open-constructs/cdk-terrain/commit/04fa6ef6f999a8164f9673e9374f1fb6655b095c))
* **provider-generator:** add compatible struct dedup mode ([#622](https://github.com/open-constructs/cdk-terrain/issues/622)) ([a14855f](https://github.com/open-constructs/cdk-terrain/commit/a14855f6dc517b4c9dd3245d80988fb827ac340c))
* **provider-generator:** keep struct dedup owners across provider releases ([#661](https://github.com/open-constructs/cdk-terrain/issues/661)) ([4c1bce4](https://github.com/open-constructs/cdk-terrain/commit/4c1bce426bd6ae4e7324616b4501598f9a8d042e))


### Bug Fixes

* **cli:** apply CDKTF_LOG_LEVEL to terminal output ([#667](https://github.com/open-constructs/cdk-terrain/issues/667)) ([007b049](https://github.com/open-constructs/cdk-terrain/commit/007b0494ef34efc6e661d1a19a19fc1d761b388f))
* **cli:** keep running when the stdout reader closes mid-run ([#645](https://github.com/open-constructs/cdk-terrain/issues/645)) ([4c73f1e](https://github.com/open-constructs/cdk-terrain/commit/4c73f1e473e3db840c541cab17643acf3d6dc0bf))
* **cli:** keep the version probes quiet when terraform is missing ([#671](https://github.com/open-constructs/cdk-terrain/issues/671)) ([4a52cf7](https://github.com/open-constructs/cdk-terrain/commit/4a52cf7e461a3669b3089a486ad56a38dbfdb76e))
* **cli:** name the binary options when terraform is not on PATH ([#638](https://github.com/open-constructs/cdk-terrain/issues/638)) ([f7df04e](https://github.com/open-constructs/cdk-terrain/commit/f7df04e1fff5f14f58b08b4c4edfed175f58b049))
* **cli:** print the app's stderr once when synth fails ([#665](https://github.com/open-constructs/cdk-terrain/issues/665)) ([2e819da](https://github.com/open-constructs/cdk-terrain/commit/2e819da23bf9c9f2445d3e0b3c64664abec2262e))
* **cli:** read and write cdktf.json in the project directory ([#644](https://github.com/open-constructs/cdk-terrain/issues/644)) ([cfc7853](https://github.com/open-constructs/cdk-terrain/commit/cfc7853bb0e98b2bd0143b660baf699fba838c2f))
* **cli:** restore the starting log level after convert ([#675](https://github.com/open-constructs/cdk-terrain/issues/675)) ([7b66d7d](https://github.com/open-constructs/cdk-terrain/commit/7b66d7d77d654a06736ed1bcb98804f633a20770))
* **examples:** add missing setup.js to azure-service-bus-queue-trigger example ([#657](https://github.com/open-constructs/cdk-terrain/issues/657)) ([15a333f](https://github.com/open-constructs/cdk-terrain/commit/15a333fe7bd6e25b4ec4bcb44d7db6453d685b84))
* **examples:** drop the delisted Azure naming module from go-azure ([#674](https://github.com/open-constructs/cdk-terrain/issues/674)) ([1bd6728](https://github.com/open-constructs/cdk-terrain/commit/1bd6728cae64a76efe654410ae17c25e7330b1c6))
* **lib:** escape %{ in expression literals and make Fn.rawString read back verbatim ([#649](https://github.com/open-constructs/cdk-terrain/issues/649)) ([057f7d0](https://github.com/open-constructs/cdk-terrain/commit/057f7d02afbc8e48b964e6c852e056d031f30e7d))
* **lib:** escape literal template sequences in map keys behind feature flag ([#654](https://github.com/open-constructs/cdk-terrain/issues/654)) ([4370cc4](https://github.com/open-constructs/cdk-terrain/commit/4370cc4bed96c1cfd0584da52c6d4df622d16deb))
* **lib:** give number-list tokens a tag that does not clash with aws-cdk ([#650](https://github.com/open-constructs/cdk-terrain/issues/650)) ([da50d70](https://github.com/open-constructs/cdk-terrain/commit/da50d706b7d3356433312468fb7705839c8a1d0b))
* **lib:** reject non-string dependsOn entries and add addDependsOn ([#651](https://github.com/open-constructs/cdk-terrain/issues/651)) ([5044737](https://github.com/open-constructs/cdk-terrain/commit/504473757bbe0a22d84b2cd06fed6b5c6c853651))
* **lib:** write settings files in the stack file's format ([#610](https://github.com/open-constructs/cdk-terrain/issues/610)) ([c01f280](https://github.com/open-constructs/cdk-terrain/commit/c01f2805ceccb7350c0df59d3fdcbf34b5f5a3dc))
* **provider-generator:** shorten struct names that overflow a 255-byte file name ([#655](https://github.com/open-constructs/cdk-terrain/issues/655)) ([0da5c9b](https://github.com/open-constructs/cdk-terrain/commit/0da5c9bf365e2fd9baaf4eb27418444538394b7e))


### Miscellaneous Chores

* **deps:** bump knip to 6.56.2 ([#688](https://github.com/open-constructs/cdk-terrain/issues/688)) ([4031836](https://github.com/open-constructs/cdk-terrain/commit/40318366a7ed27fd7b65aa4948bab781f9b6b5f4))
* **gha:** cache Go modules and retry Go project setup in integration tests ([#679](https://github.com/open-constructs/cdk-terrain/issues/679)) ([bd2d529](https://github.com/open-constructs/cdk-terrain/commit/bd2d5299234a6cadde0e565c7236106d2508ac73))
* **gha:** cache jsii-pacmak's Maven repository in CI ([#687](https://github.com/open-constructs/cdk-terrain/issues/687)) ([e7f5cef](https://github.com/open-constructs/cdk-terrain/commit/e7f5cef0676ce6b0c5875b91d75529e1cc5b3995))
* **gha:** cache Maven downloads and retry reinstall for the Java examples ([#669](https://github.com/open-constructs/cdk-terrain/issues/669)) ([a0925d4](https://github.com/open-constructs/cdk-terrain/commit/a0925d46c435f13e217f361923d59b3809929a56))
* **gha:** cache pnpm's verified-lockfile record ([#683](https://github.com/open-constructs/cdk-terrain/issues/683)) ([0bdecd1](https://github.com/open-constructs/cdk-terrain/commit/0bdecd1e035cbcdf3d313bc516f8536f1bfde045))
* **gha:** keep release jobs off the Actions cache and make PR runs restore-only ([#691](https://github.com/open-constructs/cdk-terrain/issues/691)) ([8033eba](https://github.com/open-constructs/cdk-terrain/commit/8033ebabd3c4733a59e17bf47f9ee43bd26315ae))
* **gha:** refresh the Gradle caches daily and retry synth for the Java examples ([#685](https://github.com/open-constructs/cdk-terrain/issues/685)) ([e07a58b](https://github.com/open-constructs/cdk-terrain/commit/e07a58b0441143a829600418e6590d3c45e80846))
* **tests:** update the integration tests to use TypeScript 6 in strict mode ([#681](https://github.com/open-constructs/cdk-terrain/issues/681)) ([8ce6ceb](https://github.com/open-constructs/cdk-terrain/commit/8ce6cebefaf9414f716d31667536c12c2d35cb4b))
* Upgrade dependencies for all ([#357](https://github.com/open-constructs/cdk-terrain/issues/357)) ([1209589](https://github.com/open-constructs/cdk-terrain/commit/1209589a85f282303b5b2e28eba9da5ff56b9ff4))
* Upgrade dependencies for all ([#662](https://github.com/open-constructs/cdk-terrain/issues/662)) ([1008b4d](https://github.com/open-constructs/cdk-terrain/commit/1008b4d660fa026ae7000d255ea77574078e3ca9))

## [0.25.2](https://github.com/open-constructs/cdk-terrain/compare/v0.25.1...v0.25.2) (2026-11-25)


### Features

* **lib:** support ephemeral input variables ([#631](https://github.com/open-constructs/cdk-terrain/issues/631)) ([5231b5f](https://github.com/open-constructs/cdk-terrain/commit/5231b5f9bf4541275e50cc1aed01e36ef3555af4))


### Bug Fixes

* **hcl2cdk:** don't duplicate the template's imports in convertProject output ([#607](https://github.com/open-constructs/cdk-terrain/issues/607)) ([7d379de](https://github.com/open-constructs/cdk-terrain/commit/7d379defbd03b5f5f98fa7d843d66102963d59e2))
* keep tsbuildinfo inside build/ ([#628](https://github.com/open-constructs/cdk-terrain/issues/628)) ([4928559](https://github.com/open-constructs/cdk-terrain/commit/4928559fd0adbab2ddb89c7a9a9c3fb7df36422d))


### Miscellaneous Chores

* **deps:** bump follow-redirects, picomatch and zod to clear 6 advisories ([#635](https://github.com/open-constructs/cdk-terrain/issues/635)) ([d193ef1](https://github.com/open-constructs/cdk-terrain/commit/d193ef16f0f6c9222c99cbabc32810972219da0e))
* **deps:** bump glob to 14 and minimatch to 11 ([#634](https://github.com/open-constructs/cdk-terrain/issues/634)) ([1f18cea](https://github.com/open-constructs/cdk-terrain/commit/1f18cea35eabcdf39f17f3b126f4da066cfbe800))

## [0.25.1](https://github.com/open-constructs/cdk-terrain/compare/v0.25.0...v0.25.1) (2026-11-16)


### Features

* **cli:** defer bundler builds for stacks not targeted by cli commands ([#617](https://github.com/open-constructs/cdk-terrain/issues/617)) ([60fdf15](https://github.com/open-constructs/cdk-terrain/commit/60fdf158bf95d5ce66ffd4185e9c569a918933d1))
* **cli:** pick the OpenTofu binary from the project, --binary or init --target ([#564](https://github.com/open-constructs/cdk-terrain/issues/564)) ([629e6e2](https://github.com/open-constructs/cdk-terrain/commit/629e6e2de1274cb2daa17ae243ab524262c57af4))
* **cli:** publish a JSON schema for cdktf.json ([#571](https://github.com/open-constructs/cdk-terrain/issues/571)) ([4b72424](https://github.com/open-constructs/cdk-terrain/commit/4b72424fb890a02a65673a9afc0009e7c98ad9a4))
* **lib:** add originalSource to BundleOptions for bundler module resolution ([#619](https://github.com/open-constructs/cdk-terrain/issues/619)) ([e06845e](https://github.com/open-constructs/cdk-terrain/commit/e06845eba676dc30386283d6dc0b4478828b8e95))
* **lib:** make symlinks portable across machines and extraction locations ([#620](https://github.com/open-constructs/cdk-terrain/issues/620)) ([f810d5b](https://github.com/open-constructs/cdk-terrain/commit/f810d5be86b5991462772a2bf13bc7d8e6a34eee))
* **lib:** write required_version for Terraform and OpenTofu from targetVersions ([#555](https://github.com/open-constructs/cdk-terrain/issues/555)) ([94af0e2](https://github.com/open-constructs/cdk-terrain/commit/94af0e285df957d3b3a77b29ba452931d2f3b4e3))


### Bug Fixes

* **cli:** close the follow-ups from the OpenTofu registry work ([#534](https://github.com/open-constructs/cdk-terrain/issues/534)) ([e4daeec](https://github.com/open-constructs/cdk-terrain/commit/e4daeecd9cbcf3b5fb1c7a13fe9b46b414dcf016))
* **cli:** detect the package manager of a workspace member from its parent directories ([#599](https://github.com/open-constructs/cdk-terrain/issues/599)) ([cfda1c1](https://github.com/open-constructs/cdk-terrain/commit/cfda1c12dc482662b8fc0d855f05a1917763b104))
* **cli:** disable terraform color by default when stdout is not a TTY ([#511](https://github.com/open-constructs/cdk-terrain/issues/511)) ([b57e1ad](https://github.com/open-constructs/cdk-terrain/commit/b57e1ad39164c9e3cf6585d64887d8d61c7fc21a))
* **cli:** reject unknown options instead of ignoring them ([#513](https://github.com/open-constructs/cdk-terrain/issues/513)) ([22999ad](https://github.com/open-constructs/cdk-terrain/commit/22999ad1dce2e5ac0d9243e182d01b1ab3748551))
* **cli:** resolve prebuilt providers published under one npm scope or with dashed names ([#540](https://github.com/open-constructs/cdk-terrain/issues/540)) ([c5f9068](https://github.com/open-constructs/cdk-terrain/commit/c5f906855d8efc7eaf865a7dae077238da72c250))
* **cli:** search every subdirectory of a remote template archive ([#597](https://github.com/open-constructs/cdk-terrain/issues/597)) ([4fe3807](https://github.com/open-constructs/cdk-terrain/commit/4fe3807a8786811f2d8fc47d36e5a2b28d386ac4))
* **deps:** bump @sentry/node to 10.78.0 to cap @opentelemetry/api below 1.10.0 ([#557](https://github.com/open-constructs/cdk-terrain/issues/557)) ([36a2479](https://github.com/open-constructs/cdk-terrain/commit/36a247928c67b1d4cd0aa0f9e1ae1feac8e8dcf8))
* **gha:** mark the release PR tagged from a job outside the container ([#554](https://github.com/open-constructs/cdk-terrain/issues/554)) ([138a787](https://github.com/open-constructs/cdk-terrain/commit/138a78778385b3757a8cce9fce91d6ef562b9397))
* **lib:** escape backslashes in HCL string literals ([#593](https://github.com/open-constructs/cdk-terrain/issues/593)) ([d318447](https://github.com/open-constructs/cdk-terrain/commit/d31844715092eb0e4ae432c719e2c4a164f9ecd5))
* **lib:** escape object keys in expressions and hcl maps ([#569](https://github.com/open-constructs/cdk-terrain/issues/569)) ([45ccff0](https://github.com/open-constructs/cdk-terrain/commit/45ccff036fd84a75346a7232eb141fb77d65acbf))
* **lib:** Handle null variable defaults ([#541](https://github.com/open-constructs/cdk-terrain/issues/541)) ([f35cdf9](https://github.com/open-constructs/cdk-terrain/commit/f35cdf9bf9eac0f2dc0101576890a2d47612b049)), closes [#522](https://github.com/open-constructs/cdk-terrain/issues/522)
* **lib:** keep false, 0 and "" locals in HCL synth ([#602](https://github.com/open-constructs/cdk-terrain/issues/602)) ([1fbea43](https://github.com/open-constructs/cdk-terrain/commit/1fbea43d315c522b98eb21fb4d0fdf204d7c31cd))
* **lib:** keep falsy default values in Fn.lookup ([#584](https://github.com/open-constructs/cdk-terrain/issues/584)) ([856442e](https://github.com/open-constructs/cdk-terrain/commit/856442ebc03b3b3695f98a98c75103561e4a11d1))
* **lib:** match the exact dotnet package name in debug output ([#537](https://github.com/open-constructs/cdk-terrain/issues/537)) ([86293e7](https://github.com/open-constructs/cdk-terrain/commit/86293e7f7ae5b682b3c8901e54c93366eead61b2))
* **lib:** namespace and escape BundlerKey.withEnv entries ([#618](https://github.com/open-constructs/cdk-terrain/issues/618)) ([52feb1a](https://github.com/open-constructs/cdk-terrain/commit/52feb1af9540e0c3f655e774f7411352ef6afb15))
* **lib:** reject blank targetVersions ranges ([#508](https://github.com/open-constructs/cdk-terrain/issues/508)) ([0c6dcec](https://github.com/open-constructs/cdk-terrain/commit/0c6dcec9ef77cd83664097c0cee47b3ce46a7103))
* **lib:** render replaceTriggeredBy references without interpolation ([#592](https://github.com/open-constructs/cdk-terrain/issues/592)) ([f991752](https://github.com/open-constructs/cdk-terrain/commit/f9917521502edbce2227fd0f9fb45e379240b757))
* **lib:** reuse a bundled asset's artifact when its hash is unchanged ([#609](https://github.com/open-constructs/cdk-terrain/issues/609)) ([f66512f](https://github.com/open-constructs/cdk-terrain/commit/f66512f46a4cccc20dbb09a3dc03d61174e40624))
* **lib:** say so when a bare bundler declines ([#608](https://github.com/open-constructs/cdk-terrain/issues/608)) ([dc2521b](https://github.com/open-constructs/cdk-terrain/commit/dc2521bab253ae5c26931061462347c3bde5655a))
* **lib:** synthesize the TerraformOutput precondition ([#586](https://github.com/open-constructs/cdk-terrain/issues/586)) ([8a47eaa](https://github.com/open-constructs/cdk-terrain/commit/8a47eaa39e895e1a8e63ad8191ecced5308f7a21))
* **lib:** write HCL when App is created with hclOutput ([#603](https://github.com/open-constructs/cdk-terrain/issues/603)) ([ca9b635](https://github.com/open-constructs/cdk-terrain/commit/ca9b63542a8836f3086a258a0758c69279340f65))
* **provider-generator:** add aws route_table.route.odb_network_arn to the null defaults ([#527](https://github.com/open-constructs/cdk-terrain/issues/527)) ([e654cb2](https://github.com/open-constructs/cdk-terrain/commit/e654cb2765c516b797a887d70d49593421e54418))
* **release:** get the NuGet API key via NuGet/login ([#553](https://github.com/open-constructs/cdk-terrain/issues/553)) ([6784562](https://github.com/open-constructs/cdk-terrain/commit/67845628429396461ee00f2ec993480359951d08))
* **release:** Move NuGet to trusted publishing ([#551](https://github.com/open-constructs/cdk-terrain/issues/551)) ([cebb6b2](https://github.com/open-constructs/cdk-terrain/commit/cebb6b2330d235a3a11e811c0289bb4c2054fc48))
* **release:** pass the NuGet policy creator's username from a secret ([#581](https://github.com/open-constructs/cdk-terrain/issues/581)) ([2a3746c](https://github.com/open-constructs/cdk-terrain/commit/2a3746c0a7db55bdf38118c233c7650f355f1a63))
* **tools:** link the CLI with npm link in link-packages ([#578](https://github.com/open-constructs/cdk-terrain/issues/578)) ([83b30de](https://github.com/open-constructs/cdk-terrain/commit/83b30def0da6cd73772ace71654fbd0b5676cbda))


### Code Refactoring

* **cli:** stop shipping invalid JSON in the templates' cdktf.json ([#594](https://github.com/open-constructs/cdk-terrain/issues/594)) ([753544d](https://github.com/open-constructs/cdk-terrain/commit/753544d2cc3399cdf3cfe5f667ed008007628c72))


### Miscellaneous Chores

* **deps:** bump the github-actions-backward-compatible group with 7 updates ([#543](https://github.com/open-constructs/cdk-terrain/issues/543)) ([c622882](https://github.com/open-constructs/cdk-terrain/commit/c622882e0f3f617fdf82793eca09b08e63ebae53))
* **deps:** bump the github-actions-breaking group across 1 directory with 3 updates ([#542](https://github.com/open-constructs/cdk-terrain/issues/542)) ([145c058](https://github.com/open-constructs/cdk-terrain/commit/145c058fba512d10606bbbd884a68eec1035baff))
* **deps:** bump the github-actions-breaking group across 1 directory with 8 updates ([#365](https://github.com/open-constructs/cdk-terrain/issues/365)) ([e91218d](https://github.com/open-constructs/cdk-terrain/commit/e91218d73fc3ceba3029a964397107df74933ef5))
* **deps:** upgrade ESLint to v10 ([#600](https://github.com/open-constructs/cdk-terrain/issues/600)) ([7fe2b29](https://github.com/open-constructs/cdk-terrain/commit/7fe2b2980b03abca0c68576b9f8198651a166f1c))
* **deps:** upgrade pnpm to v12 ([#604](https://github.com/open-constructs/cdk-terrain/issues/604)) ([28a5684](https://github.com/open-constructs/cdk-terrain/commit/28a5684b7955f03b3997a75821be733711201e01))
* **gha:** add step timeouts and lower job timeouts to fail fast on silent hangs ([#460](https://github.com/open-constructs/cdk-terrain/issues/460)) ([a1e55ec](https://github.com/open-constructs/cdk-terrain/commit/a1e55ec830460ad8deb095112d587819fd4c7b15))
* **lib:** generate function bindings from the function matrix only ([#565](https://github.com/open-constructs/cdk-terrain/issues/565)) ([8d9ecc4](https://github.com/open-constructs/cdk-terrain/commit/8d9ecc45f9ba43e1e7fbb6373bba2d7c327725eb))
* **lib:** Remove Terraform function links workaround ([#502](https://github.com/open-constructs/cdk-terrain/issues/502)) ([4dffe03](https://github.com/open-constructs/cdk-terrain/commit/4dffe034032c07384d8c9edad7bf01734f6f89da))
* **lib:** upgrade eslint-plugin-jsdoc and remove require-jsdoc exemptions ([#580](https://github.com/open-constructs/cdk-terrain/issues/580)) ([ca22e7b](https://github.com/open-constructs/cdk-terrain/commit/ca22e7bf66b90d48bd2fc58d0ffc0eeb22fee633))
* remove remaining eslint-disable comments ([#588](https://github.com/open-constructs/cdk-terrain/issues/588)) ([76a44f3](https://github.com/open-constructs/cdk-terrain/commit/76a44f36734fa295e6427588a4c6bed379992795))
* **tests:** lint Jest tests with eslint-plugin-jest ([#577](https://github.com/open-constructs/cdk-terrain/issues/577)) ([19d20c5](https://github.com/open-constructs/cdk-terrain/commit/19d20c52a9f86b5a5ef8f691f037a8ea5d171f2c))
* **tests:** replace provider test shell and batch scripts with one Node script  ([#539](https://github.com/open-constructs/cdk-terrain/issues/539)) ([10d6e3e](https://github.com/open-constructs/cdk-terrain/commit/10d6e3ea0c4be29a117ab6bfb3674861600548ff))
* **tests:** type-check and lint test directories ([#575](https://github.com/open-constructs/cdk-terrain/issues/575)) ([4142b43](https://github.com/open-constructs/cdk-terrain/commit/4142b43c38abaabecf14b21c19daa2d897cee980))
* Update Nx to v23 ([#595](https://github.com/open-constructs/cdk-terrain/issues/595)) ([f1fe37a](https://github.com/open-constructs/cdk-terrain/commit/f1fe37ab9947942c02e9609094fc20d44e745662))


### Tests

* **cli:** mock the registry lookup in the provider-not-found test ([#566](https://github.com/open-constructs/cdk-terrain/issues/566)) ([206bdc7](https://github.com/open-constructs/cdk-terrain/commit/206bdc7c919d816f82ad58fb0f3074b51770b983))
* **cli:** re-enable prebuilt provider version tests ([#536](https://github.com/open-constructs/cdk-terrain/issues/536)) ([4c08092](https://github.com/open-constructs/cdk-terrain/commit/4c08092ce4124356a8365dedd793add08b1770b4))
* cover provider function target versions floor in provider-features ([#567](https://github.com/open-constructs/cdk-terrain/issues/567)) ([8b7e571](https://github.com/open-constructs/cdk-terrain/commit/8b7e5715871eeb5075a3871edc000e6f2b3cf5d0))
* **hcl2cdk:** re-enable convertProject with a module that installs ([#587](https://github.com/open-constructs/cdk-terrain/issues/587)) ([a2f3604](https://github.com/open-constructs/cdk-terrain/commit/a2f36040e2bcfa3d5cbf29278e20ab52750ae269))
* **lib:** cover Lazy producer resolving to null for write-only attributes ([#535](https://github.com/open-constructs/cdk-terrain/issues/535)) ([9cd4052](https://github.com/open-constructs/cdk-terrain/commit/9cd4052c4987ae03bf1b30b4eb2143a3ae0e088e))
* **provider-generator:** check generated bindings use only erasable syntax ([#568](https://github.com/open-constructs/cdk-terrain/issues/568)) ([4aeb49f](https://github.com/open-constructs/cdk-terrain/commit/4aeb49f654fdf64baecc6194e93faaa5c86d4695))
* **tests:** use a smaller provider in provider-schema's read test ([#573](https://github.com/open-constructs/cdk-terrain/issues/573)) ([981ec7f](https://github.com/open-constructs/cdk-terrain/commit/981ec7ffe3c23a0b571accaacaf4dbbe884a4fe5))

## [0.25.0](https://github.com/open-constructs/cdk-terrain/compare/v0.24.0...v0.25.0) (2026-10-27)


### ⚠ BREAKING CHANGES

* **lib:** `IAssetPackaging` gains `acceptsDirectorySource` as a required member. Custom implementations of the interface must add it.
* **lib:** ValidateBinaryVersion and ValidateTerraformVersion are removed (they were only reachable through deep imports, not the cdktn package root). Synth no longer executes the terraform/tofu binary for feature validation; set validateInstalledBinary: true in cdktf.json to verify the installed binary before commands that run it.
* **lib:** resource moves (moved blocks) are now validated at synth against the project's declared targetVersions (default terraform >=1.5.7, opentofu >=1.6.0) instead of the locally installed binary. Projects that declare terraform targets below 1.5.0 now fail synth; projects whose installed binary is older than their declared targets should set validateInstalledBinary: true in cdktf.json.
* **lib:** import blocks (importFrom / ImportableResource) are now validated at synth against the project's declared targetVersions (default terraform >=1.5.7, opentofu >=1.6.0) instead of the locally installed binary. Projects that declare terraform targets below 1.5.0 now fail synth; projects whose installed binary is older than their declared targets should set validateInstalledBinary: true in cdktf.json.
* **lib:** terraform_data resources are now validated at synth against the project's declared targetVersions (default terraform >=1.5.7, opentofu >=1.6.0) instead of the locally installed binary. Projects that declare terraform targets below 1.4.0 now fail synth; projects whose installed binary is older than their declared targets should set
* **lib:** cloud backends (the cloud block) are now validated at synth against the project's declared targetVersions (default terraform >=1.5.7, opentofu >=1.6.0) instead of the locally installed binary. Projects that declare terraform targets below 1.1.0 now fail synth; projects whose installed binary is older than their declared targets should set validateInstalledBinary: true in cdktf.json.
* **lib:** IAssetPackaging gains a required member omitsDirectoryEntries; external implementations must add it. Custom TerraformAsset assetHash values are now validated against `/^[A-Za-z0-9_.-]+$/` and throw if they contain other characters (e.g. "feature/my-branch").
* **lib:** add asset pipeline foundation types and hash utilities ([#371](https://github.com/open-constructs/cdk-terrain/issues/371))

### Features

* **cli:** add a typescript-pnpm init template and deprecate Yarn ([#422](https://github.com/open-constructs/cdk-terrain/issues/422)) ([81da164](https://github.com/open-constructs/cdk-terrain/commit/81da164860a542ce9f349a9c607ca1f4f373679f))
* **cli:** move the TypeScript template to tsx and TypeScript 6 ([#396](https://github.com/open-constructs/cdk-terrain/issues/396)) ([b50349d](https://github.com/open-constructs/cdk-terrain/commit/b50349d097b2addc39405acb608526de7feaba7e))
* **cli:** point AI coding agents at the CDKTN docs MCP server ([#518](https://github.com/open-constructs/cdk-terrain/issues/518)) ([f257cd9](https://github.com/open-constructs/cdk-terrain/commit/f257cd9065ec5ea45f0270d8c83285469a2e5540))
* **cli:** rename `--cdktf-version` to `--cdktn-version` in `init` ([#228](https://github.com/open-constructs/cdk-terrain/issues/228)) ([dd3818e](https://github.com/open-constructs/cdk-terrain/commit/dd3818e11e1f2511cf94fa19e6636a1e9677a984))
* **cli:** replace HashiCorp checkpoint telemetry with Sentry usage metrics and consent ([#411](https://github.com/open-constructs/cdk-terrain/issues/411)) ([e17046a](https://github.com/open-constructs/cdk-terrain/commit/e17046a9dea2df12ca53c42f61d4c2fdad35699a))
* **cli:** report aggregated stack, provider and command usage metrics ([#413](https://github.com/open-constructs/cdk-terrain/issues/413)) ([ed9b1e5](https://github.com/open-constructs/cdk-terrain/commit/ed9b1e5a5099ae1cac2a36fc4a5094814e998302))
* **cli:** report the installed binary, target versions, platform and package manager in usage metrics ([#412](https://github.com/open-constructs/cdk-terrain/issues/412)) ([bfe26a8](https://github.com/open-constructs/cdk-terrain/commit/bfe26a8cd15d467815a1631daef9fec82c4d3903))
* **cli:** resolve providers from the registry the project targets ([#445](https://github.com/open-constructs/cdk-terrain/issues/445)) ([78898ae](https://github.com/open-constructs/cdk-terrain/commit/78898ae17d6c5d15a5c4fd7c566af910bc40767d))
* **deps:** adopt jsii 6.0 and TypeScript 6 ([#395](https://github.com/open-constructs/cdk-terrain/issues/395)) ([26fa8fa](https://github.com/open-constructs/cdk-terrain/commit/26fa8fa53723d95b05efbd0d9e83127dd4b44089))
* **gha:** Revert "run the affected unit tests against OpenTofu ([#439](https://github.com/open-constructs/cdk-terrain/issues/439))" ([#446](https://github.com/open-constructs/cdk-terrain/issues/446)) ([ae015ef](https://github.com/open-constructs/cdk-terrain/commit/ae015ef2b7ba781ea28516f0c29ead2827e225ff))
* **gha:** run the affected unit tests against OpenTofu ([#439](https://github.com/open-constructs/cdk-terrain/issues/439)) ([823682d](https://github.com/open-constructs/cdk-terrain/commit/823682df87027d4c52776a93f23d3eb2ff8f734b))
* **gha:** run the affected unit tests against OpenTofu ([#447](https://github.com/open-constructs/cdk-terrain/issues/447)) ([c0c4c1c](https://github.com/open-constructs/cdk-terrain/commit/c0c4c1c62795f225cf2ae3a038c5cd50426c89d4))
* **lib:** add asset bundling extension interface ([#442](https://github.com/open-constructs/cdk-terrain/issues/442)) ([7839625](https://github.com/open-constructs/cdk-terrain/commit/78396258ffda7a319d6b40b49ede6f81bdb2f762))
* **lib:** add asset pipeline foundation types and hash utilities ([#371](https://github.com/open-constructs/cdk-terrain/issues/371)) ([a008d12](https://github.com/open-constructs/cdk-terrain/commit/a008d1299389fb74d382c40d751a75014cf53a59))
* **lib:** add asset staging core with no bundling ([#433](https://github.com/open-constructs/cdk-terrain/issues/433)) ([44d8bd1](https://github.com/open-constructs/cdk-terrain/commit/44d8bd1113b9c4918b6e0f57520c7b8e8f9f92dc))
* **lib:** add support for single-file bundler outputs ([#464](https://github.com/open-constructs/cdk-terrain/issues/464)) ([3592db0](https://github.com/open-constructs/cdk-terrain/commit/3592db03d5a7d617e21bc2e57ffdcb0c1eed08c3))
* **lib:** pass ignore strategy through terraform asset ([#472](https://github.com/open-constructs/cdk-terrain/issues/472)) ([705e5b9](https://github.com/open-constructs/cdk-terrain/commit/705e5b939ec92ffd03f6122353767fa947edf150))
* **tests:** add per-test runtime pinning to the integration matrix ([#405](https://github.com/open-constructs/cdk-terrain/issues/405)) ([17c2278](https://github.com/open-constructs/cdk-terrain/commit/17c227833edb8d5fd367ec7040c874bdc37b01c9))


### Bug Fixes

* **cli:** catch failures of the background environment collection ([#531](https://github.com/open-constructs/cdk-terrain/issues/531)) ([c5feed8](https://github.com/open-constructs/cdk-terrain/commit/c5feed809dae12168d743b83648c23175df00114))
* **cli:** correct the constructs range comment in the TypeScript template hook ([#408](https://github.com/open-constructs/cdk-terrain/issues/408)) ([9fc0e43](https://github.com/open-constructs/cdk-terrain/commit/9fc0e436c05d07209232bbecf496618a096f0b54))
* **cli:** don't crash after a successful deploy when an output is missing ([#375](https://github.com/open-constructs/cdk-terrain/issues/375)) ([0bbd64a](https://github.com/open-constructs/cdk-terrain/commit/0bbd64aaf3c22aae786034e302f834ba257f9862))
* **cli:** fail cleanly when the --outputs-file write fails ([#376](https://github.com/open-constructs/cdk-terrain/issues/376)) ([8f9d03a](https://github.com/open-constructs/cdk-terrain/commit/8f9d03ada4ac317056984302a89c62b113bf0095))
* **cli:** make `cdktn get` remove stale files for resources removed from a provider ([#421](https://github.com/open-constructs/cdk-terrain/issues/421)) ([d6e28dc](https://github.com/open-constructs/cdk-terrain/commit/d6e28dcaf49c2cbf98f4d6324edb6664d9573ddf))
* **cli:** match prebuilt providers regardless of the project's registry ([#493](https://github.com/open-constructs/cdk-terrain/issues/493)) ([ea82124](https://github.com/open-constructs/cdk-terrain/commit/ea82124830540848c95fb5b2bec9f96acf6508b8))
* **cli:** probe with `version` instead of `-v` ([#471](https://github.com/open-constructs/cdk-terrain/issues/471)) ([b87ee22](https://github.com/open-constructs/cdk-terrain/commit/b87ee220c7f90a167c2548bdebe2efdcc23000c5))
* **cli:** require patched Node 22.23.4 and bump undici for security fixes ([#516](https://github.com/open-constructs/cdk-terrain/issues/516)) ([76436f5](https://github.com/open-constructs/cdk-terrain/commit/76436f5a173f76edb387228bcb377efc054713d4))
* **cli:** resolve bundled handlers next to the entrypoint ([#414](https://github.com/open-constructs/cdk-terrain/issues/414)) ([49600c1](https://github.com/open-constructs/cdk-terrain/commit/49600c16ee34153d923bde7f0fed4cae19248589))
* **cli:** resolve upgraded providers from the CLI's own registry ([#489](https://github.com/open-constructs/cdk-terrain/issues/489)) ([10672ee](https://github.com/open-constructs/cdk-terrain/commit/10672eee4f24a7f49a791e698e8b798b617fd75c))
* **cli:** stop the top-level error handler racing yargs ([#410](https://github.com/open-constructs/cdk-terrain/issues/410)) ([5d0c2ef](https://github.com/open-constructs/cdk-terrain/commit/5d0c2ef954362a9dc62ff31e5b4a8a8c7380a390))
* **deps:** move jsii-rosetta to 6.0.16 for stream-json 3 ([#463](https://github.com/open-constructs/cdk-terrain/issues/463)) ([f1ec16f](https://github.com/open-constructs/cdk-terrain/commit/f1ec16f2be92d518c513ade6813985bd71628767))
* **gha:** authenticate to public.ecr.aws in the docker image build ([#519](https://github.com/open-constructs/cdk-terrain/issues/519)) ([c65bf2f](https://github.com/open-constructs/cdk-terrain/commit/c65bf2f27ab47bf9796465aa0e1b3f886401d73f))
* **gha:** don't fail the pnpm upgrade jobs on ignored dep builds ([#399](https://github.com/open-constructs/cdk-terrain/issues/399)) ([5b66342](https://github.com/open-constructs/cdk-terrain/commit/5b663422a0e5880c17a05753ab5f72d1fc2aa4b4))
* **gha:** move the jsii package cache out of the container HOME ([#514](https://github.com/open-constructs/cdk-terrain/issues/514)) ([df5b490](https://github.com/open-constructs/cdk-terrain/commit/df5b4901affbe03161e6f28d2994f51d028ce5ed))
* **gha:** pass -R to gh pr edit in release_github relabel step ([#372](https://github.com/open-constructs/cdk-terrain/issues/372)) ([358edc7](https://github.com/open-constructs/cdk-terrain/commit/358edc7c39b0b380ba89fd31881f0577fe9b6214))
* **gha:** push only the prerelease tag from prepare-next ([#476](https://github.com/open-constructs/cdk-terrain/issues/476)) ([848f2a6](https://github.com/open-constructs/cdk-terrain/commit/848f2a648bf091265a50e1cccf61fba1ddfa198c))
* **lib:** avoid terraform init plugin-cache race in test matchers ([#467](https://github.com/open-constructs/cdk-terrain/issues/467)) ([26847f9](https://github.com/open-constructs/cdk-terrain/commit/26847f9c7b3eb7d3841e07d48d5e7c81681b3bfd))
* **lib:** retry the staging install without --prefer-offline outside CI ([#407](https://github.com/open-constructs/cdk-terrain/issues/407)) ([7bb26e7](https://github.com/open-constructs/cdk-terrain/commit/7bb26e77441db29afd7b0140318347e44898760a))
* **provider-generator:** pass the default provider configuration a module requires on get ([#466](https://github.com/open-constructs/cdk-terrain/issues/466)) ([a5225ab](https://github.com/open-constructs/cdk-terrain/commit/a5225ab72fe0fde7763ab6388722ce0dfb7a2763))
* **provider-generator:** pick the docs registry from targetVersions ([#443](https://github.com/open-constructs/cdk-terrain/issues/443)) ([00f2884](https://github.com/open-constructs/cdk-terrain/commit/00f288457839f2c3ddf40080b33004980af96c6d))
* **provider-generator:** pick the module docs registry from targetVersions ([#484](https://github.com/open-constructs/cdk-terrain/issues/484)) ([8200330](https://github.com/open-constructs/cdk-terrain/commit/8200330a9f4b7c020c12fff4bd6fcdaf8f7f5098))
* **provider-generator:** regenerate bindings when the target registry changes ([#490](https://github.com/open-constructs/cdk-terrain/issues/490)) ([813e022](https://github.com/open-constructs/cdk-terrain/commit/813e022e9b8c464ed17621628acd123719b1a06f))
* **provider-generator:** satisfy module provider configuration aliases on get ([#383](https://github.com/open-constructs/cdk-terrain/issues/383)) ([54a8217](https://github.com/open-constructs/cdk-terrain/commit/54a8217205f07eea00cff19a02b9214afd44f880))
* **provider-generator:** stop a provider_functions resource clobbering the functions submodule ([#403](https://github.com/open-constructs/cdk-terrain/issues/403)) ([cf19de9](https://github.com/open-constructs/cdk-terrain/commit/cf19de9531aca75748a92ee27d55045d02a821ba))
* **tests:** await the pip install in the python provider command tests ([#478](https://github.com/open-constructs/cdk-terrain/issues/478)) ([1c83a36](https://github.com/open-constructs/cdk-terrain/commit/1c83a3607f99927253d7d783f1b46d6bc9e36e22))
* **tests:** bound and retry the dist publish to the local registry ([#425](https://github.com/open-constructs/cdk-terrain/issues/425)) ([cc9f9e2](https://github.com/open-constructs/cdk-terrain/commit/cc9f9e250351e91c2b509ba360dcbc8917c5e45f))
* **tests:** build the edge provider bindings in their own cached Nx target ([#482](https://github.com/open-constructs/cdk-terrain/issues/482)) ([f480cc9](https://github.com/open-constructs/cdk-terrain/commit/f480cc966896a680e29f4a1e5fabd0a337b5b512))
* **tests:** drop unused ts-jest transform from shared jest preset ([#382](https://github.com/open-constructs/cdk-terrain/issues/382)) ([03f6e16](https://github.com/open-constructs/cdk-terrain/commit/03f6e169a6b9d995e4dd88773a2795d24ed135eb))
* **tests:** mark the terraform-cloud target Terraform-only in the matrix ([#430](https://github.com/open-constructs/cdk-terrain/issues/430)) ([b0deefa](https://github.com/open-constructs/cdk-terrain/commit/b0deefa874d5585f6c0ed140d7e8ab519155f05c))
* **tests:** run example builds with the Nx cache skipped ([#477](https://github.com/open-constructs/cdk-terrain/issues/477)) ([3e25e13](https://github.com/open-constructs/cdk-terrain/commit/3e25e13e1a6cf5ee3507e40b6cff740cfdc97148))
* **tools:** declare the cdktn-cli bundle as a cached Nx output with its real inputs ([#485](https://github.com/open-constructs/cdk-terrain/issues/485)) ([10dd118](https://github.com/open-constructs/cdk-terrain/commit/10dd118b8a5772184ca15c2e05bc9e3f505c6c85))
* **tools:** make the workspace build, package, lint and test on Windows ([#364](https://github.com/open-constructs/cdk-terrain/issues/364)) ([8dcddbe](https://github.com/open-constructs/cdk-terrain/commit/8dcddbef29da743107d44591fef52e3be24979f5))


### Code Refactoring

* **lib:** Remove the ValidateBinaryVersion synth-time binary probe ([#457](https://github.com/open-constructs/cdk-terrain/issues/457)) ([e60142e](https://github.com/open-constructs/cdk-terrain/commit/e60142e4d355b917310d6ac84f1f9b086a56437a))
* **lib:** Use declared targetVersions for synth-time validation of import blocks ([#454](https://github.com/open-constructs/cdk-terrain/issues/454)) ([c0097f4](https://github.com/open-constructs/cdk-terrain/commit/c0097f4812a58fd8671d2e65e3b72abbf5a45fdd))
* **lib:** Use declared targetVersions for synth-time validation of resource moves ([#453](https://github.com/open-constructs/cdk-terrain/issues/453)) ([43edc1e](https://github.com/open-constructs/cdk-terrain/commit/43edc1ef8238332fa428cd1ca24a06b3d79e8a32))
* **lib:** Use declared targetVersions for synth-time validation of terraform_data ([#455](https://github.com/open-constructs/cdk-terrain/issues/455)) ([a1c125b](https://github.com/open-constructs/cdk-terrain/commit/a1c125bb39c27e1aebecad87023c4aa237bdbf49))
* **lib:** Use declared targetVersions for synth-time validation of the cloud backend ([#456](https://github.com/open-constructs/cdk-terrain/issues/456)) ([4a83507](https://github.com/open-constructs/cdk-terrain/commit/4a83507815da6d021cd5a262533250e65fa9fc8f))


### Miscellaneous Chores

* add OpenTofu and current Terraform to the jsii-terraform image ([#394](https://github.com/open-constructs/cdk-terrain/issues/394)) ([2f29d5a](https://github.com/open-constructs/cdk-terrain/commit/2f29d5a8d45b047c5450eee9640e1cbaaee98c8d))
* declare complete Nx build outputs so cache hits restore them ([#474](https://github.com/open-constructs/cdk-terrain/issues/474)) ([794cf77](https://github.com/open-constructs/cdk-terrain/commit/794cf779ace2f3bc4cbe1b19913933891cded4f4))
* **deps:** move the remaining packages to TypeScript 6 ([#406](https://github.com/open-constructs/cdk-terrain/issues/406)) ([c55d360](https://github.com/open-constructs/cdk-terrain/commit/c55d36032c7fe6295f52b0a54a72e75d2b974f18))
* **deps:** move the root TypeScript to 6 ([#417](https://github.com/open-constructs/cdk-terrain/issues/417)) ([3cae1e2](https://github.com/open-constructs/cdk-terrain/commit/3cae1e22f43f81ae1ab3e926d7f85ed5fee84318))
* **deps:** Update xstate to v5.32.4 ([#333](https://github.com/open-constructs/cdk-terrain/issues/333)) ([5ebf74f](https://github.com/open-constructs/cdk-terrain/commit/5ebf74fdbb37a74514a30560c4126fb272286384))
* **deps:** upgrade @sentry/node to 10.x ([#409](https://github.com/open-constructs/cdk-terrain/issues/409)) ([2714fff](https://github.com/open-constructs/cdk-terrain/commit/2714fff6d4a583a6679b7f7a7dd5c38c43a07111))
* **deps:** use caret ranges for unbundled runtime dependencies ([#503](https://github.com/open-constructs/cdk-terrain/issues/503)) ([e722357](https://github.com/open-constructs/cdk-terrain/commit/e7223576c5d62c2c893aae16b230c00ef933af7f))
* **docs:** add the test-audit skill for authoring and auditing tests ([#475](https://github.com/open-constructs/cdk-terrain/issues/475)) ([909c612](https://github.com/open-constructs/cdk-terrain/commit/909c61296663e656a19eedd25cb1ff093bf11407))
* **examples:** move the TypeScript examples to tsx and TypeScript 6 ([#419](https://github.com/open-constructs/cdk-terrain/issues/419)) ([857e182](https://github.com/open-constructs/cdk-terrain/commit/857e1821a99aa641b4d0e46afd3abdf7e449cdb4))
* Flexible python version ([#420](https://github.com/open-constructs/cdk-terrain/issues/420)) ([955f62a](https://github.com/open-constructs/cdk-terrain/commit/955f62a3c9f887d2be64e9c31da8fb30653dcbc6))
* **gha:** adopt the new jsii-terraform image and test Terraform 1.5.7 + 1.16.1 ([#398](https://github.com/open-constructs/cdk-terrain/issues/398)) ([3ad760b](https://github.com/open-constructs/cdk-terrain/commit/3ad760bceef6feb982ce630ed400302c9e229082))
* **gha:** gate dependency upgrades on release age ([#418](https://github.com/open-constructs/cdk-terrain/issues/418)) ([b611a87](https://github.com/open-constructs/cdk-terrain/commit/b611a87d5c798bb82c64fc68378df87a2761f9d8))
* **gha:** retire Docker Hub publishing of jsii-terraform ([#388](https://github.com/open-constructs/cdk-terrain/issues/388)) ([e53cddf](https://github.com/open-constructs/cdk-terrain/commit/e53cddf6a58c85438f3a77f10c2e3c09ae47a397))
* **gha:** select the CLI by binary name instead of concatenating a version ([#438](https://github.com/open-constructs/cdk-terrain/issues/438)) ([914da56](https://github.com/open-constructs/cdk-terrain/commit/914da565a0bf580004d72f17853603ae60e2056a))
* **gha:** skip the remote Nx cache in the release workflow ([#487](https://github.com/open-constructs/cdk-terrain/issues/487)) ([bce91da](https://github.com/open-constructs/cdk-terrain/commit/bce91da3a0abf2178b3909af486cebc5672d4876))
* **lib:** stop publishing build state in the cdktn package ([#397](https://github.com/open-constructs/cdk-terrain/issues/397)) ([51e4a95](https://github.com/open-constructs/cdk-terrain/commit/51e4a95a0d88920af3797f2cd36b9d7c5fd753c2))
* npm-check-updates && pnpm update ([#326](https://github.com/open-constructs/cdk-terrain/issues/326)) ([7095f6b](https://github.com/open-constructs/cdk-terrain/commit/7095f6b1f84205ba712dee89274257235b885722))
* **readme:** point to the cdktn-io/action GitHub Action ([#504](https://github.com/open-constructs/cdk-terrain/issues/504)) ([e387852](https://github.com/open-constructs/cdk-terrain/commit/e38785263e543d492f6a32bcc9149bb71054e43e)), closes [#58](https://github.com/open-constructs/cdk-terrain/issues/58)
* **tests:** add timeout handling to spawned commands ([#432](https://github.com/open-constructs/cdk-terrain/issues/432)) ([ddb4a8a](https://github.com/open-constructs/cdk-terrain/commit/ddb4a8a06f0c9f151c174a6dae9ceeab6fc51047))
* **tests:** run the function-binding scripts with tsx ([#431](https://github.com/open-constructs/cdk-terrain/issues/431)) ([fec67bf](https://github.com/open-constructs/cdk-terrain/commit/fec67bf379aec3384bb9aae867729356336de2af))


### Tests

* **lib:** ensure TerraformAsset stage within stack own directory ([#434](https://github.com/open-constructs/cdk-terrain/issues/434)) ([9a80366](https://github.com/open-constructs/cdk-terrain/commit/9a80366041d4ce6dd940b6ff0c05b7d8e26b6639))
* **lib:** move matcher Docker fixture to a provider version OpenTofu accepts ([#429](https://github.com/open-constructs/cdk-terrain/issues/429)) ([7b0da12](https://github.com/open-constructs/cdk-terrain/commit/7b0da12366f77f37123b137384f57d42795d9553))
* **tests:** move the python providers fixture to Docker provider 3.9.0 ([#440](https://github.com/open-constructs/cdk-terrain/issues/440)) ([a678473](https://github.com/open-constructs/cdk-terrain/commit/a6784733f5bdff6a00b3583a03328f4cf870dc27))
* **tests:** move the remaining kreuzwerker/docker pins off unsigned versions ([#459](https://github.com/open-constructs/cdk-terrain/issues/459)) ([d855cc1](https://github.com/open-constructs/cdk-terrain/commit/d855cc11942524caeb486ddc94b8e621f713598e))
* **tests:** move the testing-matchers fixtures to Docker provider 3.x ([#436](https://github.com/open-constructs/cdk-terrain/issues/436)) ([8e2c60e](https://github.com/open-constructs/cdk-terrain/commit/8e2c60e274ab71789a3e53ffcb6c92041d48598b))
* **tests:** re-enable the Python edge integration test ([#404](https://github.com/open-constructs/cdk-terrain/issues/404)) ([0a80626](https://github.com/open-constructs/cdk-terrain/commit/0a806264567cc73816e4277cb2f7e1306f7a7674))

## [0.24.0](https://github.com/open-constructs/cdk-terrain/compare/v0.23.4...v0.24.0) (2026-08-06)


### ⚠ BREAKING CHANGES

* **lib:** validate Terraform function versions by default ([#362](https://github.com/open-constructs/cdk-terrain/issues/362))
* **deps:** Require Node 22 minimum ([#345](https://github.com/open-constructs/cdk-terrain/issues/345))
* **lib:** preserve symlinks in TerraformAsset walkers ([#321](https://github.com/open-constructs/cdk-terrain/issues/321))
* **cli:** replace node-fetch with undici ([#306](https://github.com/open-constructs/cdk-terrain/issues/306))

### Features

* **lib:** canonical asset hashes behind the canonicalAssetHashes feature flag ([#323](https://github.com/open-constructs/cdk-terrain/issues/323)) ([76dd4ff](https://github.com/open-constructs/cdk-terrain/commit/76dd4ff80a26df3ac2202ce299e416ea430d9685))
* **lib:** validate Terraform function versions by default ([#362](https://github.com/open-constructs/cdk-terrain/issues/362)) ([4ac0736](https://github.com/open-constructs/cdk-terrain/commit/4ac0736e98bf378144d1f109edb831dc4b166016))
* support newer provider plugin-protocol features via targetVersions (RFC-04) ([#296](https://github.com/open-constructs/cdk-terrain/issues/296)) ([90322f9](https://github.com/open-constructs/cdk-terrain/commit/90322f97388207362ad6a0a19a312353df213a73))


### Bug Fixes

* **cli:** don't downgrade prebuilt providers on a transient registry failure ([#298](https://github.com/open-constructs/cdk-terrain/issues/298)) ([a960c5c](https://github.com/open-constructs/cdk-terrain/commit/a960c5c69e8046481460c8061448dc48567ee1ee))
* **cli:** include dev dependencies in npm version lookup ([#280](https://github.com/open-constructs/cdk-terrain/issues/280)) ([955204a](https://github.com/open-constructs/cdk-terrain/commit/955204a9d7913aede55b86710a80624ac567ca5f))
* **docs:** fix stale constructs pin breaking with()/IMixin docs ([#305](https://github.com/open-constructs/cdk-terrain/issues/305)) ([605cf63](https://github.com/open-constructs/cdk-terrain/commit/605cf639c4c021048ee84f8f44daf78d037f4ded))
* **gha:** Allow pnpm to update the lockfile after package updates ([#318](https://github.com/open-constructs/cdk-terrain/issues/318)) ([a899b7c](https://github.com/open-constructs/cdk-terrain/commit/a899b7c86edefce60803facd9299827a1fffde46))
* **gha:** Fix pnpm upgrade workflow ([#335](https://github.com/open-constructs/cdk-terrain/issues/335)) ([e1a69fc](https://github.com/open-constructs/cdk-terrain/commit/e1a69fc40410e45d7d686095419e67b60bb8d590))
* **gha:** flip merged release PR label to autorelease: tagged ([#302](https://github.com/open-constructs/cdk-terrain/issues/302)) ([8d64f6c](https://github.com/open-constructs/cdk-terrain/commit/8d64f6c1194c58d5e06e3b6f69a6fe9562b4e49e))
* **gha:** mint the Go-publish token from the CDKTN Maintainers app ([#369](https://github.com/open-constructs/cdk-terrain/issues/369)) ([71921ce](https://github.com/open-constructs/cdk-terrain/commit/71921ce974f46d061a4689b91b2114a5b1ee9067))
* **gha:** mint the Go-publish token from the open-constructs-cdktn App ([#368](https://github.com/open-constructs/cdk-terrain/issues/368)) ([179f10c](https://github.com/open-constructs/cdk-terrain/commit/179f10c13ba7ee226c491e100b84681d554032bb))
* **gha:** pass the Go-publish App token as x-access-token userinfo ([#370](https://github.com/open-constructs/cdk-terrain/issues/370)) ([4e3ff19](https://github.com/open-constructs/cdk-terrain/commit/4e3ff192355942a55c72350c81b9d9d7348eab21))
* **lib:** Disallow constructs 10.8 until support can be added ([#363](https://github.com/open-constructs/cdk-terrain/issues/363)) ([8bdae0d](https://github.com/open-constructs/cdk-terrain/commit/8bdae0d90c16429e4bd66a72760e8527b87a5c2f))
* **lib:** preserve symlinks in TerraformAsset walkers ([#321](https://github.com/open-constructs/cdk-terrain/issues/321)) ([6360e20](https://github.com/open-constructs/cdk-terrain/commit/6360e202c5bd04e81e5d08e4a0511554c46fcb4a))
* typo in `moveFromId` JSDoc ([#355](https://github.com/open-constructs/cdk-terrain/issues/355)) ([e1cf8ce](https://github.com/open-constructs/cdk-terrain/commit/e1cf8ce03a6beeefa95ffedb0ff5be00831ccd20))


### Miscellaneous Chores

* **cli:** replace Ink + React with smaller-tree CLI libraries ([#264](https://github.com/open-constructs/cdk-terrain/issues/264)) ([a6aff7e](https://github.com/open-constructs/cdk-terrain/commit/a6aff7e6cbb9eeca173af898ea1b48b322cc7c16))
* **cli:** replace node-fetch with undici ([#306](https://github.com/open-constructs/cdk-terrain/issues/306)) ([1317141](https://github.com/open-constructs/cdk-terrain/commit/1317141b81c37a4c1f260050cf2bb6d4781c529a))
* **deps:** bump glob to 13.0.6 ([#307](https://github.com/open-constructs/cdk-terrain/issues/307)) ([47ee2bb](https://github.com/open-constructs/cdk-terrain/commit/47ee2bb36112ce2c80d1d3dc87a4d14cd23de34f))
* **deps:** bump the github-actions-backward-compatible group with 2 updates ([#295](https://github.com/open-constructs/cdk-terrain/issues/295)) ([eab2a01](https://github.com/open-constructs/cdk-terrain/commit/eab2a016d08481bec04d83e3d70c7b9dcda5d414))
* **deps:** replace lerna with nx ([#315](https://github.com/open-constructs/cdk-terrain/issues/315)) ([94999fc](https://github.com/open-constructs/cdk-terrain/commit/94999fc2de2093bdf733adc41f2877bdb38bc126))
* **deps:** Require Node 22 minimum ([#345](https://github.com/open-constructs/cdk-terrain/issues/345)) ([2bf315d](https://github.com/open-constructs/cdk-terrain/commit/2bf315d763cae0efbc5497d4c8e6630943cd5053))
* **deps:** update ci-info to 4.4.0 across all packages ([#329](https://github.com/open-constructs/cdk-terrain/issues/329)) ([557a163](https://github.com/open-constructs/cdk-terrain/commit/557a16315aa1e118b530e709db85459c7d60b6c7))
* **deps:** update fs-extra to 11.3.6 across all packages ([#328](https://github.com/open-constructs/cdk-terrain/issues/328)) ([95753a9](https://github.com/open-constructs/cdk-terrain/commit/95753a93c7edc0b667f0e7e9696ffb86142e25dd))
* **deps:** update minimatch to 10.2.5 ([#330](https://github.com/open-constructs/cdk-terrain/issues/330)) ([d1c1c53](https://github.com/open-constructs/cdk-terrain/commit/d1c1c53c747a53dbfbcfdfbbe2bf02ca0b2c6668))
* **deps:** Update sscaff to v2.0.388 ([#331](https://github.com/open-constructs/cdk-terrain/issues/331)) ([38ea0ba](https://github.com/open-constructs/cdk-terrain/commit/38ea0ba85ad6ae6fd4c7207747239478abea2edd))
* **deps:** Update zod to v4.4.3 ([#332](https://github.com/open-constructs/cdk-terrain/issues/332)) ([c10ee35](https://github.com/open-constructs/cdk-terrain/commit/c10ee352831d11d6a8d26bcc093c238b475ffd18))
* **deps:** Upgrade dependencies ([#347](https://github.com/open-constructs/cdk-terrain/issues/347)) ([45d3a66](https://github.com/open-constructs/cdk-terrain/commit/45d3a66dae07df574562f2213b384b9ea3ea52ba))
* remove cdktf from tests ([#277](https://github.com/open-constructs/cdk-terrain/issues/277)) ([dc9a8e9](https://github.com/open-constructs/cdk-terrain/commit/dc9a8e9ee91dbcd8a8cb1ecc8d3cb5f06ee7c743))
* ship Terraform 1.15.8 in the jsii-terraform image ([#367](https://github.com/open-constructs/cdk-terrain/issues/367)) ([deaa9b0](https://github.com/open-constructs/cdk-terrain/commit/deaa9b092fb1adae2217213351f65c2b8b3e8ca9))
* Upgrade dependencies for lib ([#348](https://github.com/open-constructs/cdk-terrain/issues/348)) ([d616f17](https://github.com/open-constructs/cdk-terrain/commit/d616f17e5bb1d3071689ef753248ba6af11875e1))

## [0.23.4](https://github.com/open-constructs/cdk-terrain/compare/v0.23.3...v0.23.4) (2026-07-02)


### Features

* **cli:** validate Terraform CLI feature versions ([#237](https://github.com/open-constructs/cdk-terrain/issues/237)) ([32d434c](https://github.com/open-constructs/cdk-terrain/commit/32d434c1f47453f8648b9ea5dfc481e07fce360d))
* declared Terraform/OpenTofu target versions (validation foundation) ([#269](https://github.com/open-constructs/cdk-terrain/issues/269)) ([0aa2343](https://github.com/open-constructs/cdk-terrain/commit/0aa234399933be88c55c8c82b03fce4f9ddf600a))
* **lib:** S3-backend - Add `useLockfile` field and update `dynamodbTable` deprecated JSDoc ([#234](https://github.com/open-constructs/cdk-terrain/issues/234)) ([32a408f](https://github.com/open-constructs/cdk-terrain/commit/32a408fd8040afab63080d9c096f355d45fe2e98))
* **lib:** validate Fn usage against Terraform/OpenTofu versions ([#268](https://github.com/open-constructs/cdk-terrain/issues/268)) ([cdf8115](https://github.com/open-constructs/cdk-terrain/commit/cdf811544b7c8327f219f9668f30a574bfbec87b))


### Bug Fixes

* **cli:** don't mistake terraform error output for a missing-variable prompt ([#267](https://github.com/open-constructs/cdk-terrain/issues/267)) ([0ea946f](https://github.com/open-constructs/cdk-terrain/commit/0ea946f21025f3894215b2c58a829189539a9416))
* **cli:** release terraform state lock when interrupting diff/deploy ([#284](https://github.com/open-constructs/cdk-terrain/issues/284)) ([de617db](https://github.com/open-constructs/cdk-terrain/commit/de617dbb5e26a606e611f9a5477a12245f0650f4))
* **cli:** resolve prebuilt Java provider versions via repo1.maven.org ([#285](https://github.com/open-constructs/cdk-terrain/issues/285)) ([d5af07d](https://github.com/open-constructs/cdk-terrain/commit/d5af07dd8679b5b6746b7b790d2558341f0fea26))
* **gha:** Adding CHANGELOG.md to prettier ignore list ([#258](https://github.com/open-constructs/cdk-terrain/issues/258)) ([5160469](https://github.com/open-constructs/cdk-terrain/commit/516046999da85ae5b158ba1d23ab1a1c7c81b586))
* **gha:** pull jsii-terraform CI image from GHCR instead of Docker Hub ([#261](https://github.com/open-constructs/cdk-terrain/issues/261)) ([f19d34b](https://github.com/open-constructs/cdk-terrain/commit/f19d34b4d64d09571b4789fd4a45b520da2827e2))
* **provider-generator:** copy only publishable files into the jsii compile bundle ([#292](https://github.com/open-constructs/cdk-terrain/issues/292)) ([562d4c7](https://github.com/open-constructs/cdk-terrain/commit/562d4c7b90ba37c1b1e1385f552c86e4f1ee7879))
* **provider-generator:** match shorthand provider sources against OpenTofu schema keys ([#293](https://github.com/open-constructs/cdk-terrain/issues/293)) ([fda0103](https://github.com/open-constructs/cdk-terrain/commit/fda0103de7d65956f8172af0055e6c880d7065cf))
* **release:** add Changelog title for correct release-please insertion ([#255](https://github.com/open-constructs/cdk-terrain/issues/255)) ([004818a](https://github.com/open-constructs/cdk-terrain/commit/004818a5ee554f0276ea8f0718ce6ffb0e5037fe))
* **release:** drop devEngines.packageManager that broke npm publish ([ef508a6](https://github.com/open-constructs/cdk-terrain/commit/ef508a659e52bb8f5cd0d827e4cad8ff70e0809d))
* **tools:** repair generate-function-bindings tool ([#273](https://github.com/open-constructs/cdk-terrain/issues/273)) ([821e1cf](https://github.com/open-constructs/cdk-terrain/commit/821e1cffcc1fa3973267a20b7af73197b7a3190b))


### Miscellaneous Chores

* Add Gradle to Mise config ([#271](https://github.com/open-constructs/cdk-terrain/issues/271)) ([1578270](https://github.com/open-constructs/cdk-terrain/commit/1578270b57ef6eebc75df74e96d5329f9603b277))
* add pnpm to mise ([#266](https://github.com/open-constructs/cdk-terrain/issues/266)) ([48ab91f](https://github.com/open-constructs/cdk-terrain/commit/48ab91f7fa268a9c15daa2d041fe30e31b6015bc))
* add uv to mise ([#260](https://github.com/open-constructs/cdk-terrain/issues/260)) ([163cf3d](https://github.com/open-constructs/cdk-terrain/commit/163cf3df117170c74a01598668b2e56e618a2e19))
* **deps:** bump nrwl/nx-set-shas from 38457b511e60ee4e1da09255b658e480748a1af4 to afb73a62d26e41464e9254689e1fd6122ee683c1 ([#236](https://github.com/open-constructs/cdk-terrain/issues/236)) ([b5ac018](https://github.com/open-constructs/cdk-terrain/commit/b5ac018a03b6195d12da7631076b41e5b36ebaeb))
* **deps:** bump the github-actions-backward-compatible group across 1 directory with 7 updates ([#235](https://github.com/open-constructs/cdk-terrain/issues/235)) ([de67d9f](https://github.com/open-constructs/cdk-terrain/commit/de67d9f3ec59f99d6e736e5c01fe365581a01c79))
* **deps:** replace uuid dependency with node:crypto.randomUUID ([#291](https://github.com/open-constructs/cdk-terrain/issues/291)) ([6d3657a](https://github.com/open-constructs/cdk-terrain/commit/6d3657af14fe6abb598689999b5756bec672fa4c))
* ESLint ignore test edge-provider-bindings ([#270](https://github.com/open-constructs/cdk-terrain/issues/270)) ([ba407bb](https://github.com/open-constructs/cdk-terrain/commit/ba407bbe4742ab2c6126114341b928d729347114))
* Fix Verdaccio logging config ([#272](https://github.com/open-constructs/cdk-terrain/issues/272)) ([aded64b](https://github.com/open-constructs/cdk-terrain/commit/aded64b0e28e1056bf8b9b818a0daa728be1cb94))
* **gha:** parallelize provider binding generation for documentation examples ([#244](https://github.com/open-constructs/cdk-terrain/issues/244)) ([0a9c955](https://github.com/open-constructs/cdk-terrain/commit/0a9c9554f3936e95c1291a911d4b1cc59bf66644))
* Migrate package manager from yarn to pnpm ([#170](https://github.com/open-constructs/cdk-terrain/issues/170)) ([d23da4e](https://github.com/open-constructs/cdk-terrain/commit/d23da4e11bc93aa387abf35fbba1b628724190f0))
* migrate planning artifacts to cdktn-planning [skip ci] ([968c358](https://github.com/open-constructs/cdk-terrain/commit/968c358b2c82f2ff5aa4cdb18b12fe9467129d6f))
* **release:** add release-please automation for versioning ([#243](https://github.com/open-constructs/cdk-terrain/issues/243)) ([c759eec](https://github.com/open-constructs/cdk-terrain/commit/c759eec921d164ce171878ed50eeaee5b5c59749))
* Remove dependency-pinner tool ([#250](https://github.com/open-constructs/cdk-terrain/issues/250)) ([42c27d5](https://github.com/open-constructs/cdk-terrain/commit/42c27d5b65c8473236c0cf784668e62a13c0559b))
* Remove unused dependencies ([#281](https://github.com/open-constructs/cdk-terrain/issues/281)) ([c7de65e](https://github.com/open-constructs/cdk-terrain/commit/c7de65e965a4575c5359b6923dde2f467e1855ee))
* **tests:** run verdaccio in-process ([#248](https://github.com/open-constructs/cdk-terrain/issues/248)) ([c17677d](https://github.com/open-constructs/cdk-terrain/commit/c17677dc27706a626dcf5f88baa2e323787a2cf6))
* Update JSII version constraint ([#245](https://github.com/open-constructs/cdk-terrain/issues/245)) ([d89558f](https://github.com/open-constructs/cdk-terrain/commit/d89558f568eff134969586a5cd572869d3910955))
* Update scheduled workflows to only run on open-constructs/cdk-terrain ([#256](https://github.com/open-constructs/cdk-terrain/issues/256)) ([ba408cf](https://github.com/open-constructs/cdk-terrain/commit/ba408cf1623ed4e5cbd9df3fb4607c7e67754dd8))

## 0.23.3

### chore

- chore(gha): cap missing integration matrix parallelism [\#239](https://github.com/open-constructs/cdk-terrain/pull/239)
- chore(gha): remove Scout trace export workflow [\#241](https://github.com/open-constructs/cdk-terrain/pull/241)
- chore: fix releases [\#242](https://github.com/open-constructs/cdk-terrain/pull/242)
- chore(gha): run integration tests on Depot runners [\#238](https://github.com/open-constructs/cdk-terrain/pull/238)
- chore(deps): bump typescript to 5.9.3 across the repo [\#231](https://github.com/open-constructs/cdk-terrain/pull/231)
- chore: Upgrade jsii [\#223](https://github.com/open-constructs/cdk-terrain/pull/223)
- chore: Revise README links to documentation and language support [\#221](https://github.com/open-constructs/cdk-terrain/pull/221)
- chore: Pin node version to 22.22.2 via .nvmrc [\#212](https://github.com/open-constructs/cdk-terrain/pull/212)
- chore: Add gradle cache to the examples and integration CI workflows [\#211](https://github.com/open-constructs/cdk-terrain/pull/211)
- chore: Add PR workflow concurrency group and CI Label Filter job [\#204](https://github.com/open-constructs/cdk-terrain/pull/204)
- chore(tests): add verdaccio to package.json [\#202](https://github.com/open-constructs/cdk-terrain/pull/202)
- chore(tests): don't require other language builds [\#201](https://github.com/open-constructs/cdk-terrain/pull/201)
- chore(tests): Ensure we terminate Verdaccio [\#199](https://github.com/open-constructs/cdk-terrain/pull/199)
- chore: rewrite https://cdk.tf links [\#197](https://github.com/open-constructs/cdk-terrain/pull/197)
- chore: Update examples help files [\#194](https://github.com/open-constructs/cdk-terrain/pull/194)

### feat

- feat: faster JSON stringify [\#224](https://github.com/open-constructs/cdk-terrain/pull/224)
- feat(lib): allow disabling creation stacks [\#215](https://github.com/open-constructs/cdk-terrain/pull/215)

### fix

- fix(lib): surface stderr/stdout on exec() failures via toString() [\#207](https://github.com/open-constructs/cdk-terrain/pull/207)

## 0.23.2

### chore

- chore: Update npm version to support OIDC trusted publishing [\#205](https://github.com/open-constructs/cdk-terrain/pull/205)
- chore: Fix publib running to use npx rather than yarn [\#203](https://github.com/open-constructs/cdk-terrain/pull/203)
- chore(tests): Add test for Node type stripping [\#198](https://github.com/open-constructs/cdk-terrain/pull/198)
- chore(gha): Enable NPM OIDC Publishing [\#195](https://github.com/open-constructs/cdk-terrain/pull/195)
- chore: remove mention of Hashicorp support [\#193](https://github.com/open-constructs/cdk-terrain/pull/193)
- chore: consolidate release workflows for npm OIDC [\#192](https://github.com/open-constructs/cdk-terrain/pull/192)
- chore: tell users to search for cdktn on npm [\#185](https://github.com/open-constructs/cdk-terrain/pull/185)
- chore: replace cdk.tf/modules-and-providers links [\#184](https://github.com/open-constructs/cdk-terrain/pull/184)
- chore: fix references to cdktf in TS examples [\#183](https://github.com/open-constructs/cdk-terrain/pull/183)
- chore: point to correct docs repo [\#181](https://github.com/open-constructs/cdk-terrain/pull/181)
- chore: delete Vercel config for cdk.tf site [\#180](https://github.com/open-constructs/cdk-terrain/pull/180)
- chore(gha): optimise integration & provider-integration CI pipelines [\#178](https://github.com/open-constructs/cdk-terrain/pull/178)
- chore(gha): optimise examples CI pipeline [\#175](https://github.com/open-constructs/cdk-terrain/pull/175)
- chore: migrate jest to @nx/jest plugin with swc-jest [\#160](https://github.com/open-constructs/cdk-terrain/pull/160)
- chore: replace yazl with fflate [\#148](https://github.com/open-constructs/cdk-terrain/pull/148)
- chore(lib): Move cdktn package to src/ and lib/ layout [\#145](https://github.com/open-constructs/cdk-terrain/pull/145)
- chore: Consolidate PR CI into tiered orchestrator workflow [\#143](https://github.com/open-constructs/cdk-terrain/pull/143)

### fix

- fix(gha): Need to grant permission on workflow call job [\#196](https://github.com/open-constructs/cdk-terrain/pull/196)
- fix(cli): Fix input getting split between cdktn and Terraform [\#191](https://github.com/open-constructs/cdk-terrain/pull/191)
- fix(cli): restore non-bundled dependencies [\#190](https://github.com/open-constructs/cdk-terrain/pull/190)
- fix: Configurable dist artifact name to fix release workflows [\#189](https://github.com/open-constructs/cdk-terrain/pull/189)
- fix(tests): pass --no-compile to pip in python integration tests [\#188](https://github.com/open-constructs/cdk-terrain/pull/188)
- fix(cli): pass languageOptions to `get` [\#179](https://github.com/open-constructs/cdk-terrain/pull/179)
- fix(provider-generator): add missing semicolons [\#177](https://github.com/open-constructs/cdk-terrain/pull/177)

### feat

- feat(provider-generator): configurable import extensions [\#151](https://github.com/open-constructs/cdk-terrain/pull/151)

## 0.23.1

### fix

- fix(cli): forward stderr output in spawnInteractive [\#173](https://github.com/open-constructs/cdk-terrain/pull/173)
- fix(provider-generator): Fix code generation failures caused by case insensitive name collisions [\#165](https://github.com/open-constructs/cdk-terrain/pull/165)
- fix(tests): pin Verdaccio registry on publish/install in run-against-dist [\#157](https://github.com/open-constructs/cdk-terrain/pull/157)

### test

- test(hcl2cdk): speed up synth tests and stop leaking temp dirs [\#174](https://github.com/open-constructs/cdk-terrain/pull/174)

### chore

- chore: clean up leaked temp directories in unit tests - Provider Generator types test fix [\#172](https://github.com/open-constructs/cdk-terrain/pull/172)
- chore: CI build-example-matrix: replace lerna with node script [\#166](https://github.com/open-constructs/cdk-terrain/pull/166)
- chore: clean up leaked temp directories in unit tests [\#163](https://github.com/open-constructs/cdk-terrain/pull/163)
- chore: cdktn tests: isolate test outdirs to fix mkdirSync race [\#161](https://github.com/open-constructs/cdk-terrain/pull/161)
- chore: CI Lint: switch to nx affected with GitHub annotations [\#159](https://github.com/open-constructs/cdk-terrain/pull/159)
- chore(cli): refine dependencies [\#158](https://github.com/open-constructs/cdk-terrain/pull/158)
- chore: Refine Nx Cache Configuration [\#156](https://github.com/open-constructs/cdk-terrain/pull/156)
- chore: Add eslint max-warnings=0 [\#155](https://github.com/open-constructs/cdk-terrain/pull/155)
- chore(tests): migrate python integration tests to cdktn-native package matrix [\#154](https://github.com/open-constructs/cdk-terrain/pull/154)
- chore: Add missing dependencies to packages - Update knip config [\#144](https://github.com/open-constructs/cdk-terrain/pull/144)
- chore: Refine provider-integration GitHub workflows [\#142](https://github.com/open-constructs/cdk-terrain/pull/142)

## 0.23.0

**Breaking changes**

### Python 3.8 is no longer supported

We have dropped support for Python 3.8, please update to Python 3.9 or higher.

### Go 1.18-1.24 are no longer supported

We have dropped support for Go 1.18 - 1.24, please update to Go 1.25 or higher.

### TypeScript versions less than 4.5 are no longer suppored

Provider generation now uses features from TypeScript 4.5.
Note that there isn't an official minimum supported TypeScript at this time and using the latest 5.x version is recommended.

**Upcoming Breaking Changes**

Node version 22.x will become the minimum in an upcoming release as 20.x is now EoL.

### feat

- feat(provider-generator): use type modifier on imports [\#150](https://github.com/open-constructs/cdk-terrain/pull/150)
- feat(lib): add StringMapMap class [\#110](https://github.com/open-constructs/cdk-terrain/pull/110)

### chore

- chore: clean up yarn install warnings [\#149](https://github.com/open-constructs/cdk-terrain/pull/149)
- chore(deps): bump the github-actions-backward-compatible group with 6 updates [\#146](https://github.com/open-constructs/cdk-terrain/pull/146)
- chore: Fix eslint warnings - phase 5 [\#140](https://github.com/open-constructs/cdk-terrain/pull/140)
- chore: Fix eslint warnings - phase 4 [\#139](https://github.com/open-constructs/cdk-terrain/pull/139)
- chore: Fix eslint warnings - phase 3 [\#138](https://github.com/open-constructs/cdk-terrain/pull/138)
- chore: Fix eslint warnings - phase 2 [\#137](https://github.com/open-constructs/cdk-terrain/pull/137)
- chore: Fix eslint warnings - phase 1 [\#135](https://github.com/open-constructs/cdk-terrain/pull/135)
- chore(provider-generator): Update retry to terraform init for transient GitHub errors [\#134](https://github.com/open-constructs/cdk-terrain/pull/134)
- chore: Remove unused dependencies from packages - phase 1 [\#133](https://github.com/open-constructs/cdk-terrain/pull/133)
- chore(provider-generator): Add retry to terraform init for transient GitHub errors [\#132](https://github.com/open-constructs/cdk-terrain/pull/132)
- chore(provider-generator): enable typescript declarationMap [\#131](https://github.com/open-constructs/cdk-terrain/pull/131)
- chore: Fix Java flaky integration test [\#130](https://github.com/open-constructs/cdk-terrain/pull/130)
- chore: Add missing dependencies to packages [\#129](https://github.com/open-constructs/cdk-terrain/pull/129)
- chore: Standardise test scripts to only run tests [\#128](https://github.com/open-constructs/cdk-terrain/pull/128)
- chore: Remove edited from the examples workflow pull_request types [\#127](https://github.com/open-constructs/cdk-terrain/pull/127)
- chore: Add retry to build-example [\#126](https://github.com/open-constructs/cdk-terrain/pull/126)
- chore: Bump verdaccio version and add npm install retries [\#122](https://github.com/open-constructs/cdk-terrain/pull/122)
- chore: Remove `edited` from the test workflow pull_request types [\#121](https://github.com/open-constructs/cdk-terrain/pull/121)
- chore: Replace depcheck CI check with knip [\#120](https://github.com/open-constructs/cdk-terrain/pull/120)
- chore: Update test providers to support darwin arm64 [\#119](https://github.com/open-constructs/cdk-terrain/pull/119)
- chore: Refine eslint configuration [\#118](https://github.com/open-constructs/cdk-terrain/pull/118)
- chore: emit compiled TS to build/ instead of next to sources [\#116](https://github.com/open-constructs/cdk-terrain/pull/116)
- chore: Add VSCode Settings and Extension Recommendations [\#114](https://github.com/open-constructs/cdk-terrain/pull/114)
- chore: Fix eslint auto-fixable issues [\#113](https://github.com/open-constructs/cdk-terrain/pull/113)
- chore: use new docker image in builds [\#108](https://github.com/open-constructs/cdk-terrain/pull/108)
- chore: Update docker image to have Go 1.25 and Node 22 [\#97](https://github.com/open-constructs/cdk-terrain/pull/97)
- chore: Upgrade dependencies for all [\#91](https://github.com/open-constructs/cdk-terrain/pull/91)
- chore: Upgrade jest to v30 [\#89](https://github.com/open-constructs/cdk-terrain/pull/89)
- chore(deps): bump the github-actions-backward-compatible group with 4 updates [\#88](https://github.com/open-constructs/cdk-terrain/pull/88)
- chore(deps): bump the github-actions-breaking group with 5 updates [\#87](https://github.com/open-constructs/cdk-terrain/pull/87)
- chore: add migration context to bug report issue templates [skip ci] [\#86](https://github.com/open-constructs/cdk-terrain/pull/86)
- chore: npm-check-updates && yarn upgrade [\#84](https://github.com/open-constructs/cdk-terrain/pull/84)
- chore: Upgrade dependencies for all [\#83](https://github.com/open-constructs/cdk-terrain/pull/83)
- chore(lib): add test showing no failure if resource scoped to app [\#73](https://github.com/open-constructs/cdk-terrain/pull/73)
- chore(deps): Run npx yarn-audit-fix --force [\#59](https://github.com/open-constructs/cdk-terrain/pull/59)
- chore(cli): Replace node-pty with simple interactive process [\#55](https://github.com/open-constructs/cdk-terrain/pull/55)
- chore: Upgrade dependencies for JSII [\#20](https://github.com/open-constructs/cdk-terrain/pull/20)

### fix

- fix(cli): anchor jest testPathIgnorePatterns in typescript template [\#147](https://github.com/open-constructs/cdk-terrain/pull/147)
- fix(tests): Fix app.test and json-to-hcl.test race condition [\#125](https://github.com/open-constructs/cdk-terrain/pull/125)
- fix(lib): ForExpression missing iteratorContext and OperatorExpression drops falsy right operands [\#112](https://github.com/open-constructs/cdk-terrain/pull/112)
- fix(cli): support pre-built provider metadata with cdktn key [\#107](https://github.com/open-constructs/cdk-terrain/pull/107)
- fix(cli): don't check cdktf-cli version [\#99](https://github.com/open-constructs/cdk-terrain/pull/99)
- fix(deps): replace archiver with yazl [\#95](https://github.com/open-constructs/cdk-terrain/pull/95)
- fix(lib): fail on constructs outside of stacks (under feature flag) [\#93](https://github.com/open-constructs/cdk-terrain/pull/93)
- fix(gha): Fix GitHub release creation [\#90](https://github.com/open-constructs/cdk-terrain/pull/90)

## 0.22.1

### feat

- feat(gha): publish Maven artifacts to Maven Central [\#64](https://github.com/open-constructs/cdk-terrain/pull/64)
- feat: restore NuGet.org publishing [\#50](https://github.com/open-constructs/cdk-terrain/pull/50)
- feat(provider-generator): don't emit property params [\#43](https://github.com/open-constructs/cdk-terrain/pull/43)

### fix

- fix(cli): Pin init template to TypesScript 5.x [\#74](https://github.com/open-constructs/cdk-terrain/pull/74)
- fix(gha): fix Go releases and update git identity [\#65](https://github.com/open-constructs/cdk-terrain/pull/65)
- fix(provider-generator): handle inline comments with brackets in variable type parsing [\#61](https://github.com/open-constructs/cdk-terrain/pull/61)
- fix: DEP0044 in TerraformOutput [\#2](https://github.com/open-constructs/cdk-terrain/pull/2)

### chore

- chore: Upgrade dependencies for all [\#69](https://github.com/open-constructs/cdk-terrain/pull/69)
- chore(gha): Adding base14 Scout CI/CD observability workflow to instrument all the github actions. [\#52](https://github.com/open-constructs/cdk-terrain/pull/52)
- chore(deps): Upgrade minimatch to 5.1.8 [\#49](https://github.com/open-constructs/cdk-terrain/pull/49)
- chore: add cdktn keyword to all packages [\#46](https://github.com/open-constructs/cdk-terrain/pull/46)
- chore: update links to point to cdktn.io [\#45](https://github.com/open-constructs/cdk-terrain/pull/45)
- chore: update more references to cdktf [\#44](https://github.com/open-constructs/cdk-terrain/pull/44)
- chore: fix typo in CONTRIBUTING.md [\#42](https://github.com/open-constructs/cdk-terrain/pull/42)
- chore(deps): Upgrade validator to 13.15.22 [\#38](https://github.com/open-constructs/cdk-terrain/pull/38)
- chore(deps): Upgrade glob to 10.5.0 [\#30](https://github.com/open-constructs/cdk-terrain/pull/30)
- chore: Upgrade dependencies for all [\#22](https://github.com/open-constructs/cdk-terrain/pull/22)
- chore: Upgrade dependencies for lib [\#18](https://github.com/open-constructs/cdk-terrain/pull/18)
- chore(deps): bump the github-actions-backward-compatible group with 4 updates [\#15](https://github.com/open-constructs/cdk-terrain/pull/15)
- chore(deps): bump the github-actions-breaking group with 11 updates [\#14](https://github.com/open-constructs/cdk-terrain/pull/14)

### refactor

- refactor(hcl2cdk): global setup/teardown along with parallel tests to speed the b… [\#41](https://github.com/open-constructs/cdk-terrain/pull/41)

## 0.22.0

**Breaking Changes**

### Package Rename: `cdktf` to `cdktn`

This is the first release under the CDK Terrain (CDKTN) project. All packages have been renamed:

- `cdktf` → `cdktn`
- `cdktf-cli` → `cdktn-cli`
- `@cdktf/*` → `@cdktn/*`

Internal symbols and logical IDs remain unchanged for backwards compatibility. Legacy config keys (`cdktf.json`, `CDKTF_*` env vars) are still supported.

Prebuilt providers now require `cdktn` as a peer dependency (major version bump).

### fix

- fix: release-next gh token permissions [\#2db8ee4](https://github.com/open-constructs/cdk-terrain/commit/2db8ee4f0)
- fix: pin sentry-cli to last v2 release [\#31eceb8](https://github.com/open-constructs/cdk-terrain/commit/31eceb82d)
- fix(release): Sentry org/project [\#16](https://github.com/open-constructs/cdk-terrain/pull/16)

### chore

- chore: Rename to CDK Terrain / cdktn [\#7](https://github.com/open-constructs/cdk-terrain/pull/7)
- docs: Update reference to CDKTF in PR template [\#3](https://github.com/open-constructs/cdk-terrain/pull/3)

## 0.21.0

**Breaking Changes**

### Minimum required Node version updated to 20.9

Since long-term support for Node.js 18 has ended, we updated our minimum compatible node version to 20.9.

### fix

- fix: Stop escaping quotes within HEREDOC [\#3890](https://github.com/hashicorp/terraform-cdk/pull/3890)
- fix: Pass migrate-state flag through to terraform init [\#3887](https://github.com/hashicorp/terraform-cdk/pull/3887)
- fix: #3630 Slightly improve HCL rendering for skipped attributes [\#3878](https://github.com/hashicorp/terraform-cdk/pull/3878)
- fix: issue where archive was being closed before the file finished writing causing corrupt TerraformAssets [\#3873](https://github.com/hashicorp/terraform-cdk/pull/3873)

### feat

- feat!: update minimum required Node.js version to 20.19 [\#3888](https://github.com/hashicorp/terraform-cdk/pull/3888)
- feat: Skip Provider Locking on request [\#3879](https://github.com/hashicorp/terraform-cdk/pull/3879)

### chore

- chore(deps): bump tar-fs from 2.1.2 to 2.1.3 [\#3897](https://github.com/hashicorp/terraform-cdk/pull/3897)
- chore: Upgrade base image for docker image used in building CDKTF [\#3872](https://github.com/hashicorp/terraform-cdk/pull/3872)
- chore: Upgrading dependencies [\#3871](https://github.com/hashicorp/terraform-cdk/pull/3871)
- chore(deps): bump the github-actions-backward-compatible group with 6 updates [\#3869](https://github.com/hashicorp/terraform-cdk/pull/3869)
- chore(ci): use Dependabot to keep GitHub Actions updated [\#3867](https://github.com/hashicorp/terraform-cdk/pull/3867)
- chore: add comments to docs [\#3863](https://github.com/hashicorp/terraform-cdk/pull/3863)

## 0.20.12

### feat

- feat: Upgrade JSII [\#3837](https://github.com/hashicorp/terraform-cdk/pull/3837)

### chore

- chore: add missing dependency on `fs-extra` to `@cdktf/hcl-tools` [\#3854](https://github.com/hashicorp/terraform-cdk/pull/3854)
- chore: Upgrade node-pty-prebuilt to support Node LTS [\#3851](https://github.com/hashicorp/terraform-cdk/pull/3851)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3847](https://github.com/hashicorp/terraform-cdk/pull/3847)
- chore(docs): Update example for remote backend to show cloud backend [\#3833](https://github.com/hashicorp/terraform-cdk/pull/3833)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3828](https://github.com/hashicorp/terraform-cdk/pull/3828)
- chore: Update docker container with latest version of node and JSII [\#3821](https://github.com/hashicorp/terraform-cdk/pull/3821)
- chore: Upgrade archiver version to 7.0.1 [\#3818](https://github.com/hashicorp/terraform-cdk/pull/3818)
- chore: Upgrade dependencies for lib [\#3815](https://github.com/hashicorp/terraform-cdk/pull/3815)
- chore: Use tmccombs/hcl2json and fix go examples [\#3814](https://github.com/hashicorp/terraform-cdk/pull/3814)
- chore: Remove web team from CODEOWNERS for content directories [\#3811](https://github.com/hashicorp/terraform-cdk/pull/3811)
- chore: Upgrade dependencies for all [\#3800](https://github.com/hashicorp/terraform-cdk/pull/3800)
- chore: update changelog [\#3798](https://github.com/hashicorp/terraform-cdk/pull/3798)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3795](https://github.com/hashicorp/terraform-cdk/pull/3795)
- chore: Upgrade dependencies for all [\#3789](https://github.com/hashicorp/terraform-cdk/pull/3789)
- chore: Upgrade dependencies for lib [\#3776](https://github.com/hashicorp/terraform-cdk/pull/3776)
- chore: Upgrade dependencies for util [\#3767](https://github.com/hashicorp/terraform-cdk/pull/3767)
- chore: Upgrade dependencies for cli [\#3765](https://github.com/hashicorp/terraform-cdk/pull/3765)

### fix

- fix: Upgrade dependencies to remove vulnerable version of micromatch [\#3844](https://github.com/hashicorp/terraform-cdk/pull/3844)
- fix: Upgrade version of esbuild without security vuln [\#3843](https://github.com/hashicorp/terraform-cdk/pull/3843)
- fix: Security warning on version of Axios [\#3841](https://github.com/hashicorp/terraform-cdk/pull/3841)
- fix(examples): The Complex iterators example for C# that has been broken for a while [\#3840](https://github.com/hashicorp/terraform-cdk/pull/3840)
- fix: Update slack action usage for slack action v2 [\#3802](https://github.com/hashicorp/terraform-cdk/pull/3802)
- fix: always save terraform credentials [\#3785](https://github.com/hashicorp/terraform-cdk/pull/3785)
- fix(lib): correct the concat method in TokenizedStringFragments [\#3772](https://github.com/hashicorp/terraform-cdk/pull/3772)

## 0.20.11

### fix

- fix: punycode deprecation warning [\#3792](https://github.com/hashicorp/terraform-cdk/pull/3792)

### chore

- chore: Add web presence ability to approve PRs to website files [\#3788](https://github.com/hashicorp/terraform-cdk/pull/3788)
- chore: release 0.20.11 [\#3786](https://github.com/hashicorp/terraform-cdk/pull/3786)
- chore: Upgrade dependencies for all [\#3780](https://github.com/hashicorp/terraform-cdk/pull/3780)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3770](https://github.com/hashicorp/terraform-cdk/pull/3770)
- chore: Upgrade dependencies for all [\#3768](https://github.com/hashicorp/terraform-cdk/pull/3768)

## 0.20.10

### fix

- fix(provider-generator): Skip attributes for oracle/oci provider that use the unsupported mapmapmap type [\#3749](https://github.com/hashicorp/terraform-cdk/pull/3749)
- fix: use 'go env GOROOT' when GOROOT env is missing [\#3745](https://github.com/hashicorp/terraform-cdk/pull/3745)
- fix: run lint in Docker image to use same Node version as in other CI jobs [\#3742](https://github.com/hashicorp/terraform-cdk/pull/3742)

### chore

- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3757](https://github.com/hashicorp/terraform-cdk/pull/3757)
- chore: Upgrade dependencies for all [\#3756](https://github.com/hashicorp/terraform-cdk/pull/3756)
- chore: update version of docs conversion tool [\#3750](https://github.com/hashicorp/terraform-cdk/pull/3750)
- chore: increase time the docs conversion might take [\#3748](https://github.com/hashicorp/terraform-cdk/pull/3748)
- chore: Upgrade dependencies for all [\#3709](https://github.com/hashicorp/terraform-cdk/pull/3709)

## 0.20.9

### feat

- feat(provider-generator): Skip definition attribute for aws_quicksight_analysis.definition data source [\#3725](https://github.com/hashicorp/terraform-cdk/pull/3725)

### fix

- fix(lib): render empty string as quotes [\#3683](https://github.com/hashicorp/terraform-cdk/pull/3683)
- fix(lib): Correct types for allowedAccountIds & forbiddenAccountIds in S3Backend [\#3669](https://github.com/hashicorp/terraform-cdk/pull/3669)
- fix(provider-generator): fix collision for Go for resources named version [\#3670](https://github.com/hashicorp/terraform-cdk/pull/3670)
- fix(release): Don't validate single commit for semanticity [\#3715](https://github.com/hashicorp/terraform-cdk/pull/3715)

### chore

- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3714](https://github.com/hashicorp/terraform-cdk/pull/3714)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3700](https://github.com/hashicorp/terraform-cdk/pull/3700)
- chore: add extra pr for a catch-all package update [\#3699](https://github.com/hashicorp/terraform-cdk/pull/3699)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3693](https://github.com/hashicorp/terraform-cdk/pull/3693)
- chore: Upgrade dependencies for JSII [\#3692](https://github.com/hashicorp/terraform-cdk/pull/3692)
- chore: Upgrade dependencies for util [\#3691](https://github.com/hashicorp/terraform-cdk/pull/3691)
- chore: Upgrade dependencies for cli [\#3690](https://github.com/hashicorp/terraform-cdk/pull/3690)
- chore: Upgrade dependencies for lib [\#3689](https://github.com/hashicorp/terraform-cdk/pull/3689)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3682](https://github.com/hashicorp/terraform-cdk/pull/3682)
- chore: Upgrade dependencies for JSII [\#3679](https://github.com/hashicorp/terraform-cdk/pull/3679)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3672](https://github.com/hashicorp/terraform-cdk/pull/3672)
- chore: added index pages for each library to the docs [\#3671](https://github.com/hashicorp/terraform-cdk/pull/3671)
- chore: reorganize API documentation [\#3668](https://github.com/hashicorp/terraform-cdk/pull/3668)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3666](https://github.com/hashicorp/terraform-cdk/pull/3666)
- chore: Upgrade dependencies for util [\#3650](https://github.com/hashicorp/terraform-cdk/pull/3650)
- chore: Upgrade dependencies for cli [\#3649](https://github.com/hashicorp/terraform-cdk/pull/3649)
- chore: Upgrade dependencies for JSII [\#3648](https://github.com/hashicorp/terraform-cdk/pull/3648)
- chore: Upgrade dependencies for lib [\#3647](https://github.com/hashicorp/terraform-cdk/pull/3647)
- chore(hcl2cdk): fix yarn command in Readme.md [\#3624](https://github.com/hashicorp/terraform-cdk/pull/3624)

## 0.20.8

### feat

- feat: add validation to TerraformModule [\#3608](https://github.com/hashicorp/terraform-cdk/pull/3608)

### fix

- fix: Empty string, booleans, and zero numbers in hcl rendering [\#3655](https://github.com/hashicorp/terraform-cdk/pull/3655)
- fix: explicitly listen on ipv4 address for verdaccio due to Github runner image regression [\#3654](https://github.com/hashicorp/terraform-cdk/pull/3654)

### chore

- chore: manifest.json should have stable json [\#3584](https://github.com/hashicorp/terraform-cdk/pull/3584)
- chore: update JSII [\#3616](https://github.com/hashicorp/terraform-cdk/pull/3616)
- chore: remove dependency on jsii-srcmak [\#3607](https://github.com/hashicorp/terraform-cdk/pull/3607)
- chore: Fix a small documentation typo [\#3629](https://github.com/hashicorp/terraform-cdk/pull/3629)
- chore: Use single-label runner for custom-linux-xl [\#3623](https://github.com/hashicorp/terraform-cdk/pull/3623)
- chore: fix branch cleanup [\#3644](https://github.com/hashicorp/terraform-cdk/pull/3644)
- chore: remove Homebrew link and publishing step [\#3605](https://github.com/hashicorp/terraform-cdk/pull/3605)
- chore: Upgrade dependencies for lib [\#3618](https://github.com/hashicorp/terraform-cdk/pull/3618)
- chore: Upgrade dependencies for util [\#3599](https://github.com/hashicorp/terraform-cdk/pull/3599)
- chore: Upgrade dependencies for util [\#3589](https://github.com/hashicorp/terraform-cdk/pull/3589)
- chore: Upgrade dependencies for util [\#3612](https://github.com/hashicorp/terraform-cdk/pull/3612)
- chore: Upgrade dependencies for cli [\#3613](https://github.com/hashicorp/terraform-cdk/pull/3613)
- chore: Upgrade dependencies for cli [\#3598](https://github.com/hashicorp/terraform-cdk/pull/3598)
- chore: Add links and headers [\#3594](https://github.com/hashicorp/terraform-cdk/pull/3594)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3614](https://github.com/hashicorp/terraform-cdk/pull/3614)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3606](https://github.com/hashicorp/terraform-cdk/pull/3606)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3652](https://github.com/hashicorp/terraform-cdk/pull/3652)

## 0.20.7

### fix

- fix(provider-generator): refactor logic to determine if a block is optional or required [\#3580](https://github.com/hashicorp/terraform-cdk/pull/3580)

### chore

- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3583](https://github.com/hashicorp/terraform-cdk/pull/3583)
- chore: Upgrade dependencies for cli [\#3588](https://github.com/hashicorp/terraform-cdk/pull/3588)
- chore: Upgrade dependencies for cli [\#3574](https://github.com/hashicorp/terraform-cdk/pull/3574)
- chore: Upgrade dependencies for util [\#3573](https://github.com/hashicorp/terraform-cdk/pull/3573)
- chore: Upgrade dependencies for lib [\#3572](https://github.com/hashicorp/terraform-cdk/pull/3572)

## 0.20.6

### fix

- fix(cli): sanitize type arrays [\#3578](https://github.com/hashicorp/terraform-cdk/pull/3578)
- fix(lib): Correctly render string tokens that contain plain objects [\#3545](https://github.com/hashicorp/terraform-cdk/pull/3545)
- fix: hcl rendering nested maps [\#3536](https://github.com/hashicorp/terraform-cdk/pull/3536)
- fix(docs): Italics broken [\#3490](https://github.com/hashicorp/terraform-cdk/pull/3490)

### chore

- chore: fix typo [\#3553](https://github.com/hashicorp/terraform-cdk/pull/3553)
- chore: add separate workflow for JSII upgrades [\#3552](https://github.com/hashicorp/terraform-cdk/pull/3552)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3549](https://github.com/hashicorp/terraform-cdk/pull/3549)
- chore: Upgrade dependencies for util [\#3548](https://github.com/hashicorp/terraform-cdk/pull/3548)
- chore: Upgrade dependencies for util [\#3543](https://github.com/hashicorp/terraform-cdk/pull/3543)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3534](https://github.com/hashicorp/terraform-cdk/pull/3534)
- chore: Upgrade dependencies for util [\#3533](https://github.com/hashicorp/terraform-cdk/pull/3533)
- chore: run doc conversions on one runner [\#3522](https://github.com/hashicorp/terraform-cdk/pull/3522)
- chore: Upgrade dependencies for cli [\#3517](https://github.com/hashicorp/terraform-cdk/pull/3517)
- chore: Upgrade dependencies for lib [\#3516](https://github.com/hashicorp/terraform-cdk/pull/3516)
- chore: update-project-board-issue calls different repo [\#3513](https://github.com/hashicorp/terraform-cdk/pull/3513)

## 0.20.5

### fix

- fix(lib): Correctly render string tokens that contain plain objects [\#3545](https://github.com/hashicorp/terraform-cdk/pull/3545)
- fix: hcl rendering nested maps [\#3536](https://github.com/hashicorp/terraform-cdk/pull/3536)
- fix(docs): Italics broken [\#3490](https://github.com/hashicorp/terraform-cdk/pull/3490)

### chore

- chore: fix typo [\#3553](https://github.com/hashicorp/terraform-cdk/pull/3553)
- chore: add separate workflow for JSII upgrades [\#3552](https://github.com/hashicorp/terraform-cdk/pull/3552)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3549](https://github.com/hashicorp/terraform-cdk/pull/3549)
- chore: Upgrade dependencies for util [\#3548](https://github.com/hashicorp/terraform-cdk/pull/3548)
- chore: Upgrade dependencies for util [\#3543](https://github.com/hashicorp/terraform-cdk/pull/3543)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3534](https://github.com/hashicorp/terraform-cdk/pull/3534)
- chore: Upgrade dependencies for util [\#3533](https://github.com/hashicorp/terraform-cdk/pull/3533)
- chore: run doc conversions on one runner [\#3522](https://github.com/hashicorp/terraform-cdk/pull/3522)
- chore: Upgrade dependencies for cli [\#3517](https://github.com/hashicorp/terraform-cdk/pull/3517)
- chore: Upgrade dependencies for lib [\#3516](https://github.com/hashicorp/terraform-cdk/pull/3516)
- chore: update-project-board-issue calls different repo [\#3513](https://github.com/hashicorp/terraform-cdk/pull/3513)

## 0.20.4

### fix

- fix: Make `CDKTF_LOG_FILE_DIRECTORY` a common flag available on all commands [\#3495](https://github.com/hashicorp/terraform-cdk/pull/3495)
- fix(cli): opening browser using CLI hangs the shell process forever [\#3480](https://github.com/hashicorp/terraform-cdk/pull/3480)

### chore

- chore: Upgrade dependencies for util [\#3518](https://github.com/hashicorp/terraform-cdk/pull/3518)
- chore: npm-check-updates && yarn upgrade [\#3511](https://github.com/hashicorp/terraform-cdk/pull/3511)
- chore: Upgrade dependencies for cli [\#3510](https://github.com/hashicorp/terraform-cdk/pull/3510)
- chore: Upgrade dependencies for lib [\#3509](https://github.com/hashicorp/terraform-cdk/pull/3509)
- chore: change schedule time to be before our week starts [\#3508](https://github.com/hashicorp/terraform-cdk/pull/3508)
- chore: Upgrade dependencies for cli [\#3507](https://github.com/hashicorp/terraform-cdk/pull/3507)
- chore: Upgrade dependencies for util [\#3506](https://github.com/hashicorp/terraform-cdk/pull/3506)
- chore: Upgrade dependencies for lib [\#3505](https://github.com/hashicorp/terraform-cdk/pull/3505)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3504](https://github.com/hashicorp/terraform-cdk/pull/3504)
- chore: Upgrade dependencies for lib [\#3498](https://github.com/hashicorp/terraform-cdk/pull/3498)
- chore: Upgrade dependencies for util [\#3497](https://github.com/hashicorp/terraform-cdk/pull/3497)
- chore: Upgrade dependencies for cli [\#3496](https://github.com/hashicorp/terraform-cdk/pull/3496)
- chore: fix yarn upgrade for cdktf [\#3494](https://github.com/hashicorp/terraform-cdk/pull/3494)
- chore: Upgrade dependencies for cli [\#3493](https://github.com/hashicorp/terraform-cdk/pull/3493)
- chore: Upgrade dependencies for util [\#3492](https://github.com/hashicorp/terraform-cdk/pull/3492)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3491](https://github.com/hashicorp/terraform-cdk/pull/3491)
- chore: bundle smaller packages together [\#3481](https://github.com/hashicorp/terraform-cdk/pull/3481)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3479](https://github.com/hashicorp/terraform-cdk/pull/3479)
- chore: Upgrade dependencies for @cdktf/provider-schema [\#3476](https://github.com/hashicorp/terraform-cdk/pull/3476)
- chore: Upgrade dependencies for @cdktf/hcl2cdk [\#3475](https://github.com/hashicorp/terraform-cdk/pull/3475)
- chore: Upgrade dependencies for @cdktf/hcl2json [\#3474](https://github.com/hashicorp/terraform-cdk/pull/3474)
- chore: Upgrade dependencies for @cdktf/commons [\#3473](https://github.com/hashicorp/terraform-cdk/pull/3473)

## 0.20.3

### feat

- feat(cli): add console logs to better surface correct workflow for creating go projects [\#3466](https://github.com/hashicorp/terraform-cdk/pull/3466)
- feat(docs): Document how outdir works when passed to App and while using CDKTF CLI [\#3463](https://github.com/hashicorp/terraform-cdk/pull/3463)

### fix

- fix: corrected formating for java provider dependencies [\#3468](https://github.com/hashicorp/terraform-cdk/pull/3468)
- fix: Map keys not being quoted when they are not valid identifiers [\#3464](https://github.com/hashicorp/terraform-cdk/pull/3464)

### chore

- chore: Improve locals output - Group all locals into one locals block [\#3465](https://github.com/hashicorp/terraform-cdk/pull/3465)
- chore: Update HCL Interoperability docs to include HCL synthesis [\#3462](https://github.com/hashicorp/terraform-cdk/pull/3462)

## 0.20.2

### feat

- feat(provider-generator): support renaming provider names in order to allow using two providers sharing the same name at the same time [\#3442](https://github.com/hashicorp/terraform-cdk/pull/3442)
- feat(provider-generator): Ensure we have unique names for modules [\#3439](https://github.com/hashicorp/terraform-cdk/pull/3439)
- feat(docs): Mention Maven examples in note on project setup page [\#3437](https://github.com/hashicorp/terraform-cdk/pull/3437)

### fix

- fix(docs): Run prettier [\#3445](https://github.com/hashicorp/terraform-cdk/pull/3445)
- fix(lib): support dot-seperated nested accessors [\#3444](https://github.com/hashicorp/terraform-cdk/pull/3444)
- fix(docs): Update CLI docs to refer to Gradle instead of Maven [\#3434](https://github.com/hashicorp/terraform-cdk/pull/3434)
- fix(lib): Print a warning with manual steps to move a module when UpgradeIds aspect encounters modules [\#3432](https://github.com/hashicorp/terraform-cdk/pull/3432)
- fix(cli): don't prompt for providers during convert [\#3431](https://github.com/hashicorp/terraform-cdk/pull/3431)
- fix(lib): inline zip creation [\#3428](https://github.com/hashicorp/terraform-cdk/pull/3428)

### chore

- chore: Upgrade dependencies for @cdktf/hcl2cdk [\#3452](https://github.com/hashicorp/terraform-cdk/pull/3452)
- chore: Upgrade dependencies for @cdktf/hcl2json [\#3451](https://github.com/hashicorp/terraform-cdk/pull/3451)
- chore: Upgrade dependencies for @cdktf/provider-schema [\#3450](https://github.com/hashicorp/terraform-cdk/pull/3450)
- chore: Upgrade dependencies for @cdktf/commons [\#3449](https://github.com/hashicorp/terraform-cdk/pull/3449)
- chore: add CodeTabs component [\#3443](https://github.com/hashicorp/terraform-cdk/pull/3443)
- chore(docs): update stacks documentation [\#3440](https://github.com/hashicorp/terraform-cdk/pull/3440)
- chore: upgrade registry docs tool [\#3430](https://github.com/hashicorp/terraform-cdk/pull/3430)
- chore: Upgrade dependencies for @cdktf/commons [\#3424](https://github.com/hashicorp/terraform-cdk/pull/3424)
- chore(docs): fix currently-404 link to built-in templates [\#3418](https://github.com/hashicorp/terraform-cdk/pull/3418)
- chore: Rk/suggestions for error codes [\#3417](https://github.com/hashicorp/terraform-cdk/pull/3417)
- chore: fix updating script [\#3396](https://github.com/hashicorp/terraform-cdk/pull/3396)

## 0.20.1

**AWS Provider changes (breaking)**

The AWS pre-built provider for Go is currently too large to be installed due to a hard limit in Go. This release adds skipping the `statement` block in the `rule` block of the `aws_wafv2_web_acl` and `aws_wafv2_rule_group` resources. Our [resource docs page](https://cdktn.io/docs/concepts/resources#special-cases) previously already mentioned that these resources have skipped attributes but they weren't actually skipped. This almost doubled AWS provider bindings in size due to the recursive nature of the `statement` block.
If you are using any of these two resources, the `statement` now has to be passed as a plain object instead and its keys have to be snake-cased (e.g. `and_statement` or `regex_match_statement`).

### feat

- feat(hcl2cdk): support import blocks in cdktf convert [\#3415](https://github.com/hashicorp/terraform-cdk/pull/3415)

### fix

- fix(provider-generator): Skip `statement` block for `rule` block in `aws_wafv2_web_acl` and `aws_wafv2_rule_group` resources [\#3414](https://github.com/hashicorp/terraform-cdk/pull/3414)
- fix(cli): Fix version range matching for 0.x version ranges with the ~> operator [\#3403](https://github.com/hashicorp/terraform-cdk/pull/3403)
- fix(docs): fix complex iterator example [\#3410](https://github.com/hashicorp/terraform-cdk/pull/3410)
- fix(docs): product relative links [\#3401](https://github.com/hashicorp/terraform-cdk/pull/3401)

### chore

- chore: Upgrade dependencies for @cdktf/provider-generator [\#3423](https://github.com/hashicorp/terraform-cdk/pull/3423)
- chore: break loop properly [\#3413](https://github.com/hashicorp/terraform-cdk/pull/3413)
- chore: abort rebase when retrying pushing doc updates [\#3412](https://github.com/hashicorp/terraform-cdk/pull/3412)
- chore: update registry docs tool [\#3407](https://github.com/hashicorp/terraform-cdk/pull/3407)
- chore: update registry docs tool [\#3406](https://github.com/hashicorp/terraform-cdk/pull/3406)
- chore: update provider docs tool [\#3404](https://github.com/hashicorp/terraform-cdk/pull/3404)

## 0.20.0

**Breaking changes**

### Module names / import paths changing

To resolve [\#3026](https://github.com/hashicorp/terraform-cdk/issues/3026) we improved the logic for generating names for [Terraform Modules](https://cdktn.io/docs/concepts/modules). This makes the default module names nicer, but also leads to breaking changes for Python, C#, and Java. When updating CDKTF, please generate the new bindings with `cdktf get` after updating the CLI and update your module imports.

### Removal of deprecated backends

We have removed deprecated backends artifactory, etcd, etcdv3, manta, and swift. CDK for Terraform v0.14 deprecated these backends initially. Terraform removed these backends in v1.3. For migration paths from these removed backends, refer to [Upgrading to Terraform v1.3](/terraform/language/v1.3.x/upgrade-guides).

### Python 3.7 is no longer supported

We have dropped support for Python 3.7, please update to Python 3.8 or higher.

### feat

- feat: Synthesis in HCL [\#3365](https://github.com/hashicorp/terraform-cdk/pull/3365)
- feat(lib): update backend options [\#3352](https://github.com/hashicorp/terraform-cdk/pull/3352)
- feat: add Terraform 1.6.5 to Docker image [\#3336](https://github.com/hashicorp/terraform-cdk/pull/3336)
- feat(docs): Add note to address having the same name as new Terraform stacks feature [\#3333](https://github.com/hashicorp/terraform-cdk/pull/3333)
- feat(lib): Add support for the built-in Terraform data resource [\#3317](https://github.com/hashicorp/terraform-cdk/pull/3317)
- feat(lib): add `.allWithMapKey` iterator to lists [\#3299](https://github.com/hashicorp/terraform-cdk/pull/3299)
- feat(lib): Add DynamicListTerraformIterator with support for lists or sets with objects that have properties that are only known at apply time [\#3273](https://github.com/hashicorp/terraform-cdk/pull/3273)
- feat(lib): allow chaining of TerraformIterator created resources [\#3272](https://github.com/hashicorp/terraform-cdk/pull/3272)
- feat(lib): add move workflows for specifying ids directly [\#3231](https://github.com/hashicorp/terraform-cdk/pull/3231)

### fix

- fix pipenv build [\#3364](https://github.com/hashicorp/terraform-cdk/pull/3364)
- fix(cli): Handle overlapping resource names in augmented logs [\#3343](https://github.com/hashicorp/terraform-cdk/pull/3343)
- fix: Terraform Modules relatively referencing each other with generated bindings [\#3341](https://github.com/hashicorp/terraform-cdk/pull/3341)
- fix(lib): respect AppOption.outdir before env var [\#3334](https://github.com/hashicorp/terraform-cdk/pull/3334)
- fix(provider-generator): use module name that does not collide commonly [\#3332](https://github.com/hashicorp/terraform-cdk/pull/3332)
- fix(lib): Fix handling of replaceTriggeredBy lifecycle attribute [\#3322](https://github.com/hashicorp/terraform-cdk/pull/3322)
- fix(cli): error message for non-existent tf cloud orgs [\#3308](https://github.com/hashicorp/terraform-cdk/pull/3308)
- fix(provider-generator): provided name does not need to match name in source [\#3305](https://github.com/hashicorp/terraform-cdk/pull/3305)
- fix(provider-generator): don't require attributes to be set on nested_type [\#3304](https://github.com/hashicorp/terraform-cdk/pull/3304)
- fix(lib): improve error messages for token resolution [\#3300](https://github.com/hashicorp/terraform-cdk/pull/3300)
- fix: Use unique names to see if Github filters can pick it up [\#3291](https://github.com/hashicorp/terraform-cdk/pull/3291)
- fix(tests): Update provider version in C# snapshot test [\#3289](https://github.com/hashicorp/terraform-cdk/pull/3289)
- fix: Use an additional results step to ensure dynamic matrix jobs can… [\#3288](https://github.com/hashicorp/terraform-cdk/pull/3288)
- fix(provider-generator): fix oci provider by skipping attributes that conflict after being camel cased [\#3285](https://github.com/hashicorp/terraform-cdk/pull/3285)
- fix(lib): expose `conditional` [\#3264](https://github.com/hashicorp/terraform-cdk/pull/3264)
- fix: lower cache usage by reusing more of the yarn caches [\#3162](https://github.com/hashicorp/terraform-cdk/pull/3162)

### chore

- chore: cd into dist/python [\#3400](https://github.com/hashicorp/terraform-cdk/pull/3400)
- chore: simplify python release [\#3399](https://github.com/hashicorp/terraform-cdk/pull/3399)
- chore: remove set in gh action script [\#3398](https://github.com/hashicorp/terraform-cdk/pull/3398)
- chore: fix python publishing [\#3397](https://github.com/hashicorp/terraform-cdk/pull/3397)
- chore: Upgrade dependencies for @cdktf/hcl2json [\#3392](https://github.com/hashicorp/terraform-cdk/pull/3392)
- chore: Upgrade dependencies for @cdktf/provider-schema [\#3391](https://github.com/hashicorp/terraform-cdk/pull/3391)
- chore: Upgrade dependencies for cdktf [\#3390](https://github.com/hashicorp/terraform-cdk/pull/3390)
- chore: Upgrade dependencies for @cdktf/cli-core [\#3389](https://github.com/hashicorp/terraform-cdk/pull/3389)
- chore: Upgrade dependencies for @cdktf/commons [\#3388](https://github.com/hashicorp/terraform-cdk/pull/3388)
- chore: Upgrade dependencies for @cdktf/provider-generator [\#3387](https://github.com/hashicorp/terraform-cdk/pull/3387)
- chore: set include-system-site-packages=true for python release [\#3386](https://github.com/hashicorp/terraform-cdk/pull/3386)
- chore: set include-system-site-packages=true for python release [\#3385](https://github.com/hashicorp/terraform-cdk/pull/3385)
- chore: activate virtual env in same shell [\#3384](https://github.com/hashicorp/terraform-cdk/pull/3384)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3383](https://github.com/hashicorp/terraform-cdk/pull/3383)
- chore: use publib for releases [\#3382](https://github.com/hashicorp/terraform-cdk/pull/3382)
- chore: enable python virtual environment before releasing [\#3381](https://github.com/hashicorp/terraform-cdk/pull/3381)
- chore: run python tests in virtual env [\#3379](https://github.com/hashicorp/terraform-cdk/pull/3379)
- chore: npm-check-updates && yarn upgrade [\#3377](https://github.com/hashicorp/terraform-cdk/pull/3377)
- chore: Upgrade dependencies for @cdktf/commons [\#3375](https://github.com/hashicorp/terraform-cdk/pull/3375)
- chore: Upgrade dependencies for @cdktf/cli-core [\#3373](https://github.com/hashicorp/terraform-cdk/pull/3373)
- chore: Upgrade dependencies for cdktf [\#3371](https://github.com/hashicorp/terraform-cdk/pull/3371)
- chore: run prettier [\#3369](https://github.com/hashicorp/terraform-cdk/pull/3369)
- chore: update required python version in examples [\#3368](https://github.com/hashicorp/terraform-cdk/pull/3368)
- chore: use --break-system-packages to install pipenv and pipx globally [\#3367](https://github.com/hashicorp/terraform-cdk/pull/3367)
- chore: use activated virtual env in docker [\#3366](https://github.com/hashicorp/terraform-cdk/pull/3366)
- chore: update docker base image [\#3363](https://github.com/hashicorp/terraform-cdk/pull/3363)
- chore: fix aspects documentation [\#3362](https://github.com/hashicorp/terraform-cdk/pull/3362)
- chore: Use locally built bindings for ts provider doc example [\#3359](https://github.com/hashicorp/terraform-cdk/pull/3359)
- chore: add a subshell [\#3357](https://github.com/hashicorp/terraform-cdk/pull/3357)
- chore: full checkout and deal with empty lists [\#3356](https://github.com/hashicorp/terraform-cdk/pull/3356)
- chore: disable test for TF 1.5.5 [\#3354](https://github.com/hashicorp/terraform-cdk/pull/3354)
- chore: delete old branches before docs rollout [\#3353](https://github.com/hashicorp/terraform-cdk/pull/3353)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3351](https://github.com/hashicorp/terraform-cdk/pull/3351)
- chore: Upgrade dependencies for @cdktf/provider-generator [\#3347](https://github.com/hashicorp/terraform-cdk/pull/3347)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3346](https://github.com/hashicorp/terraform-cdk/pull/3346)
- chore: document correct environment variable [\#3344](https://github.com/hashicorp/terraform-cdk/pull/3344)
- chore: pin all dependencies [\#3340](https://github.com/hashicorp/terraform-cdk/pull/3340)
- chore: update CI to run against TF 1.6.5 and 1.5.5 [\#3338](https://github.com/hashicorp/terraform-cdk/pull/3338)
- chore: update CI to run against TF 1.5 and 1.4 [\#3335](https://github.com/hashicorp/terraform-cdk/pull/3335)
- chore: Upgrade dependencies for @cdktf/provider-generator [\#3330](https://github.com/hashicorp/terraform-cdk/pull/3330)
- chore: Upgrade dependencies for @cdktf/provider-schema [\#3324](https://github.com/hashicorp/terraform-cdk/pull/3324)
- chore: update terraform functions [\#3319](https://github.com/hashicorp/terraform-cdk/pull/3319)
- chore(provider-generator): fix typo in docstring [\#3316](https://github.com/hashicorp/terraform-cdk/pull/3316)
- chore: remove label action [\#3315](https://github.com/hashicorp/terraform-cdk/pull/3315)
- chore(tests): re-enable provider schema tests [\#3314](https://github.com/hashicorp/terraform-cdk/pull/3314)
- chore(lib): Formalize error messages in lib [\#3312](https://github.com/hashicorp/terraform-cdk/pull/3312)
- chore: ignore nx cache [\#3303](https://github.com/hashicorp/terraform-cdk/pull/3303)
- chore: re-enable operator example [\#3302](https://github.com/hashicorp/terraform-cdk/pull/3302)
- chore: remove reference to mergeLists [\#3301](https://github.com/hashicorp/terraform-cdk/pull/3301)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3293](https://github.com/hashicorp/terraform-cdk/pull/3293)
- chore: Run all tests per PR unless skipped [\#3286](https://github.com/hashicorp/terraform-cdk/pull/3286)
- chore: remove tabs in documentation [\#3284](https://github.com/hashicorp/terraform-cdk/pull/3284)
- chore: Upgrade dependencies for @cdktf/hcl2json [\#3283](https://github.com/hashicorp/terraform-cdk/pull/3283)
- chore: Upgrade dependencies for @cdktf/commons [\#3282](https://github.com/hashicorp/terraform-cdk/pull/3282)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3279](https://github.com/hashicorp/terraform-cdk/pull/3279)
- chore: add depcheck for cdktf lib [\#3276](https://github.com/hashicorp/terraform-cdk/pull/3276)
- chore: add depcheck for hcl2cdk [\#3275](https://github.com/hashicorp/terraform-cdk/pull/3275)
- chore: add depcheck for hcl2json [\#3274](https://github.com/hashicorp/terraform-cdk/pull/3274)
- chore: fix dependencies for provider packages [\#3271](https://github.com/hashicorp/terraform-cdk/pull/3271)
- chore: dependency check commons package [\#3270](https://github.com/hashicorp/terraform-cdk/pull/3270)
- chore: Upgrade dependencies for @cdktf/commons [\#3268](https://github.com/hashicorp/terraform-cdk/pull/3268)
- chore: Upgrade dependencies for @cdktf/provider-schema [\#3267](https://github.com/hashicorp/terraform-cdk/pull/3267)
- chore: Upgrade dependencies for @cdktf/cli-core [\#3266](https://github.com/hashicorp/terraform-cdk/pull/3266)
- chore: Upgrade dependencies for @cdktf/hcl2json [\#3265](https://github.com/hashicorp/terraform-cdk/pull/3265)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3263](https://github.com/hashicorp/terraform-cdk/pull/3263)
- chore: update registry conversion tool [\#3261](https://github.com/hashicorp/terraform-cdk/pull/3261)
- chore: Upgrade dependencies for cdktf [\#3252](https://github.com/hashicorp/terraform-cdk/pull/3252)
- chore: Upgrade dependencies for @cdktf/cli-core [\#3244](https://github.com/hashicorp/terraform-cdk/pull/3244)

## 0.19.1

### feat

- feat(cli): Include provider info in cdktf debug [\#3190](https://github.com/hashicorp/terraform-cdk/pull/3190)

### fix

- fix(cli): Don't send telemetry events if request body is larger than 8KB [\#3255](https://github.com/hashicorp/terraform-cdk/pull/3255)

### chore

- chore: disable provider schema tests [\#3257](https://github.com/hashicorp/terraform-cdk/pull/3257)
- chore: update cdktf version being used in documentation tool [\#3256](https://github.com/hashicorp/terraform-cdk/pull/3256)
- chore: fix provider-schema tests [\#3254](https://github.com/hashicorp/terraform-cdk/pull/3254)
- chore: update registry docs version [\#3249](https://github.com/hashicorp/terraform-cdk/pull/3249)
- chore: Upgrade dependencies for @cdktf/hcl2json [\#3248](https://github.com/hashicorp/terraform-cdk/pull/3248)
- chore: Upgrade dependencies for cdktf [\#3247](https://github.com/hashicorp/terraform-cdk/pull/3247)
- chore: Upgrade dependencies for @cdktf/provider-schema [\#3246](https://github.com/hashicorp/terraform-cdk/pull/3246)
- chore: Upgrade dependencies for @cdktf/provider-generator [\#3245](https://github.com/hashicorp/terraform-cdk/pull/3245)
- chore: Upgrade dependencies for @cdktf/commons [\#3241](https://github.com/hashicorp/terraform-cdk/pull/3241)
- chore: use no scope for commit message [\#3240](https://github.com/hashicorp/terraform-cdk/pull/3240)
- chore: run yarn upgrade per package [\#3212](https://github.com/hashicorp/terraform-cdk/pull/3212)
- chore: fix link to refactoring guide [\#3211](https://github.com/hashicorp/terraform-cdk/pull/3211)
- chore: add tags to jsii-terraform image [\#3210](https://github.com/hashicorp/terraform-cdk/pull/3210)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3208](https://github.com/hashicorp/terraform-cdk/pull/3208)
- chore: add @cdktf/provider-schema tests to CI [\#3203](https://github.com/hashicorp/terraform-cdk/pull/3203)
- chore: update zod [\#3200](https://github.com/hashicorp/terraform-cdk/pull/3200)

## 0.19.0

**Breaking changes**

### Minimum required Node.js version updated to 18.12

Since the long-term support for Node.js 16 ended on 2023-09-11, we updated our minimum compatible Node.js version to 18.12.

### Potential provider naming collision with instance function `moveTo` on `TerraformResource`

We have added support for resource refactoring and renaming with the addition of the instance function `moveTo` on `TerraformResource`. We forsee the potential for naming collision with providers using `moveTo` as an attribute. In instances where provider bindings fail to compile due to the collision, regenerate your provider bindings and replace the provider related usage of `moveTo` to `moveToAttribute` in your configuration if applicable.

### Java: `codeMakerOutput` needs to be set to a company identifier

We did not honor the `codeMakerOutput` setting in the `cdktf.json` previously, this is fixed now.
To have no changes in the generated code you can set `codeMakerOutput: "imports"`.
If you like, you can now set it to your company name, e.g. `codeMakerOutput: "com.hashicorp"` so that the provider is generated under the `com.hashicorp.aws` namespace for example. Omitting the `codeMakerOutput` will lead to the default value `.gen` being used and results in an error.

### feat

- feat(lib): add resource move functionality [\#3152](https://github.com/hashicorp/terraform-cdk/pull/3152)
- feat: add import capabilities to cdktf [\#2972](https://github.com/hashicorp/terraform-cdk/pull/2972)
- feat!: update minimum required Node.js version to 18.12 (LTS) [\#3181](https://github.com/hashicorp/terraform-cdk/pull/3181)

### fix

- fix(provider-generator): java akamai provider generation [\#3185](https://github.com/hashicorp/terraform-cdk/pull/3185)
- fix: use codemaker output in java [\#3000](https://github.com/hashicorp/terraform-cdk/pull/3000)

### chore

- chore(examples): change debian image version in gcp example [\#3186](https://github.com/hashicorp/terraform-cdk/pull/3186)
- chore: upgrade node-pty dependency to add support for Node.js 20 [\#3182](https://github.com/hashicorp/terraform-cdk/pull/3182)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3180](https://github.com/hashicorp/terraform-cdk/pull/3180)

## 0.18.2

Fixes a bug in 0.18.1 that broke crash reporting due to a partial dependency upgrade.

### fix

- fix: Fix partial dependency update for Sentry [\#3172](https://github.com/hashicorp/terraform-cdk/pull/3172)

## 0.18.1

### fix

- fix(docs): Fix typo in example of using TF*VAR* to set TerraformVariable [\#3116](https://github.com/hashicorp/terraform-cdk/pull/3116)
- fix(provider-generator): make sanitize comments function robust against diverse inputs [\#3131](https://github.com/hashicorp/terraform-cdk/pull/3131)
- fix(cli): fix help template spelling [\#3146](https://github.com/hashicorp/terraform-cdk/pull/3146)
- fix(cli): ensure terraform output fails with a proper error [\#3135](https://github.com/hashicorp/terraform-cdk/pull/3135)
- fix: make sure noColor option is honored [\#3138](https://github.com/hashicorp/terraform-cdk/pull/3138)
- fix(hcl2cdk): Try to fix TF checksum errors in tests by running them in band [\#3163](https://github.com/hashicorp/terraform-cdk/pull/3163)
- fix: use whl to install local python [\#3119](https://github.com/hashicorp/terraform-cdk/pull/3119)
- fix: fix Github workflow caches to restore successfully more often [\#3154](https://github.com/hashicorp/terraform-cdk/pull/3154)
- fix: set specific copywrite tool version to fix CI [\#3150](https://github.com/hashicorp/terraform-cdk/pull/3150)
- fix: unpin version of copywrite [\#3151](https://github.com/hashicorp/terraform-cdk/pull/3151)

### chore

- chore: Upgrade docker image to use Node 18 [\#3107](https://github.com/hashicorp/terraform-cdk/pull/3107)
- chore: fix passing additional providers [\#3092](https://github.com/hashicorp/terraform-cdk/pull/3092)
- chore(docs): fix grammar and spelling on Performance page [\#3098](https://github.com/hashicorp/terraform-cdk/pull/3098)
- chore: fix typo [\#3091](https://github.com/hashicorp/terraform-cdk/pull/3091)
- chore(cli): fixes typo (#3120) [\#3121](https://github.com/hashicorp/terraform-cdk/pull/3121)
- chore: fix typo in registry workflow [\#3100](https://github.com/hashicorp/terraform-cdk/pull/3100)
- chore: fix remove-waiting-on-answer workflow [\#3097](https://github.com/hashicorp/terraform-cdk/pull/3097)
- chore: ensure GitHub treats us as a TypeScript project [\#3099](https://github.com/hashicorp/terraform-cdk/pull/3099)
- chore: update registry tool [\#3101](https://github.com/hashicorp/terraform-cdk/pull/3101)
- chore: update dependencies for @cdktf/commons [\#3096](https://github.com/hashicorp/terraform-cdk/pull/3096)
- chore: update cdktf version [\#3090](https://github.com/hashicorp/terraform-cdk/pull/3090)
- chore: remove obsolete comment [\#3137](https://github.com/hashicorp/terraform-cdk/pull/3137)

### refactor

- refactor: move schema reading logic into package [\#3124](https://github.com/hashicorp/terraform-cdk/pull/3124)

## 0.18.0

### chore

- chore: Disable windows integration tests temporarily [\#3086](https://github.com/hashicorp/terraform-cdk/pull/3086)
- chore: update jsii-srcmak [\#3081](https://github.com/hashicorp/terraform-cdk/pull/3081)
- chore: fix assertion of java tests [\#3079](https://github.com/hashicorp/terraform-cdk/pull/3079)
- chore: add wget [\#3075](https://github.com/hashicorp/terraform-cdk/pull/3075)
- chore: use gh cli to create PRs [\#3074](https://github.com/hashicorp/terraform-cdk/pull/3074)
- chore(deps): roll back trusted workflow updates [\#3073](https://github.com/hashicorp/terraform-cdk/pull/3073)
- chore: add gradle as a dependency for our tests [\#3066](https://github.com/hashicorp/terraform-cdk/pull/3066)
- chore: new lookup functionality changes assertion [\#3065](https://github.com/hashicorp/terraform-cdk/pull/3065)
- chore: update terraform versions we test again [\#3064](https://github.com/hashicorp/terraform-cdk/pull/3064)
- chore: add link to performance page [\#3060](https://github.com/hashicorp/terraform-cdk/pull/3060)
- chore(examples): update TS examples to use explicit imports [\#3053](https://github.com/hashicorp/terraform-cdk/pull/3053)
- chore: update tfe docs as well [\#3050](https://github.com/hashicorp/terraform-cdk/pull/3050)
- chore: remove waiting-on-answer label on comments [\#3046](https://github.com/hashicorp/terraform-cdk/pull/3046)
- chore(deps): pin trusted workflows based on HashiCorp TSCCR [\#3040](https://github.com/hashicorp/terraform-cdk/pull/3040)
- chore: add workflow to rollout provider documentation [\#3039](https://github.com/hashicorp/terraform-cdk/pull/3039)
- chore: clean up code a bit [\#3037](https://github.com/hashicorp/terraform-cdk/pull/3037)
- chore: fix links in README [\#3016](https://github.com/hashicorp/terraform-cdk/pull/3016)

### fix

- fix: provider add java integration test failures due to test setup [\#3083](https://github.com/hashicorp/terraform-cdk/pull/3083)
- fix: Gradle related provider add/list/upgrade [\#3080](https://github.com/hashicorp/terraform-cdk/pull/3080)
- fix(cli): cdktf debug to read gradle package versions [\#3077](https://github.com/hashicorp/terraform-cdk/pull/3077)
- fix(provider-generator): Handle \*/ in docstrings better, try 3 [\#3076](https://github.com/hashicorp/terraform-cdk/pull/3076)
- fix(lib): improve error message for passing an app to a construct [\#3062](https://github.com/hashicorp/terraform-cdk/pull/3062)
- fix(tests): remove only in test suite :sweat_smile: [\#3055](https://github.com/hashicorp/terraform-cdk/pull/3055)
- fix: install pipenv in Docker [\#3052](https://github.com/hashicorp/terraform-cdk/pull/3052)
- fix: install python3-venv and pin base image [\#3049](https://github.com/hashicorp/terraform-cdk/pull/3049)
- fix: correctly handle if version constraint is defined as star [\#3045](https://github.com/hashicorp/terraform-cdk/pull/3045)
- fix: fix single quote escaping [\#3018](https://github.com/hashicorp/terraform-cdk/pull/3018)
- fix(hcl2cdk): correctly keep escape sequences for interpolations in template expressions [\#3017](https://github.com/hashicorp/terraform-cdk/pull/3017)
- fix(examples): Properly set the Aspect on the stack instead of on the S3Bucket only [\#3003](https://github.com/hashicorp/terraform-cdk/pull/3003)

### feat

- feat(hcl2cdk): use Fn.lookupNested() instead of propertyAccess() [\#3056](https://github.com/hashicorp/terraform-cdk/pull/3056)
- feat(cli): move java template to gradle [\#3048](https://github.com/hashicorp/terraform-cdk/pull/3048)
- feat(cli): support gradle projects in provider add and list [\#3047](https://github.com/hashicorp/terraform-cdk/pull/3047)
- feat(docs): Link Registry docs blog post [\#3043](https://github.com/hashicorp/terraform-cdk/pull/3043)
- feat: remove root-level import of all modules in python [\#3030](https://github.com/hashicorp/terraform-cdk/pull/3030)
- feat(provider-generator): handle 'tuple' type for variable [\#2964](https://github.com/hashicorp/terraform-cdk/pull/2964)

**Breaking changes**

### Python performance improvements disable root-level provider imports

When using a Provider in python one could previously import the resource and data source namespaces on the root level. This is no longer possible and the namespaces must be imported through specifying the paht in the import. The syntax was supported before as well, so you can change your code within `0.17.x` and then upgrade to `0.18.x`.

Before:

```python
from constructs import Construct
from cdktf import App, TerraformStack
from imports.aws import provider, sns_topic, lambda_function, iam_role

class MyStack(TerraformStack):
    def __init__(self, scope: Construct, ns: str):
        super().__init__(scope, ns)

        provider.AwsProvider(self, 'Aws', region='eu-central-1')

        sns_topic.SnsTopic(self, 'Topic', display_name='my-first-sns-topic')
        role = iam_role.IamRole(self, 'Role', name='lambda-role',
                       assume_role_policy='{}')
        lambda_function.LambdaFunction(self, 'Lambda', function_name='my-first-lambda-function',
                       role=role.arn, handler='index.handler', runtime='python3.6')

app = App()
MyStack(app, "before-change")
app.synth()
```

After:

```python
from constructs import Construct
from cdktf import App, TerraformStack
# This syntax was supported before as well
from imports.aws.provider import AwsProvider
from imports.aws.sns_topic import SnsTopic
from imports.aws.lambda_function import LambdaFunction
from imports.aws.iam_role import IamRole

class MyStack(TerraformStack):
    def __init__(self, scope: Construct, ns: str):
        super().__init__(scope, ns)

        AwsProvider(self, 'Aws', region='eu-central-1')

        SnsTopic(self, 'Topic', display_name='my-first-sns-topic')
        role = IamRole(self, 'Role', name='lambda-role',
                       assume_role_policy='{}')
        LambdaFunction(self, 'Lambda', function_name='my-first-lambda-function',
                       role=role.arn, handler='index.handler', runtime='python3.6')


app = App()
MyStack(app, "after-change")
app.synth()
```

## 0.17.3

### fix

- fix: don't cross package boundaries for templates [\#3029](https://github.com/hashicorp/terraform-cdk/pull/3029)
- fix: use local NPM registry for running integration tests on unix systems [\#3031](https://github.com/hashicorp/terraform-cdk/pull/3031)
- fix: trying to fix tsc error by updating how we invoke ts projects [\#3033](https://github.com/hashicorp/terraform-cdk/pull/3033)
- fix(docs): python docs for aspect [\#3002](https://github.com/hashicorp/terraform-cdk/pull/3002)

### chore

- chore: update vercel.json [\#3028](https://github.com/hashicorp/terraform-cdk/pull/3028)

## 0.17.2

### feat

- feat(cli): allow skipping synth [\#2993](https://github.com/hashicorp/terraform-cdk/pull/2993)

### fix

- fix(provider-generator): wrap dynamic block iterator .key and .value in Token.asString as simply concatenating it won't work in non-TS languages [\#3014](https://github.com/hashicorp/terraform-cdk/pull/3014)
- fix: remove old lerna option causing it to fail when building a matrix in CI runs [\#3004](https://github.com/hashicorp/terraform-cdk/pull/3004)
- fix: quote files in shared workflows [\#2994](https://github.com/hashicorp/terraform-cdk/pull/2994)
- fix: let workflow checkout different repositories [\#2991](https://github.com/hashicorp/terraform-cdk/pull/2991)
- fix(provider-generator): sanitize all comments [\#2990](https://github.com/hashicorp/terraform-cdk/pull/2990)

### chore

- chore: fix link to examples [\#3015](https://github.com/hashicorp/terraform-cdk/pull/3015)
- chore: build example script should show stdout and stderr [\#3013](https://github.com/hashicorp/terraform-cdk/pull/3013)
- chore: retry pushing converted code in registry conversion [\#2999](https://github.com/hashicorp/terraform-cdk/pull/2999)
- chore: Convert should use a typescript project to convert within [\#2992](https://github.com/hashicorp/terraform-cdk/pull/2992)
- chore: update cdk.tf links [\#2989](https://github.com/hashicorp/terraform-cdk/pull/2989)
- chore: add registry translation workflow [\#2958](https://github.com/hashicorp/terraform-cdk/pull/2958)

## 0.17.1

### fix

- fix: Handle \*/ sequences within variable descriptions and defaults for variables in modules [\#2986](https://github.com/hashicorp/terraform-cdk/pull/2986)
- fix: Upgrade @inquirer/prompts to resolve #2952 [\#2977](https://github.com/hashicorp/terraform-cdk/pull/2977)
- fix(tests): update integration test snapshot [\#2962](https://github.com/hashicorp/terraform-cdk/pull/2962)
- fix(cli): catch possible errors when trying to open a url [\#2961](https://github.com/hashicorp/terraform-cdk/pull/2961)
- fix(cli): Support PNPM when retrieving package dependency information [\#2959](https://github.com/hashicorp/terraform-cdk/pull/2959)
- fix(hcl2cdk): parse handling of null providers and aliases [\#2947](https://github.com/hashicorp/terraform-cdk/pull/2947)
- fix(hcl2cdk): use correct import path per language [\#2935](https://github.com/hashicorp/terraform-cdk/pull/2935)
- fix: do not always overwrite global.performance [\#2922](https://github.com/hashicorp/terraform-cdk/pull/2922)

### chore

- chore(deps): upgrade semver version [\#2981](https://github.com/hashicorp/terraform-cdk/pull/2981)
- chore(docs): update doc links to new URLs [\#2979](https://github.com/hashicorp/terraform-cdk/pull/2979)
- chore: Add regression test for input on init [\#2978](https://github.com/hashicorp/terraform-cdk/pull/2978)
- chore: Update diagram in docs with new provider count [\#2974](https://github.com/hashicorp/terraform-cdk/pull/2974)
- chore: trigger project board update when issues modified [\#2973](https://github.com/hashicorp/terraform-cdk/pull/2973)
- chore: remove project board update script [\#2970](https://github.com/hashicorp/terraform-cdk/pull/2970)
- chore: use resource name only unless conflict [\#2956](https://github.com/hashicorp/terraform-cdk/pull/2956)
- chore: remove dependency updates [\#2950](https://github.com/hashicorp/terraform-cdk/pull/2950)
- chore: correct constructs docs "Through Validations" example [\#2927](https://github.com/hashicorp/terraform-cdk/pull/2927)

### feat

- feat: Specific imports for convert [\#2946](https://github.com/hashicorp/terraform-cdk/pull/2946)
- feat: allow partial snippet translation [\#2920](https://github.com/hashicorp/terraform-cdk/pull/2920)

## 0.17.0

### feat

- feat(provider-generator): allow removing big, cost intensive structures [\#2932](https://github.com/hashicorp/terraform-cdk/pull/2932)
- feat(cli): add flag to display memory / time used for get and synth [\#2914](https://github.com/hashicorp/terraform-cdk/pull/2914)
- feat(cli): Improve telemetry reporting [\#2840](https://github.com/hashicorp/terraform-cdk/pull/2840)
- feat: make testing more resilient towards usage with app.synth [\#2762](https://github.com/hashicorp/terraform-cdk/pull/2762)
- feat(provider-generator): Add docstring to main class generated for modules [\#2589](https://github.com/hashicorp/terraform-cdk/pull/2589)

### fix

- fix(cli): exit ink app when done synthesizing [\#2933](https://github.com/hashicorp/terraform-cdk/pull/2933)
- fix(lib): Support Computed List<List<primitive>> [\#2850](https://github.com/hashicorp/terraform-cdk/pull/2850)
- fix(cli): Give hint when cdktf synth failed to create config [\#2714](https://github.com/hashicorp/terraform-cdk/pull/2714)
- fix(cli): Always run init, but selectively skip locking providers [\#2617](https://github.com/hashicorp/terraform-cdk/pull/2617)

### chore

- chore: remove existing feature flags [\#2937](https://github.com/hashicorp/terraform-cdk/pull/2937)
- chore: remove legacy comment [\#2938](https://github.com/hashicorp/terraform-cdk/pull/2938)
- chore: pin all workflows after update [\#2926](https://github.com/hashicorp/terraform-cdk/pull/2926)
- chore: remove PR sizing [\#2925](https://github.com/hashicorp/terraform-cdk/pull/2925)
- chore: remove update snapshots CI job [\#2924](https://github.com/hashicorp/terraform-cdk/pull/2924)
- chore: fix CODEOWNERS [\#2921](https://github.com/hashicorp/terraform-cdk/pull/2921)
- chore: add merge queue and remove timechart [\#2909](https://github.com/hashicorp/terraform-cdk/pull/2909)
- chore(hcl2cdk): add testing infrastructure for convert in Python & CSharp [\#2716](https://github.com/hashicorp/terraform-cdk/pull/2716)

### refactor

- refactor: exit after cdktf project commands finishes [\#2934](https://github.com/hashicorp/terraform-cdk/pull/2934)
- refactor(cli): upgrade inquirer to @inquirer/prompts [\#2853](https://github.com/hashicorp/terraform-cdk/pull/2853)

## 0.16.3

In `0.16.2` the release to maven failed, we fixed the issue and release this version so that maven is included in the release.

## 0.16.2

### fix

- fix(provider-generator): remove duplicates between wrapper classes and interfaces generated from provider schemas [\#2895](https://github.com/hashicorp/terraform-cdk/pull/2895)
- fix(cli): run terraform init in serial so no text file is busy in the cache [\#2843](https://github.com/hashicorp/terraform-cdk/pull/2843)
- fix(cli): buffer the output from the Terraform CLI and only forward output that has been terminated by a newline [\#2844](https://github.com/hashicorp/terraform-cdk/pull/2844)
- fix(cli): fix no-color flag passing [\#2845](https://github.com/hashicorp/terraform-cdk/pull/2845)
- fix(hcl2cdk): Support conversion of functions that have variate arguments at the end [\#2833](https://github.com/hashicorp/terraform-cdk/pull/2833)

### chore

- chore: Mock synth to make parallelism test fail less [\#2831](https://github.com/hashicorp/terraform-cdk/pull/2831)
- chore: Refactor hcl2cdk to read nicer [\#2826](https://github.com/hashicorp/terraform-cdk/pull/2826)

## 0.16.1

### fix

- fix(cli): run terraform init in serial so no text file is busy in the cache [\#2843](https://github.com/hashicorp/terraform-cdk/pull/2843)
- fix(cli): buffer the output from the Terraform CLI and only forward output that has been terminated by a newline [\#2844](https://github.com/hashicorp/terraform-cdk/pull/2844)
- fix(cli): fix no-color flag passing [\#2845](https://github.com/hashicorp/terraform-cdk/pull/2845)
- fix(hcl2cdk): Support conversion of functions that have variate arguments at the end [\#2833](https://github.com/hashicorp/terraform-cdk/pull/2833)

### chore

- chore: Mock synth to make parallelism test fail less [\#2831](https://github.com/hashicorp/terraform-cdk/pull/2831)
- chore: Refactor hcl2cdk to read nicer [\#2826](https://github.com/hashicorp/terraform-cdk/pull/2826)

## 0.16.0

**Breaking changes**

### Update to .NET 6.0

We updated our C# template to .NET 6.0 as JSII updated recently and dropped support for `netcoreapp3.1`:

> The runtime library for .NET & generated .NET bindings will no longer support netcoreapp3.1 after this release. Users are advised to upgrade their apps to use net6.0 or net7.0 instead.

from [JSII v.1.76.0 release notes](https://github.com/aws/jsii/releases/tag/v1.76.0)

### Changes to Terraform function bindings

Terraform functions are now generated based on the JSON schema returned by the new `metadata functions` command which is going to be added to the Terraform CLI in version 1.4 ([PR \#32487](https://github.com/hashicorp/terraform/pull/32487), already available in [`v1.4.0-beta2`](https://github.com/hashicorp/terraform/releases/tag/v1.4.0-beta2)).

The following new functions were introduced:

- [`Fn.endswith()`](https://developer.hashicorp.com/terraform/language/functions/endswith) - checks the suffix of a string
- [`Fn.startswith()`](https://developer.hashicorp.com/terraform/language/functions/startswith) - checks the prefix of a string
- [`Fn.timecmp()`](https://developer.hashicorp.com/terraform/language/functions/timecmp) - compares two timestamps

The following functions changed:

- `Fn.parseInt()` is now `Fn.parseint()` to match the format of all other functions
- `Fn.mergeLists()` does not exist anymore, use `Fn.concat()` instead
- `Fn.mergeMaps()` does not exist anymore, use `Fn.merge()` instead

As part of this change, we use the same parameter names as Terraform which might require changing keyword arguments in Python.

```python
# old
Fn.join(",", [src.stringResource.result, src.stringResource.result])
Fn.join(separator=",", value=[src.stringResource.result, src.stringResource.result])
# new
Fn.join(",", [src.stringResource.result, src.stringResource.result]) # stays the same
Fn.join(separator=",", list=[src.stringResource.result, src.stringResource.result]) # value -> list
```

### Converted Code now wrapped in `constructs.Construct` or `cdktf.TerraformStack`

To improve the translation capabilities of `cdktf convert` for languages other than Typescript we need to make the converted Typescript code compile. Currently the imports and CDKTF statements are printed below one another, with CDKTF 0.16 we will always wrap them in a custom construct or if you pass the `--stack` flag in a TerraformStack. As long as you don't have any automation set up around convert this change will not affect you. If you do, we suggest switching to the `@cdktf/hcl2cdk` npm package since it exports both the imports and the raw code seperately.

### Addition of meta resource properties like condtions

We added support for advanced lifecycle features like [`preconditions`](/terraform/language/expressions/custom-conditions#preconditions-and-postconditions), so all generated resource or data source bindings made a breaking change.

### Minimum required Node version updated to 16.13

Since the long-term support for Node 14 is ending, we updated our minimum compatible node version to 16.13.

### fix

- fix(tests): update edge provider tests [\#2814](https://github.com/hashicorp/terraform-cdk/pull/2814)
- fix: Accept nested quotes within strings [\#2813](https://github.com/hashicorp/terraform-cdk/pull/2813)
- fix(hcl2cdk): Handle multi-line strings better [\#2812](https://github.com/hashicorp/terraform-cdk/pull/2812)
- fix(lib): Fix access expressions rendering invalid Terraform [\#2811](https://github.com/hashicorp/terraform-cdk/pull/2811)
- fix: Support index expressions [\#2809](https://github.com/hashicorp/terraform-cdk/pull/2809)
- fix: type coercion on primitive values [\#2805](https://github.com/hashicorp/terraform-cdk/pull/2805)
- fix(hcl2cdk): handle object expressions [\#2804](https://github.com/hashicorp/terraform-cdk/pull/2804)
- fix(cli): fix version constraint for Terraform provider including space [\#2803](https://github.com/hashicorp/terraform-cdk/pull/2803)
- fix(lib): allow propertyAccess to handle splat and resources [\#2802](https://github.com/hashicorp/terraform-cdk/pull/2802)
- fix: Use property access when refrencing numeric and map accessors [\#2801](https://github.com/hashicorp/terraform-cdk/pull/2801)
- fix(lib): fix Symbol for Terraform dynamic expression causing crashes when using Iterator.dynamic() on blocks [\#2794](https://github.com/hashicorp/terraform-cdk/pull/2794)
- fix(cli): send terraform output before approval [\#2790](https://github.com/hashicorp/terraform-cdk/pull/2790)
- fix(hcl2cdk): handle external provider data [\#2777](https://github.com/hashicorp/terraform-cdk/pull/2777)
- fix(hcl2cdk): Handle referencing lists, sets and maps better when converting [\#2775](https://github.com/hashicorp/terraform-cdk/pull/2775)
- fix(tests): set JSII env var to not print Node version warning [\#2772](https://github.com/hashicorp/terraform-cdk/pull/2772)
- fix: Revert "chore: upgrade our Docker image to be based on Node 0.16" [\#2771](https://github.com/hashicorp/terraform-cdk/pull/2771)
- fix(hcl2cdk): flaky tests on hcl2cdk expressions [\#2769](https://github.com/hashicorp/terraform-cdk/pull/2769)
- fix(hcl2cdk): use better fallbacks for resource and namespace nammings without a schema [\#2763](https://github.com/hashicorp/terraform-cdk/pull/2763)
- fix(hcl2cdk): Heredocs expression parsing [\#2758](https://github.com/hashicorp/terraform-cdk/pull/2758)
- fix(docs): Fix typo in commands.mdx [\#2752](https://github.com/hashicorp/terraform-cdk/pull/2752)
- fix(docs): fix typo in upgrade-guide-v0-15.mdx [\#2738](https://github.com/hashicorp/terraform-cdk/pull/2738)
- fix(cli): remove deprecated tsconfig option [\#2737](https://github.com/hashicorp/terraform-cdk/pull/2737)
- fix(provider-generator): Fix generating bindings for providers that have only block types in their schema [\#2736](https://github.com/hashicorp/terraform-cdk/pull/2736)
- fix(hcl2cdk): handle namespace level renamings [\#2722](https://github.com/hashicorp/terraform-cdk/pull/2722)
- fix(lib): Don't append copyright header to version file used for releasing Go [\#2721](https://github.com/hashicorp/terraform-cdk/pull/2721)
- fix(cli): remove extra quotes [\#2712](https://github.com/hashicorp/terraform-cdk/pull/2712)
- fix(hcl2cdk): handle JSII Rosetta translation properly [\#2706](https://github.com/hashicorp/terraform-cdk/pull/2706)
- fix(lib): make ComplexMap an interpolating parent [\#2700](https://github.com/hashicorp/terraform-cdk/pull/2700)
- fix(tests): fix keyword argument for python test [\#2699](https://github.com/hashicorp/terraform-cdk/pull/2699)
- fix(cli): fix watch telemetry [\#2698](https://github.com/hashicorp/terraform-cdk/pull/2698)
- fix: don't post about large PRs since this currently happens repeatedly and spams the timeline of PRs [\#2697](https://github.com/hashicorp/terraform-cdk/pull/2697)
- fix(provider-generator): Use registry.terraform.io links instead of old terraform.io [\#2696](https://github.com/hashicorp/terraform-cdk/pull/2696)
- fix(lib): Update old terraform.io links [\#2694](https://github.com/hashicorp/terraform-cdk/pull/2694)
- fix(docs): Replace old terraform.io links [\#2693](https://github.com/hashicorp/terraform-cdk/pull/2693)
- fix: change trigger for adding PR labels to pull_request_target [\#2689](https://github.com/hashicorp/terraform-cdk/pull/2689)
- fix(lib): support objects with keys that need escaping like e.g. colons [\#2678](https://github.com/hashicorp/terraform-cdk/pull/2678)
- fix: set older C# version until JSII releases an update and we can upgrade to v6.0 [\#2676](https://github.com/hashicorp/terraform-cdk/pull/2676)
- fix(docs): fix stack escape hatch override example for TS, Python, and Java [\#2663](https://github.com/hashicorp/terraform-cdk/pull/2663)
- fix(hcl2cdk): fix type coercion [\#2632](https://github.com/hashicorp/terraform-cdk/pull/2632)
- fix(provider-generator): fix resources named 'license' causing collisions with LICENSE file on case-insensitive filesystems for Go packages [\#2630](https://github.com/hashicorp/terraform-cdk/pull/2630)
- fix(docs): source java iterator snippets from examples [\#2595](https://github.com/hashicorp/terraform-cdk/pull/2595)

### feat

- feat(docs): Add example for TerraformCount to iterators.mdx [\#2808](https://github.com/hashicorp/terraform-cdk/pull/2808)
- feat(hcl2cdk): support count using TerraformCount [\#2796](https://github.com/hashicorp/terraform-cdk/pull/2796)
- feat(lib): fix using variables and locals directly in template strings [\#2791](https://github.com/hashicorp/terraform-cdk/pull/2791)
- feat(hcl2cdk): support variable types and validations [\#2773](https://github.com/hashicorp/terraform-cdk/pull/2773)
- feat(lib): add support for terraform count [\#2766](https://github.com/hashicorp/terraform-cdk/pull/2766)
- feat(hcl2cdk): support resource metadata [\#2745](https://github.com/hashicorp/terraform-cdk/pull/2745)
- feat(lib): TerraformIterators allow chaining [\#2739](https://github.com/hashicorp/terraform-cdk/pull/2739)
- feat(hcl2cdk): use TerraformIterator API instead of overrides [\#2732](https://github.com/hashicorp/terraform-cdk/pull/2732)
- feat(lib): Add `TerraformCachedAsset` [\#2679](https://github.com/hashicorp/terraform-cdk/pull/2679)
- feat(cli): Upgrade init template to .NET 6.0 [\#2673](https://github.com/hashicorp/terraform-cdk/pull/2673)
- feat(lib): Generate Terraform function bindings using `terraform metadata functions` [\#2659](https://github.com/hashicorp/terraform-cdk/pull/2659)

### chore

- chore: use nx feature for parallelizing and caching [\#2806](https://github.com/hashicorp/terraform-cdk/pull/2806)
- chore: pin provider versions in documentation examples [\#2799](https://github.com/hashicorp/terraform-cdk/pull/2799)
- chore: add chown to release steps [\#2798](https://github.com/hashicorp/terraform-cdk/pull/2798)
- chore: add chown to release process [\#2797](https://github.com/hashicorp/terraform-cdk/pull/2797)
- chore: upgrade our Docker image to be based on Node 0.16 [\#2789](https://github.com/hashicorp/terraform-cdk/pull/2789)
- chore: update to node 16 [\#2788](https://github.com/hashicorp/terraform-cdk/pull/2788)
- chore: upgrade dependencies in hcl2cdk and hcl2json [\#2779](https://github.com/hashicorp/terraform-cdk/pull/2779)
- chore: update go version [\#2778](https://github.com/hashicorp/terraform-cdk/pull/2778)
- chore(lib): update to JSII 5 [\#2776](https://github.com/hashicorp/terraform-cdk/pull/2776)
- chore: upgrade our Docker image to be based on Node 0.16 [\#2770](https://github.com/hashicorp/terraform-cdk/pull/2770)
- chore(examples): Disable Java Gradle example [\#2760](https://github.com/hashicorp/terraform-cdk/pull/2760)
- chore(docs): change to `synth` from `synthScope` for #2755 [\#2756](https://github.com/hashicorp/terraform-cdk/pull/2756)
- chore: Make iterators working again with convert [\#2754](https://github.com/hashicorp/terraform-cdk/pull/2754)
- chore: Enable type coercion again [\#2750](https://github.com/hashicorp/terraform-cdk/pull/2750)
- chore: Use new Terraform Expression AST for generating Typescript expression [\#2744](https://github.com/hashicorp/terraform-cdk/pull/2744)
- chore: Add tree traversal, and better types for terraform expression AST [\#2740](https://github.com/hashicorp/terraform-cdk/pull/2740)
- chore(hcl2cdk): prepare for convert using Terraform function bindings [\#2734](https://github.com/hashicorp/terraform-cdk/pull/2734)
- chore: Add 'getExpressionAst' method to go bridge [\#2729](https://github.com/hashicorp/terraform-cdk/pull/2729)
- chore: fix copyright headers automation [\#2725](https://github.com/hashicorp/terraform-cdk/pull/2725)
- chore: improve development performance by excluding synth [\#2723](https://github.com/hashicorp/terraform-cdk/pull/2723)
- chore(docs): explain constructs in contrast to modules better [\#2715](https://github.com/hashicorp/terraform-cdk/pull/2715)
- chore: Reduce warnings to get to the bottom of documentation issues [\#2713](https://github.com/hashicorp/terraform-cdk/pull/2713)
- chore: update jsii-srcmak in provider-generator [\#2707](https://github.com/hashicorp/terraform-cdk/pull/2707)
- chore: uprade jsii versions to latest [\#2701](https://github.com/hashicorp/terraform-cdk/pull/2701)
- chore: add /dashboard short link [\#2695](https://github.com/hashicorp/terraform-cdk/pull/2695)
- chore(docs): Migrate link formats [\#2687](https://github.com/hashicorp/terraform-cdk/pull/2687)
- chore: Remove links within headers of documentation pages [\#2686](https://github.com/hashicorp/terraform-cdk/pull/2686)
- chore: add copyright headers automation [\#2683](https://github.com/hashicorp/terraform-cdk/pull/2683)
- chore: set label to run integration tests if workflow file or test/ directory changes [\#2677](https://github.com/hashicorp/terraform-cdk/pull/2677)
- chore: Automate go package copyright/license inculsion [\#2666](https://github.com/hashicorp/terraform-cdk/pull/2666)
- chore: fix incorrect changelog [\#2661](https://github.com/hashicorp/terraform-cdk/pull/2661)
- chore: create pull request template [\#2654](https://github.com/hashicorp/terraform-cdk/pull/2654)
- chore: fix naming issue with csharp stack template [\#2626](https://github.com/hashicorp/terraform-cdk/pull/2626)

### refactor

- refactor(hcl2json): rename wasm method to match its implementation and expose it more direct aswell [\#2724](https://github.com/hashicorp/terraform-cdk/pull/2724)

### Other

- Revert "feat(lib): Add `TerraformCachedAsset`" [\#2719](https://github.com/hashicorp/terraform-cdk/pull/2719)

## 0.15.5

### fix

- chore: update JSII to 1.75.0 [\#2653](https://github.com/hashicorp/terraform-cdk/pull/2653)
- fix(lib): zipmap arg validators [\#2633](https://github.com/hashicorp/terraform-cdk/pull/2633)

## 0.15.4

### fix

- fix(cli): Remove @types/node-fetch from dependencies as those take precedence over direct devDependencies on @node/types [\#2623](https://github.com/hashicorp/terraform-cdk/pull/2623)

## 0.15.3

### chore

- chore: Don't run `terraform init` when not required [\#2572](https://github.com/hashicorp/terraform-cdk/pull/2572)
- chore: additionally lock providers for linux only [\#2593](https://github.com/hashicorp/terraform-cdk/pull/2593)
- chore: refactor 'needs upgrade' [\#2570](https://github.com/hashicorp/terraform-cdk/pull/2570)
- chore: Update remaining Typescript documentation snippets [\#2564](https://github.com/hashicorp/terraform-cdk/pull/2564)
- chore: translate more csharp docs [\#2433](https://github.com/hashicorp/terraform-cdk/pull/2433)
- chore: translate rest of the docs to C# [\#2558](https://github.com/hashicorp/terraform-cdk/pull/2558)
- chore: run dotnet format [\#2559](https://github.com/hashicorp/terraform-cdk/pull/2559)
- chore: Update contributing [\#2479](https://github.com/hashicorp/terraform-cdk/pull/2479)
- chore: truly autoclose older GHA updater PRs [\#2546](https://github.com/hashicorp/terraform-cdk/pull/2546)

### fix

- fix: rename CloudBackendProps to CloudBackendConfig in templates [\#2553](https://github.com/hashicorp/terraform-cdk/pull/2553)
- fix: switch back to offical image to fix issue with stale signature files [\#2588](https://github.com/hashicorp/terraform-cdk/pull/2588)
- fix: use correctly named syntax in comments [\#2562](https://github.com/hashicorp/terraform-cdk/pull/2562)
- fix(lib): Update special defaults [\#2523](https://github.com/hashicorp/terraform-cdk/pull/2523)
- fix(docs): camel -> snake case in resource escape hatches [\#2571](https://github.com/hashicorp/terraform-cdk/pull/2571)
- fix(docs): Go post mortem review feedback [\#2587](https://github.com/hashicorp/terraform-cdk/pull/2587)
- fix(docs): fix typo in CSharp example [\#2580](https://github.com/hashicorp/terraform-cdk/pull/2580)
- fix(docs): fix links to examples page [\#2574](https://github.com/hashicorp/terraform-cdk/pull/2574)
- fix(docs): add missing java remote backend example [\#2563](https://github.com/hashicorp/terraform-cdk/pull/2563)
- fix(docs): properties in create module example use snake case [\#2561](https://github.com/hashicorp/terraform-cdk/pull/2561)

### feat

- feat: add cache flag for prettier to speed up subsequent runs [\#2556](https://github.com/hashicorp/terraform-cdk/pull/2556)
- feat: Add a wrap in stack optional param to cdktf convert [\#2539](https://github.com/hashicorp/terraform-cdk/pull/2539)
- feat(docs): Convert some code snippets in docs to Golang [\#2439](https://github.com/hashicorp/terraform-cdk/pull/2439)
- feat(docs): Translate Aspect example to Go [\#2445](https://github.com/hashicorp/terraform-cdk/pull/2445)
- feat(docs): Translate more examples to Go [\#2554](https://github.com/hashicorp/terraform-cdk/pull/2554)
- feat(docs): Translate more examples to Go [\#2560](https://github.com/hashicorp/terraform-cdk/pull/2560)
- feat(docs): Translate more examples to Go [\#2569](https://github.com/hashicorp/terraform-cdk/pull/2569)
- feat: also go through files not yet added to git [\#2567](https://github.com/hashicorp/terraform-cdk/pull/2567)

## 0.15.2

### feat

- feat: create a plan file for non-TFC runs [\#2531](https://github.com/hashicorp/terraform-cdk/pull/2531)

### fix

- fix: cdktf login issues [\#2543](https://github.com/hashicorp/terraform-cdk/pull/2543)
- fix(lib): don't use Fn.set on tagged cloud backend [\#2536](https://github.com/hashicorp/terraform-cdk/pull/2536)
- fix(provider-generator): use class based map abstractions [\#2530](https://github.com/hashicorp/terraform-cdk/pull/2530)

### chore

- chore: actually autoclose older GHA updater PRs [\#2542](https://github.com/hashicorp/terraform-cdk/pull/2542)
- chore: fill out homebrew pr body [\#2537](https://github.com/hashicorp/terraform-cdk/pull/2537)
- chore: support soft sentinel overrides [\#2485](https://github.com/hashicorp/terraform-cdk/pull/2485)

## 0.15.1

### fix

- fix(provider-generator): fix resources named 'provider' breaking the code generation [\#2504](https://github.com/hashicorp/terraform-cdk/pull/2504)

### chore

- chore: autoclose older GHA updater PRs [\#2505](https://github.com/hashicorp/terraform-cdk/pull/2505)

## 0.15.0

**Breaking changes**

### Renaming of `*Options` and `*Props` to `*Config`

We had several exports where the configuration passed to constructs or functions was using a class with a different suffix then `Config`. If you are using a language like C#, Java, Python, or Go you might have needed to specify these classes in your CDKTF application. To simplify the usage we changed every suffix to be `Config`, so if you currently use one of the others please rename them to use the `Config` suffix. No options were changed in the process, only the names were aligned.

This would be one example of the change to be made (this is in Java):

```diff
import software.constructs.Construct;
import com.hashicorp.cdktf.App;
import com.hashicorp.cdktf.TerraformStack;
import com.hashicorp.cdktf.CloudBackend;
-import com.hashicorp.cdktf.CloudBackendProps;
+import com.hashicorp.cdktf.CloudBackendConfig;
import com.hashicorp.cdktf.NamedCloudWorkspace;

    public static class Demo extends TerraformStack{

        public Demo(Construct scope, String id){
            super(scope, id);
-            new CloudBackend(this, CloudBackendProps.builder()
+            new CloudBackend(this, CloudBackendConfig.builder()
                    .organization("hashicorp")
                    .workspaces(new NamedCloudWorkspace("demo"))
                    .build()
            );
```

### Notice: CDKTF 0.15 bumps minimum Terraform version to 1.2

CDKTF is bumping the minimum supported version of Terraform from 1.0 to 1.2 starting from CDKTF version 0.15. This change is necessary as CDKTF 0.15 uses the Terraform CLI for planning and applying changes for Terraform Cloud and Terraform Enterprise instead of [the API](https://developer.hashicorp.com/terraform/cloud-docs/api-docs) used in version 0.14.

[Terraform promises compatibility](https://developer.hashicorp.com/terraform/language/v1-compatibility-promises) between all v1.x releases, so there shouldn't be any issues with this change. The only changes between these versions are bug fixes, and new feature additions.

Please open an issue if you encounter any issues or bugs with this change.

### Deprecation: We deprecate the feature flags that go into the `context` field of the `cdktf.json`

CDKTF used to use feature flags to enable potentially breaking behaviors in a release. These are no longer needed since most of the changes we introduce from here can not be hidden behind feature flags. When the feature flags are removed, the behavior will be the same as this configuration:

```json
{
  "context": {
    "excludeStackIdFromLogicalIds": "true",
    "allowSepCharsInLogicalIds": "true"
  }
}
```

### feat

- feat(cli): Add cdktf provider list command [\#2270](https://github.com/hashicorp/terraform-cdk/pull/2270)
- feat(cli): support -var and -var-file terraform flags [\#2468](https://github.com/hashicorp/terraform-cdk/pull/2468)
- feat(cli): add -no-color tag [\#2307](https://github.com/hashicorp/terraform-cdk/pull/2307)
- feat: enable non-escaping mode for tokens [\#2179](https://github.com/hashicorp/terraform-cdk/pull/2179)
- feat: use our own pre-built package for node-pty to have builds for Nodejs 19 available [\#2478](https://github.com/hashicorp/terraform-cdk/pull/2478)
- feat(docs): Document node-gyp errors if no precompiled binaries are available and the target system misses a native toolchain [\#2497](https://github.com/hashicorp/terraform-cdk/pull/2497)

### fix

- fix(cli): don't enquote args as they will be escaped and end up in the calls to Terraform [\#2493](https://github.com/hashicorp/terraform-cdk/pull/2493)
- fix: detect destroys on windows / TF version [\#2486](https://github.com/hashicorp/terraform-cdk/pull/2486)
- fix(tests): change Options -> Config as per #2471 [\#2482](https://github.com/hashicorp/terraform-cdk/pull/2482)
- fix(cli): windows fixes [\#2480](https://github.com/hashicorp/terraform-cdk/pull/2480)
- fix: limit concurrency for integration tests to 10 for each windows and linux [\#2474](https://github.com/hashicorp/terraform-cdk/pull/2474)
- fix(tests): Make version more stable [\#2467](https://github.com/hashicorp/terraform-cdk/pull/2467)
- fix: use older SHA from jsii superchain docker image [\#2465](https://github.com/hashicorp/terraform-cdk/pull/2465)
- fix: fix go build in pipeline [\#2464](https://github.com/hashicorp/terraform-cdk/pull/2464)
- fix(cli): remove newlines from tokens during terraform login [\#2459](https://github.com/hashicorp/terraform-cdk/pull/2459)
- fix(cli): abort apply if not all variables are known [\#2455](https://github.com/hashicorp/terraform-cdk/pull/2455)
- fix: Expose provider matcher to jest [\#2448](https://github.com/hashicorp/terraform-cdk/pull/2448)
- fix: Adds `environment` to keys to preserve case [\#2446](https://github.com/hashicorp/terraform-cdk/pull/2446)
- fix: Allow git access for sentry cli in docker [\#2426](https://github.com/hashicorp/terraform-cdk/pull/2426)
- fix: add path: dist for npm and pypi [\#2410](https://github.com/hashicorp/terraform-cdk/pull/2410)

### chore

- chore: create upgrade guide [\#2494](https://github.com/hashicorp/terraform-cdk/pull/2494)
- chore: increase parallel limit (10->30) to speed up integration tests [\#2487](https://github.com/hashicorp/terraform-cdk/pull/2487)
- chore: disable cron for project board [\#2484](https://github.com/hashicorp/terraform-cdk/pull/2484)
- chore(docs): fix some docs [\#2483](https://github.com/hashicorp/terraform-cdk/pull/2483)
- chore: fix typo in function name [\#2462](https://github.com/hashicorp/terraform-cdk/pull/2462)
- chore: add a notice for minimum supported version to changelog [\#2461](https://github.com/hashicorp/terraform-cdk/pull/2461)
- chore: fix broken GHA version updater [\#2453](https://github.com/hashicorp/terraform-cdk/pull/2453)
- chore: update CODEOWNERS [\#2444](https://github.com/hashicorp/terraform-cdk/pull/2444)
- chore(docs): running snippet update tool revealed an existing snippet that is not up-to-date [\#2440](https://github.com/hashicorp/terraform-cdk/pull/2440)
- chore: update JSII [\#2428](https://github.com/hashicorp/terraform-cdk/pull/2428)
- chore: Support custom endpoints [\#2427](https://github.com/hashicorp/terraform-cdk/pull/2427)
- chore: create TFC/TFE workspace using the Terraform CLI [\#2424](https://github.com/hashicorp/terraform-cdk/pull/2424)
- chore: switch to SHA-based workflow pins [\#2422](https://github.com/hashicorp/terraform-cdk/pull/2422)
- chore: Update all documentation examples for Typescript [\#2421](https://github.com/hashicorp/terraform-cdk/pull/2421)
- chore: remove long-running hooks [\#2418](https://github.com/hashicorp/terraform-cdk/pull/2418)
- chore: translate documentation to csharp [\#2417](https://github.com/hashicorp/terraform-cdk/pull/2417)
- chore: add a refactoring guide [\#2413](https://github.com/hashicorp/terraform-cdk/pull/2413)
- chore: fix homebrew deploy step [\#2412](https://github.com/hashicorp/terraform-cdk/pull/2412)
- chore: add TFE information to TFC docs [\#2407](https://github.com/hashicorp/terraform-cdk/pull/2407)
- chore: deprecate feature flags [\#2498](https://github.com/hashicorp/terraform-cdk/pull/2498)
- chore: document variable flags [\#2495](https://github.com/hashicorp/terraform-cdk/pull/2495)

### refactor

- refactor: rename all *Props and *Options classes and interfaces to \*Config [\#2471](https://github.com/hashicorp/terraform-cdk/pull/2471)

## 0.14.3

### fix

- fix: add completed tfc pending states [\#2398](https://github.com/hashicorp/terraform-cdk/pull/2398)
- fix: skip confirming on auto-apply enabled tfc workspaces [\#2397](https://github.com/hashicorp/terraform-cdk/pull/2397)
- fix(hcl2cdk): snapshot generated code instead of snapshotting that the function returns a promise [\#2392](https://github.com/hashicorp/terraform-cdk/pull/2392)
- fix: add `required_version` to json schema [\#2355](https://github.com/hashicorp/terraform-cdk/pull/2355)

### chore

- chore: add provider-integration tests conditionally for PRs and to releases [\#2371](https://github.com/hashicorp/terraform-cdk/pull/2371)
- chore: increase operations per run of stale workflow [\#2363](https://github.com/hashicorp/terraform-cdk/pull/2363)
- chore: update github workflow actions [\#2361](https://github.com/hashicorp/terraform-cdk/pull/2361)
- chore(docs): Add Example for Complex input variables [\#2309](https://github.com/hashicorp/terraform-cdk/pull/2309)
- chore: add Terraform `1.3.4` to Docker container [\#2285](https://github.com/hashicorp/terraform-cdk/pull/2285)

### feat

- feat(cli): prompt added in init - asks to use TFC when credentials are present [\#2386](https://github.com/hashicorp/terraform-cdk/pull/2386)
- feat(docs): document Token.nullValue() [\#2297](https://github.com/hashicorp/terraform-cdk/pull/2297)

## 0.14.2

**Breaking changes**

We split up our `cdktf-cli` package into `cdktf-cli` for the UI parts, utilizing `@cdktf/cli-core` for the functionality. If you previously relied on the internal `cdktf-cli/lib` entrypoint you should switch to `@cdktf/cli-core`. This was never an official API, but we want to mention it here in case it breaks for anyone.

### chore

- chore: skip hcl2cdk tests for now [\#2384](https://github.com/hashicorp/terraform-cdk/pull/2384)
- chore: Update Digital Team Files [\#2383](https://github.com/hashicorp/terraform-cdk/pull/2383)
- chore: move from pr target to pr [\#2381](https://github.com/hashicorp/terraform-cdk/pull/2381)
- chore: fix finalizing the Sentry release [\#2379](https://github.com/hashicorp/terraform-cdk/pull/2379)
- chore: update workflows for new workflow endpoint [\#2378](https://github.com/hashicorp/terraform-cdk/pull/2378)
- chore: disable python edge test [\#2369](https://github.com/hashicorp/terraform-cdk/pull/2369)
- chore: only trigger unit tests once [\#2362](https://github.com/hashicorp/terraform-cdk/pull/2362)
- chore: use secret [\#2358](https://github.com/hashicorp/terraform-cdk/pull/2358)
- chore: document go version [\#2351](https://github.com/hashicorp/terraform-cdk/pull/2351)
- chore: fix stale workflow [\#2343](https://github.com/hashicorp/terraform-cdk/pull/2343)
- chore: add build step to ci [\#2338](https://github.com/hashicorp/terraform-cdk/pull/2338)
- chore: add workflows to auto-close and lock stale issues and PRs [\#2335](https://github.com/hashicorp/terraform-cdk/pull/2335)
- chore: add expression paranthesis [\#2332](https://github.com/hashicorp/terraform-cdk/pull/2332)
- chore: dedupe concurrency prefix [\#2330](https://github.com/hashicorp/terraform-cdk/pull/2330)
- chore: npm-check-updates && yarn upgrade [\#2329](https://github.com/hashicorp/terraform-cdk/pull/2329)
- chore: improve release pipelines [\#2328](https://github.com/hashicorp/terraform-cdk/pull/2328)
- chore: add GH Action that labels PRs [\#2325](https://github.com/hashicorp/terraform-cdk/pull/2325)
- chore(docs): Update remote-backends.mdx [\#2324](https://github.com/hashicorp/terraform-cdk/pull/2324)
- chore: ensure we run all tests on dependency updates [\#2323](https://github.com/hashicorp/terraform-cdk/pull/2323)
- chore: re-add run url [\#2320](https://github.com/hashicorp/terraform-cdk/pull/2320)
- chore: limit concurrency on releases [\#2318](https://github.com/hashicorp/terraform-cdk/pull/2318)
- chore: fix sentry release script [\#2317](https://github.com/hashicorp/terraform-cdk/pull/2317)
- chore: fix typo [\#2316](https://github.com/hashicorp/terraform-cdk/pull/2316)
- chore: offboard checks from PRs to main [\#2315](https://github.com/hashicorp/terraform-cdk/pull/2315)
- chore(docs): prepare for code samples in multiple languages [\#2314](https://github.com/hashicorp/terraform-cdk/pull/2314)
- chore: run CI more selectively [\#2313](https://github.com/hashicorp/terraform-cdk/pull/2313)
- chore: make feature flag tests more resilient to provider updates [\#2312](https://github.com/hashicorp/terraform-cdk/pull/2312)
- chore: additional potential speedup experiments for hcl2cdk unit tests [\#2311](https://github.com/hashicorp/terraform-cdk/pull/2311)
- chore(tests): enable go provider add tests [\#2308](https://github.com/hashicorp/terraform-cdk/pull/2308)
- chore: run linting and prettier as part of CI [\#2304](https://github.com/hashicorp/terraform-cdk/pull/2304)
- chore(docs): translate hcl-interop examples to c# [\#2288](https://github.com/hashicorp/terraform-cdk/pull/2288)
- chore: add workflow to update our github actions [\#2283](https://github.com/hashicorp/terraform-cdk/pull/2283)
- chore(docs): translate functions examples to c# [\#2277](https://github.com/hashicorp/terraform-cdk/pull/2277)
- chore(docs): translate data-sources examples to c# [\#2276](https://github.com/hashicorp/terraform-cdk/pull/2276)
- chore(docs): translate aspects example to c# [\#2273](https://github.com/hashicorp/terraform-cdk/pull/2273)
- chore(docs): translate all examples to python [\#2186](https://github.com/hashicorp/terraform-cdk/pull/2186)
- chore(docs): Translate Documentation Snippets for Java [\#2183](https://github.com/hashicorp/terraform-cdk/pull/2183)
- chore: make info level log a debug level one [\#2502](https://github.com/hashicorp/terraform-cdk/pull/2502)

### feat

- feat(examples): python upcloud server [\#2366](https://github.com/hashicorp/terraform-cdk/pull/2366)

### fix

- fix: pin yargs types version [\#2364](https://github.com/hashicorp/terraform-cdk/pull/2364)
- fix: Transition to planned state after cost estimation and policy checks with TFC/TFE [\#2360](https://github.com/hashicorp/terraform-cdk/pull/2360)
- fix(cli): don't fail with UsageError when determining whether a provider is installed as a pre-built provider [\#2348](https://github.com/hashicorp/terraform-cdk/pull/2348)
- fix: scoped packages need a publish config to be published to npm [\#2347](https://github.com/hashicorp/terraform-cdk/pull/2347)
- fix: scoped packages need a publish config to be published to npm [\#2346](https://github.com/hashicorp/terraform-cdk/pull/2346)
- fix(docs): fix header indentation causing no page contents sidebar for this page [\#2299](https://github.com/hashicorp/terraform-cdk/pull/2299)
- fix(hcl2json): don't overwrite crypto if it's set already [\#2282](https://github.com/hashicorp/terraform-cdk/pull/2282)
- fix: Graceful failures when using `cdktf` with non-admin tokens [\#2258](https://github.com/hashicorp/terraform-cdk/pull/2258)
- fix: Prevent any release jobs from triggering if no release is required [\#2158](https://github.com/hashicorp/terraform-cdk/pull/2158)

### refactor

- refactor(cli): parse json according to schema [\#2286](https://github.com/hashicorp/terraform-cdk/pull/2286)
- refactor: extract asset and constructs example into separate files [\#2275](https://github.com/hashicorp/terraform-cdk/pull/2275)
- refactor(cli): move cli library into seperate package [\#2253](https://github.com/hashicorp/terraform-cdk/pull/2253)

## 0.14.1

A broken import that only appeared in the bundled `cdktf-cli` that we publish broke the `0.14.0` release. This patch release fixes this.

### fix

- fix(provider-generator): fix cross package import which breaks the cdktf-cli release bundle [\#2302](https://github.com/hashicorp/terraform-cdk/pull/2302)

### chore

- chore: document authoring cdktf constructs [\#2287](https://github.com/hashicorp/terraform-cdk/pull/2287)

## 0.14.0

**Breaking changes**
Back in October, we [announced significant performance improvements with CDKTF version 0.13](https://www.hashicorp.com/blog/cdk-for-terraform-0-13-significantly-improves-performance). These improvements required breaking changes for which we provided backward-compatible provider bindings in version 0.13. As announced, the 0.12 (non-namespaced) provider bindings will no longer work starting with CDKTF 0.14. Refer to the [upgrade guide for 0.13](https://cdktn.io/docs/release/upgrade-guide-v0-13) to learn how to update your imports for these changes.

### feat

- feat(cli): add provider upgrade command [\#2202](https://github.com/hashicorp/terraform-cdk/pull/2202)
- feat(cli): Add option to select providers to add with init [\#2184](https://github.com/hashicorp/terraform-cdk/pull/2184)
- feat(cli): only re-generate provider bindings on get if necessary [\#2266](https://github.com/hashicorp/terraform-cdk/pull/2266)
- feat(lib): expose operators on their own API class [\#2292](https://github.com/hashicorp/terraform-cdk/pull/2292)
- feat(lib): Introduce `Token.nullValue()` that allows to pass null to Terraform configurations in languages other than TypeScript [\#2284](https://github.com/hashicorp/terraform-cdk/pull/2284)
- feat(cli): Automatically Update Locked Providers [\#2020](https://github.com/hashicorp/terraform-cdk/pull/2020)
- feat(lib): Added testing matchers for Providers [\#2154](https://github.com/hashicorp/terraform-cdk/pull/2154)
- feat(lib): adds failed process output to test matcher APIs #1953 [\#2196](https://github.com/hashicorp/terraform-cdk/pull/2196)

### fix

- fix(cli): do not check for version when DISABLE_VERSION_CHECK [\#2257](https://github.com/hashicorp/terraform-cdk/pull/2257)
- fix(docs): fix module code example [\#2256](https://github.com/hashicorp/terraform-cdk/pull/2256)
- fix(docs): fix links to pre-built provider repositories [\#2264](https://github.com/hashicorp/terraform-cdk/pull/2264)
- fix(docs): fix a couple of typos in stacks.mdx [\#2269](https://github.com/hashicorp/terraform-cdk/pull/2269)
- fix(examples): fix CI for Python examples [\#2291](https://github.com/hashicorp/terraform-cdk/pull/2291)
- fix: set global flag to be able to start search for code blocks at an index [\#2274](https://github.com/hashicorp/terraform-cdk/pull/2274)

### chore

- chore(docs): Add CDK for Terraform to page titles [\#2278](https://github.com/hashicorp/terraform-cdk/pull/2278)
- chore: document Python hash error in local development [\#2272](https://github.com/hashicorp/terraform-cdk/pull/2272)
- chore: document JSII debug flags in contribution guide [\#2271](https://github.com/hashicorp/terraform-cdk/pull/2271)
- chore: update LICENSE [\#2268](https://github.com/hashicorp/terraform-cdk/pull/2268)
- chore(cli): Prevent minification when watching cdktf-cli [\#2262](https://github.com/hashicorp/terraform-cdk/pull/2262)
- chore(lib): Add deprecation notices to backends that were deprecated in Terraform v1.2.3 and removed in TF 1.3 [\#2261](https://github.com/hashicorp/terraform-cdk/pull/2261)
- chore: adding mgarrell777 to docs codeowners to be notified for docs changes [\#2259](https://github.com/hashicorp/terraform-cdk/pull/2259)
- chore: add ecs-microservices example [\#2252](https://github.com/hashicorp/terraform-cdk/pull/2252)
- chore: sync version and changelog from the 0.13.3 backported release [\#2251](https://github.com/hashicorp/terraform-cdk/pull/2251)
- chore: install pre-built provider with exact version [\#2249](https://github.com/hashicorp/terraform-cdk/pull/2249)
- chore: cache examples and terraform plugins [\#2213](https://github.com/hashicorp/terraform-cdk/pull/2213)

## 0.13.3

### fix

- fix: Redact authorization header when error logging from TFC/TFE [\#2241](https://github.com/hashicorp/terraform-cdk/pull/2241)

## 0.13.2

### fix

- fix(provider-generator): don't require arrays wrapping variable / output declarations [\#2199](https://github.com/hashicorp/terraform-cdk/pull/2199)
- fix(cli): Use 'id' as argument name for all templates [\#2119](https://github.com/hashicorp/terraform-cdk/pull/2119)
- fix(cli): use a custom user-agent when talking to TFC [\#2210](https://github.com/hashicorp/terraform-cdk/pull/2210)
- fix(cli): Ignore local obj/ dir in C# template [\#2217](https://github.com/hashicorp/terraform-cdk/pull/2217)
- fix(deps): Use apt instead of yum, since base image is debian based now [\#2216](https://github.com/hashicorp/terraform-cdk/pull/2216)
- fix: correctly denote all of our redirects as temporary because they might change [\#2218](https://github.com/hashicorp/terraform-cdk/pull/2218)

### chore

- chore: Update Go to version 1.18 on windows workflows [\#2219](https://github.com/hashicorp/terraform-cdk/pull/2219)
- chore: Update Digital Team Files [\#2203](https://github.com/hashicorp/terraform-cdk/pull/2203)
- chore(cli): change url to pre-built providers to one we control [\#2181](https://github.com/hashicorp/terraform-cdk/pull/2181)
- chore(cli): Move things to src/ folder [\#2130](https://github.com/hashicorp/terraform-cdk/pull/2130)
- chore(deps): Update docker image to use new jsii/superchain tag [\#2214](https://github.com/hashicorp/terraform-cdk/pull/2214)
- chore(docs): rewrite internal redirects [\#2204](https://github.com/hashicorp/terraform-cdk/pull/2204)

### feat

- feat: add CODEOWNERS file for automatic PR review assignment [\#2212](https://github.com/hashicorp/terraform-cdk/pull/2212)

## 0.13.1

### feat

- feat(cli): Add support for terraform's parallelism flag [\#2107](https://github.com/hashicorp/terraform-cdk/pull/2107)
- feat: add redirect link to pre-built providers json file [\#2180](https://github.com/hashicorp/terraform-cdk/pull/2180)
- feat(cli): link to troubleshooting page for error [\#2192](https://github.com/hashicorp/terraform-cdk/pull/2192)

### fix

- fix(provider-generator): change Static resource class to StaticResource as their namespace 'static' is not valid in TypeScript re-exports [\#2168](https://github.com/hashicorp/terraform-cdk/pull/2168)
- fix(cli): dont wrap list terminal output [\#2188](https://github.com/hashicorp/terraform-cdk/pull/2188)
- fix(cli): handle missing package versions for non-npm packages [\#2177](https://github.com/hashicorp/terraform-cdk/pull/2177)
- fix(docs): Fix upgrade guide imports for Python [\#2171](https://github.com/hashicorp/terraform-cdk/pull/2171)
- fix(docs): update old config key [\#2195](https://github.com/hashicorp/terraform-cdk/pull/2195)

### chore

- chore: Update link to blogpost [\#2176](https://github.com/hashicorp/terraform-cdk/pull/2176)

## 0.13.0

**Breaking Changes**
Abbreviated version below, for a guide see [Upgrade Guide for 0.13](https://www.terraform.io/cdktf/release/upgrade-guide-v0-13).

0.13 includes performance improvements to generated providers. Instead of exporting a flat list of exports including all supported resources and data sources, we now export each construct and it's associated structures in their own namespace. Due to this, the way you import constructs from your CDKTF application will change. For more information regarding this release, and some of the reasonings behind the changes, please check out the [version 0.13 release post](https://cdk.tf/0.13).

#### Typescript

```typescript
// Before version 0.13
import { Container, Image, DockerProvider } from "@cdktf/provider-docker";

// Version 0.13
import { Image } from "@cdktf/provider-docker/lib/image";
import { DockerProvider } from "@cdktf/provider-docker/lib/provider";
import { Container } from "@cdktf/provider-docker/lib/container";
```

#### Python

```python
# Before version 0.13
from cdktf_cdktf_provider_kubernetes.kubernetes import Namespace, Service, Deployment, KubernetesProvider

# Version 0.13
from cdktf_cdktf_provider_kubernetes.kubernetes.provider import KubernetesProvider
from cdktf_cdktf_provider_kubernetes.kubernetes.namespace import Namespace
from cdktf_cdktf_provider_kubernetes.kubernetes.deployment import Deployment
from cdktf_cdktf_provider_kubernetes.kubernetes.service import Service
```

#### Go

> **Note:** For Go projects, another important thing to note is that we've also moved our pre-built providers to the `cdktf` Github Organization. You can find more about that change [here](https://github.com/hashicorp/terraform-cdk/issues/2146).

```go
// Before version 0.13
import (
  "github.com/cdktf/cdktf-provider-azurerm-go/azurerm"
)

// Version 0.13
import (
  azurermprovider "github.com/cdktf/cdktf-provider-azurerm-go/azurerm/provider"
  "github.com/cdktf/cdktf-provider-azurerm-go/azurerm/networkinterface"
)
```

#### Java

```java
// Before version 0.13
import com.hashicorp.cdktf.providers.google.ComputeInstance;
import com.hashicorp.cdktf.providers.google.GoogleProvider;

// Version 0.13
import com.hashicorp.cdktf.providers.google.compute_instance.ComputeInstance;
import com.hashicorp.cdktf.providers.google.provider.GoogleProvider;
```

#### C\#

```csharp
// Before version 0.13
using azurerm;

// Version 0.13
using azurerm.Provider;
using azurerm.VirtualNetwork;
```

### feat

- feat(provider-generator): namespace every resource / data source / provider [\#2087](https://github.com/hashicorp/terraform-cdk/pull/2087)
- feat(provider-generator): Move generated files into their own directories [\#2153](https://github.com/hashicorp/terraform-cdk/pull/2153)

### fix

- fix(docs): Fix Aspects example [\#2152](https://github.com/hashicorp/terraform-cdk/pull/2152)

### chore

- chore: update documentation for version 0.13 release [\#2156](https://github.com/hashicorp/terraform-cdk/pull/2156)
- chore: Upgrade guide for 0.13 [\#2155](https://github.com/hashicorp/terraform-cdk/pull/2155)
- chore: Add version 0.13 upgrade guide to releases page [\#2161](https://github.com/hashicorp/terraform-cdk/pull/2161)
- chore: Add redirect to incoming github issue [\#2159](https://github.com/hashicorp/terraform-cdk/pull/2159)

## 0.12.3

**Breaking Changes**

A very minor change in the UX of the `cdktf get` command now generates the provider bindings for all languages (except TypeScript) in parallel. This speeds up the process in general, but on devices with limited memory it could lead to Out of Memory errors. If this happens you can limit the parallelism by providing the parallelism flag: `cdktf get --parallelism=1`.

### fix

- fix(provider-generator): Add special case in case resource is named 'object' [\#2138](https://github.com/hashicorp/terraform-cdk/pull/2138)
- fix(docs): Fix two small bugs in the code causing it to not compile [\#2128](https://github.com/hashicorp/terraform-cdk/pull/2128)
- fix(lib): Add missing config options for AzurermBackend [\#2127](https://github.com/hashicorp/terraform-cdk/pull/2127)
- fix(cli): Update require package in template [\#2118](https://github.com/hashicorp/terraform-cdk/pull/2118)
- fix: Change url of `pipenv` in log [\#2117](https://github.com/hashicorp/terraform-cdk/pull/2117)
- fix(cli): support using remote execution in Terraform Cloud with up to 500 MB (instead of 10MB) [\#2108](https://github.com/hashicorp/terraform-cdk/pull/2108)
- fix(docs): remove empty code block [\#2102](https://github.com/hashicorp/terraform-cdk/pull/2102)
- fix: update constructs and go runtime versions [\#2096](https://github.com/hashicorp/terraform-cdk/pull/2096)
- fix(cli): add sentry DSN in build process [\#2085](https://github.com/hashicorp/terraform-cdk/pull/2085)
- fix(docs): fix wrong command mentioned in TFC docs [\#2083](https://github.com/hashicorp/terraform-cdk/pull/2083)
- fix: let create changelog script use commit hashes from PRs instead of finding merge commit messages that may not always exist [\#2068](https://github.com/hashicorp/terraform-cdk/pull/2068)

### feat

- feat(cli): include language used in cdktf init telemetry event [\#2123](https://github.com/hashicorp/terraform-cdk/pull/2123)
- feat(cli): support generating provider bindings in parallel [\#2111](https://github.com/hashicorp/terraform-cdk/pull/2111)

### chore

- chore(cli): Use the npm package's repository field for generating go package name [\#2145](https://github.com/hashicorp/terraform-cdk/pull/2145)
- chore: npm-check-updates && yarn upgrade [\#2142](https://github.com/hashicorp/terraform-cdk/pull/2142)
- chore: split up unit tests per package [\#2122](https://github.com/hashicorp/terraform-cdk/pull/2122)
- chore: Update diagram with new provider count [\#2104](https://github.com/hashicorp/terraform-cdk/pull/2104)
- chore: change YT link to cut version [\#2103](https://github.com/hashicorp/terraform-cdk/pull/2103)
- chore(cli): Don't trim output for unstructured logs [\#2100](https://github.com/hashicorp/terraform-cdk/pull/2100)
- chore: only run expensive tasks on source code changes [\#2099](https://github.com/hashicorp/terraform-cdk/pull/2099)
- chore: Support building with Go 1.19 [\#2098](https://github.com/hashicorp/terraform-cdk/pull/2098)
- chore: fix go azure example [\#2092](https://github.com/hashicorp/terraform-cdk/pull/2092)
- chore: fix the project board TS errors [\#2091](https://github.com/hashicorp/terraform-cdk/pull/2091)
- chore: npm-check-updates && yarn upgrade [\#2090](https://github.com/hashicorp/terraform-cdk/pull/2090)
- chore: npm-check-updates && yarn upgrade [\#2077](https://github.com/hashicorp/terraform-cdk/pull/2077)
- chore(examples): clean up examples [\#2069](https://github.com/hashicorp/terraform-cdk/pull/2069)
- chore(docs): Check whether links work :) [\#2063](https://github.com/hashicorp/terraform-cdk/pull/2063)
- chore: ensure we have license header [\#1960](https://github.com/hashicorp/terraform-cdk/pull/1960)
- chore: measure and print memory consumption of build and synth steps for examples in CI [\#2060](https://github.com/hashicorp/terraform-cdk/pull/2060)
- chore: start running tests against TF 1.2.8 and drop running against 1.0.7 [\#2058](https://github.com/hashicorp/terraform-cdk/pull/2058)

## 0.12.2

**Breaking Changes**

A very minor change in the interface names for provisioners occured [to support them in JSII languages](https://github.com/hashicorp/terraform-cdk/pull/2042), renaming the following interfaces:

- `ISSHProvisionerConnection` to `SSHProvisionerConnection`
- `IWinrmProvisionerConnection` to `WinrmProvisionerConnection`
- `IFileProvisioner` to `FileProvisioner`
- `ILocalExecProvisioner` to `LocalExecProvisioner`
- `IRemoteExecProvisioner` to `RemoteExecProvisioner`

Another very minor change is that we now use the `CloudBackend` by default when running cdktf init. This requires Terraform >=1.1, therefore an error is thrown on `cdktf init` if you want to use Terraform Cloud and are on an older version. Already existing projects are not affected and you can use `cdktf init --local` and configure the `RemoteBackend` if you need to use an older version.

### feat

- feat(cli): throw an error if a user tries to create a new project with TFC on an old TF version [\#2062](https://github.com/hashicorp/terraform-cdk/pull/2062)
- feat: install time tool in Docker container to be able to use it for memory consumption tracking in tests [\#2059](https://github.com/hashicorp/terraform-cdk/pull/2059)
- feat: add Go port of TypeScript Google CloudRun example [\#2035](https://github.com/hashicorp/terraform-cdk/pull/2035)
- feat(lib): add support for cloud backend [\#1924](https://github.com/hashicorp/terraform-cdk/pull/1924)

### fix

- fix(provider-generator): use terraform get instead of init to download modules [\#2057](https://github.com/hashicorp/terraform-cdk/pull/2057)
- fix(lib): Add missing config options for S3Backend: skipRegionValidation, assumeRolePolicyArns, assumeRoleTags, and assumeRoleTransitiveTagKeys [\#2050](https://github.com/hashicorp/terraform-cdk/pull/2050)
- fix: support provisioners in JSII languages [\#2042](https://github.com/hashicorp/terraform-cdk/pull/2042)
- fix(hcl2json): add fs-extra to dependencies [\#2040](https://github.com/hashicorp/terraform-cdk/pull/2040)
- fix(lib): Improve error message when provider constructs are missing [\#2039](https://github.com/hashicorp/terraform-cdk/pull/2039)
- fix(cli): Make provider add command case insensitive for provider names [\#2038](https://github.com/hashicorp/terraform-cdk/pull/2038)
- fix(cli): run a speculative plan on diff [\#2033](https://github.com/hashicorp/terraform-cdk/pull/2033)

### chore

- chore(cli): remove red and magenta from colors for stack names [\#2064](https://github.com/hashicorp/terraform-cdk/pull/2064)
- chore: add link to hybrid module talk [\#2054](https://github.com/hashicorp/terraform-cdk/pull/2054)
- chore: make Terraform 1.2.8 available in Docker image [\#2051](https://github.com/hashicorp/terraform-cdk/pull/2051)
- chore: document updating the API documentation [\#2046](https://github.com/hashicorp/terraform-cdk/pull/2046)
- chore(docs): Remove positional language + fix style nits [\#2045](https://github.com/hashicorp/terraform-cdk/pull/2045)
- chore(lib): deprecate Resource in favor of Construct [\#2044](https://github.com/hashicorp/terraform-cdk/pull/2044)
- chore: update links in our youtube playlist examples [\#2043](https://github.com/hashicorp/terraform-cdk/pull/2043)
- chore: npm-check-updates && yarn upgrade [\#2025](https://github.com/hashicorp/terraform-cdk/pull/2025)
- chore: translate parts of the documentation [\#2011](https://github.com/hashicorp/terraform-cdk/pull/2011)

### refactor

- refactor: port example script to JS [\#2047](https://github.com/hashicorp/terraform-cdk/pull/2047)

## 0.12.1

### fix

- fix(cli): add major versions greater 1 to package name when installing pre-built providers for go [\#2002](https://github.com/hashicorp/terraform-cdk/pull/2002)
- fix(cli): Wait for other stacks to complete if one of them failed [\#1987](https://github.com/hashicorp/terraform-cdk/pull/1987)
- fix(cli): fix version detection for Java being a bit too optimistic about the package name [\#1995](https://github.com/hashicorp/terraform-cdk/pull/1995)
- fix(cli): Improve wording around starting from an existing Terraform project [\#1985](https://github.com/hashicorp/terraform-cdk/pull/1985)
- fix(tests): force local as Go now has pre-built providers [\#2005](https://github.com/hashicorp/terraform-cdk/pull/2005)
- fix(tests): as predicted, the test needs to be skipped for a bit of time [\#2004](https://github.com/hashicorp/terraform-cdk/pull/2004)
- fix(docs): fix aspects example not being valid TypeScript [\#1986](https://github.com/hashicorp/terraform-cdk/pull/1986)
- fix(docs): fix links by removing all links to the providers-and-resources page that does not exist anymore [\#2010](https://github.com/hashicorp/terraform-cdk/pull/2010)
- fix: don't lock state in tests [\#1990](https://github.com/hashicorp/terraform-cdk/pull/1990)
- fix: don't overwrite all `NODE_OPTIONS` [\#2009](https://github.com/hashicorp/terraform-cdk/pull/2009)

### chore

- chore: add vercel config for cdk.tf redirects page [\#2016](https://github.com/hashicorp/terraform-cdk/pull/2016)
- chore: add notes for how to clean the local dotnet cache [\#2022](https://github.com/hashicorp/terraform-cdk/pull/2022)
- chore: add issue template for filing bugs with a pre-built providers label [\#1983](https://github.com/hashicorp/terraform-cdk/pull/1983)
- chore: npm-check-updates && yarn upgrade [\#1984](https://github.com/hashicorp/terraform-cdk/pull/1984)
- chore: npm-check-updates && yarn upgrade [\#2007](https://github.com/hashicorp/terraform-cdk/pull/2007)

## 0.12.0

**Breaking Changes**

### `cdktf get` exits with 0 exit code when no provider / module specifications are found in the `cdktf.json`

Previously we would throw an error and exit with 1 if there were no provider or module specifications in the `cdktf.json` file. This can be inconvenient if `cdktf get` is part of a workflow.

### `Fn.merge` is split into `Fn.mergeLists` and `Fn.mergeMaps`

The Terraform `merge` function can merge both lists and maps, but this can cause [issues](https://github.com/hashicorp/terraform-cdk/issues/1653) when using the result in a typed language. Therefore we split it into `Fn.mergeLists` and `Fn.mergeMaps`, this means you need to change your cdktf programs code.

### Simplified interfaces of recursive attributes

The generated provider bindings are based on the Terraform schema which does not support recursion and hence uses a large, explicit structure instead. Previously this resulted in long names such as e.g. `Wafv2WebAclRuleStatementAndStatementStatementOrStatementStatementLabelMatchStatement`. In 0.12 we implemented a first rough detection for this underlying recursion which drastically reduced the amount of generated interfaces as they now are converted to recursive data structures themselves.
If you are currently using those types e.g. in a language like Java, you will need to change them to the new shorter names.

### feat

- feat(lib): Introduce Iterator and `for_each` to implement apply time iteration [\#1830](https://github.com/hashicorp/terraform-cdk/pull/1830)
- feat(lib): Introduce TerraformDynamicBlock to enable iterator usage on blocks [\#1882](https://github.com/hashicorp/terraform-cdk/pull/1882)
- feat(cli): support refresh only option for diff and deploy [\#1851](https://github.com/hashicorp/terraform-cdk/pull/1851)
- feat(docs): Add iterator docs page [\#1840](https://github.com/hashicorp/terraform-cdk/pull/1840)
- feat(docs): document FORCE_COLOR env var that allows disabling colored output [\#1917](https://github.com/hashicorp/terraform-cdk/pull/1917)
- feat(cli): plug provider add command in help printed after initializing a new cdktf project [\#1833](https://github.com/hashicorp/terraform-cdk/pull/1833)
- feat(lib): exposed testing matchers for other languages properly [\#1935](https://github.com/hashicorp/terraform-cdk/pull/1935)

### fix

- fix: Allow "all" as ignoreChanges lifecycle value [\#1848](https://github.com/hashicorp/terraform-cdk/pull/1848)
- fix: Fixed naming collision between resources of different providers [\#1870](https://github.com/hashicorp/terraform-cdk/pull/1870)
- fix: Small fix to the CONTRIBUTING.md [\#1887](https://github.com/hashicorp/terraform-cdk/pull/1887)
- fix(cli): increase default max memory for node process when running app command for synth [\#1915](https://github.com/hashicorp/terraform-cdk/pull/1915)
- fix(provider-generator): Meta arguments available for generated modules [\#1880](https://github.com/hashicorp/terraform-cdk/pull/1880)
- fix(provider-generator): replace dashes with underscores in module names for Go when generating bindings for Terraform modules [\#1928](https://github.com/hashicorp/terraform-cdk/pull/1928)
- fix(hcl2json): bundle wasm_exec used for building Go instead of looking for it at runtime [\#1954](https://github.com/hashicorp/terraform-cdk/pull/1954)
- fix(hcl2cdk): use the same attribute renaming function as in the provider generation [\#1842](https://github.com/hashicorp/terraform-cdk/pull/1842)
- fix(hcl2cdk): maps should not be wrapped in arrays [\#1838](https://github.com/hashicorp/terraform-cdk/pull/1838)

### chore

- chore: document CI flag [\#1888](https://github.com/hashicorp/terraform-cdk/pull/1888)
- chore: modernize example output [\#1914](https://github.com/hashicorp/terraform-cdk/pull/1914)
- chore: pin provider version [\#1896](https://github.com/hashicorp/terraform-cdk/pull/1896)
- chore: update prerequisites [\#1894](https://github.com/hashicorp/terraform-cdk/pull/1894)
- chore(tests): Re-enable Windows Provider Add C# Test [\#1879](https://github.com/hashicorp/terraform-cdk/pull/1879)
- chore: add tfe test as pre-step to releasing [\#1872](https://github.com/hashicorp/terraform-cdk/pull/1872)
- chore: split provider tests into one test per provider [\#1862](https://github.com/hashicorp/terraform-cdk/pull/1862)
- chore: reuse integration test definition for releases [\#1859](https://github.com/hashicorp/terraform-cdk/pull/1859)
- chore: fix broken link in readme [\#1845](https://github.com/hashicorp/terraform-cdk/pull/1845)
- chore: npm-check-updates && yarn upgrade [\#1706](https://github.com/hashicorp/terraform-cdk/pull/1706)

## 0.11.2

### feat

- feat(cli): support custom Terraform Enterprise instances [\#1857](https://github.com/hashicorp/terraform-cdk/pull/1857)
- feat(hcl2json): expose hcl expression parser [\#1794](https://github.com/hashicorp/terraform-cdk/pull/1794)

### chore

- chore: synthesize all boolean as iresolvable tests [\#1849](https://github.com/hashicorp/terraform-cdk/pull/1849)
- chore(docs): Fix Environment Variables and Best Practices [\#1839](https://github.com/hashicorp/terraform-cdk/pull/1839)

## 0.11.1

### fix

- fix(cli): Fix package version check on Windows [\#1831](https://github.com/hashicorp/terraform-cdk/pull/1831)
- fix(docs): fix code blocks in "create and deploy" documentation [\#1826](https://github.com/hashicorp/terraform-cdk/pull/1826)
- fix(release): update changelog [\#1824](https://github.com/hashicorp/terraform-cdk/pull/1824)

### chore

- chore(cli): filter usage errors from error reporting [\#1828](https://github.com/hashicorp/terraform-cdk/pull/1828)
- chore: document debug command [\#1812](https://github.com/hashicorp/terraform-cdk/pull/1812)
- chore: add best practice page [\#1790](https://github.com/hashicorp/terraform-cdk/pull/1790)

## 0.11.0

**Breaking Changes**

Abbreviated version below, for a guide see [Upgrade Guide for 0.11](./docs/upgrade-guide/upgrading-to-0.11.md)

### `TF_VAR_` prefixed environment variables can no longer be accessed at synth time

These environment variables will now be filtered out in the synth phase since they are only intended to be used during diff (plan) and deploy (apply) phases to supply values for [`TerraformVariable`s](https://www.terraform.io/cdktf/concepts/variables-and-outputs#input-variables). This inhibits accidentally inlining those values into the generated `cdk.tf.json` config.

### Environment variable and CLI option changes

- `DEBUG` is replaced by setting `CDKTF_LOG_LEVEL=debug`, setting the `CDKTF_LOG_LEVEL` to debug will now also behave like `DEBUG=1` and include logs from the provider generation
- `CDKTF_DISABLE_LOGGING=false` is replaced by setting `CDKTF_LOG_FILE_DIRECTORY=/path/to/logs/directory`. If left empty no logs will be written.
- `--disable-logging` was removed, instead use the environment variable `CDKTF_LOG_LEVEL=off`
- `DISABLE_VERSION_CHECK`, `CDKTF_DISABLE_PLUGIN_CACHE_ENV` need to be set to `true` or `1`, before anything worked.

### Stack ids can no longer contain whitespaces

A `TerraformStack` may no longer contain whitespace characters, since we rely on paths being whitespace free. If you have a stack with an id containing a whitespace, please replace it with a hyphen. If the stack was already deployed with the default `LocalBackend` you might need to rename your statefile to match the new stack id.

### Computed Map References are referenced through getter

For computed maps, the reference is now through a getter.

To access `{ property = "value" }`, instead of `resource.mapAttribute("property")` you can now use `resource.mapAttribute.lookup("property")`.

### Use ComplexLists and ComplexMaps for complex assignable properties [#1725](https://github.com/hashicorp/terraform-cdk/pull/1725)

Assignable properties of the form `Object[]` or `{ [key: string]: Object }` no longer have setters; they instead have `putX` methods. The getter return type is also changed to be a derivative of either `ComplexList` or `ComplexMap`.

### fix

- fix(docs): Make sure code example works [\#1807](https://github.com/hashicorp/terraform-cdk/pull/1807)
- fix(lib): Delay complex object fqn so that override id can still be used [\#1793](https://github.com/hashicorp/terraform-cdk/pull/1793)
- fix(provider-generator): strictly adhere to the provider schema [\#1792](https://github.com/hashicorp/terraform-cdk/pull/1792)
- fix: Avoid unstable fqn for TerraformElements [\#1779](https://github.com/hashicorp/terraform-cdk/pull/1779)
- fix(cli): Respect CDKTF_HOME environment variable for checkpoint telemetry [\#1778](https://github.com/hashicorp/terraform-cdk/pull/1778)
- fix(docs): remove outdated docs from the previous watch implementation [\#1768](https://github.com/hashicorp/terraform-cdk/pull/1768)
- fix(cli): throw an error if a stack contains a whitespace [\#1750](https://github.com/hashicorp/terraform-cdk/pull/1750)

### feat

- feat(lib): add docstrings to gcs/http/local backend resources [\#1803](https://github.com/hashicorp/terraform-cdk/pull/1803)
- feat(lib): add a warning about id fields [\#1802](https://github.com/hashicorp/terraform-cdk/pull/1802)
- feat(docs): add guidance around secrets and warn that those values might be inlined in the generated Terraform config [\#1801](https://github.com/hashicorp/terraform-cdk/pull/1801)
- feat(lib): add docstrings to cos/etcd/etcdv3 backend resources [\#1783](https://github.com/hashicorp/terraform-cdk/pull/1783)
- feat(lib): add docstrings to artifactory/azurerm/consul backend resources [\#1781](https://github.com/hashicorp/terraform-cdk/pull/1781)
- feat(lib): add docstrings to S3 backend resource [\#1780](https://github.com/hashicorp/terraform-cdk/pull/1780)
- feat(release): support running releases on backport-release branches besides only on main [\#1770](https://github.com/hashicorp/terraform-cdk/pull/1770)
- feat(cli): add cdktf provider add command [\#1761](https://github.com/hashicorp/terraform-cdk/pull/1761)
- feat(provider-generator): Use `ComplexList` for any complex list [\#1725](https://github.com/hashicorp/terraform-cdk/pull/1725)

### test

- test(lib): ensure list mapper does not fail when passed IResolvables [\#1791](https://github.com/hashicorp/terraform-cdk/pull/1791)

### chore

- chore: group needs to be prefixed per type [\#1813](https://github.com/hashicorp/terraform-cdk/pull/1813)
- chore: limit CI concurrency to the latest pushed commits [\#1810](https://github.com/hashicorp/terraform-cdk/pull/1810)
- chore(cli): add sentry error reporting [\#1809](https://github.com/hashicorp/terraform-cdk/pull/1809)
- chore: document computed map reference documentation [\#1775](https://github.com/hashicorp/terraform-cdk/pull/1775)
- chore(release): Update changelog to contain backported release for 0.10.4 [\#1773](https://github.com/hashicorp/terraform-cdk/pull/1773)
- chore(docs): document how to debug cdktf programs [\#1758](https://github.com/hashicorp/terraform-cdk/pull/1758)

## 0.10.4

### fix

- fix(cli): Stop pinning jest in TS init template [\#1769](https://github.com/hashicorp/terraform-cdk/pull/1769)

## 0.10.3

### feat

- feat(provider-generator): emit a versions.json file to the output directory, containing the used provider versions [\#1749](https://github.com/hashicorp/terraform-cdk/pull/1749)
- feat(cli): debug command [\#1731](https://github.com/hashicorp/terraform-cdk/pull/1731)

### chore

- chore(cli): add environment variable to disable version checks [\#1757](https://github.com/hashicorp/terraform-cdk/pull/1757)
- chore: drop Terraform v0.15.7 from Docker image and replace with v1.1.9 for running tests [\#1747](https://github.com/hashicorp/terraform-cdk/pull/1747)
- chore: add Terraform v1.1.9 to Docker image [\#1743](https://github.com/hashicorp/terraform-cdk/pull/1743)
- chore(docs): update env var usage [\#1693](https://github.com/hashicorp/terraform-cdk/pull/1693)

### fix

- fix(lib): Add new optional AWS route attributes [\#1755](https://github.com/hashicorp/terraform-cdk/pull/1755)
- fix(cli): handle version check more defensively [\#1753](https://github.com/hashicorp/terraform-cdk/pull/1753)
- fix(cli): we should not send wait for approval if a stop has been issued [\#1740](https://github.com/hashicorp/terraform-cdk/pull/1740)
- fix(cli): Fix indentation of RemoteBackend in CSharp and Java template [\#1733](https://github.com/hashicorp/terraform-cdk/pull/1733)
- fix(cli): fix templates to properly indent cdktf.json and add RemoteBackend in TS template [\#1732](https://github.com/hashicorp/terraform-cdk/pull/1732)

## 0.10.2

### fix

- fix(tests): pin awscc version [\#1727](https://github.com/hashicorp/terraform-cdk/pull/1727)
- fix(cli): return non-zero exit code in case of error when using cdktf diff [\#1726](https://github.com/hashicorp/terraform-cdk/pull/1726)
- fix(cli): allow init command to run in a directory containing a README.md [\#1722](https://github.com/hashicorp/terraform-cdk/pull/1722)
- fix(provider-generator): Include "arn" when assignable [\#1716](https://github.com/hashicorp/terraform-cdk/pull/1716)
- fix(hcl2cdk): detect list extensions in strings and wrap them in an array [\#1707](https://github.com/hashicorp/terraform-cdk/pull/1707)
- fix(lib): override values containing intrinsic tokens caused an infinite loop [\#1702](https://github.com/hashicorp/terraform-cdk/pull/1702)
- fix(lib): contextualize error messages in terraform functions [\#1699](https://github.com/hashicorp/terraform-cdk/pull/1699)
- fix(cli): fix path for `.terraform` directory [\#1694](https://github.com/hashicorp/terraform-cdk/pull/1694)
- fix(cli): improve cli error handling [\#1687](https://github.com/hashicorp/terraform-cdk/pull/1687)

### chore

- chore: align versions to an unpublished version [\#1718](https://github.com/hashicorp/terraform-cdk/pull/1718)
- chore(docs): update convert docs [\#1701](https://github.com/hashicorp/terraform-cdk/pull/1701)
- chore(docs): update aspect docs [\#1690](https://github.com/hashicorp/terraform-cdk/pull/1690)
- chore: npm-check-updates && yarn upgrade [\#1683](https://github.com/hashicorp/terraform-cdk/pull/1683)

### test

- test(hcl2cdk): add test case for property renaming [\#1709](https://github.com/hashicorp/terraform-cdk/pull/1709)

### feat

- feat(cli): warn users about misaligned CLI and library versions [\#1700](https://github.com/hashicorp/terraform-cdk/pull/1700)
- feat(lib): improve error messages around misused list mutation [\#1691](https://github.com/hashicorp/terraform-cdk/pull/1691)

## 0.10.1

### fix

- fix(cli): fix convert single blocks as array bug [\#1680](https://github.com/hashicorp/terraform-cdk/pull/1680)
- fix(cli): Only print error that's thrown [\#1678](https://github.com/hashicorp/terraform-cdk/pull/1678)

### refactor

- refactor(tests): move from table driven tests to functional way [\#1679](https://github.com/hashicorp/terraform-cdk/pull/1679)
- refactor(cli): remove xstate as state machine [\#1670](https://github.com/hashicorp/terraform-cdk/pull/1670)

### chore

- chore(docs): update project maturity statement [\#1676](https://github.com/hashicorp/terraform-cdk/pull/1676)
- chore(docs): add sidebar link [\#1674](https://github.com/hashicorp/terraform-cdk/pull/1674)
- chore: add extra column for PRs outside our main repo [\#1673](https://github.com/hashicorp/terraform-cdk/pull/1673)

### feat

- feat(cli): support HTTP_PROXY for Terraform Cloud [\#1507](https://github.com/hashicorp/terraform-cdk/pull/1507)

## 0.10.0

**Breaking Changes**

### Remove `cdktf synth --json` Option [#1640](https://github.com/hashicorp/terraform-cdk/pull/1640)

If you are using `cdktf synth --json <stack-name>` to get the synthesized JSON configuration for your Stack, you will now need to run `cdktf synth && cat ./cdktf.out/stacks/<stack-name>/cdk.tf.json` instead. The `./cdktf.out` part is your output directory (set by `cdktf.json` or via the `--output` flag).

### Model ComplexComputedLists as ComplexLists and ComputedObjects [#1499](https://github.com/hashicorp/terraform-cdk/pull/1499)

In an effort to streamline the interfaces of resources, computed attributes of the type list and set are now modeled as a separate `ComplexList` type instead of being a method that directly takes an index and returns an item. This change also did change the type of the index from `string` to `number`.

#### Typescript

```ts
// previously
const firstItemId = resource.listAttribute("0").id;

// new
const firstItemId = resource.listAttribute.get(0).id;
const firstItem = resource.listAttribute.get(0); // now possible
```

#### Python

```python
# previously
first_item_id = resource.list_attribute("0").id;

# new
first_item_id = resource.list_attribute.get(0).id;
first_item = resource.list_attribute.get(0); # now possible
```

#### CSharp

```csharp
// previously
string firstItemId = resource.ListAttribute("0").Id;

// new
string firstItemId = resource.ListAttribute.Get(0).Id;
ListAttributeItem firstItem = resource.ListAttribute.Get(0); // now possible
```

#### Java

```java
// previously
String firstItemId = resource.listAttribute("0").getId();

// new
String firstItemId = resource.getListAttribute().get(0).getId();
ListAttributeItem firstItem = resource.getListAttribute().get(0); // now possible
```

#### Go

```golang
// previously
firstItemId := resource.ListAttribute(jsii.String("0")).Id();

// new
firstItemId := resource.ListAttribute().Get(jsii.Number(0)).Id();
firstItem := resource.ListAttribute().Get(jsii.Number(0)); // now possible
```

### Referencing computed string map entries via function call [#1630](https://github.com/hashicorp/terraform-cdk/pull/1630)

In preparation for a similar change as to the computed lists (section above), string map entries can now be accessed via a function call instead of using `Fn.lookup`. Accessing the whole map at once now requires a different function call in the meantime.

#### Example

```ts
const bucket = new s3.S3Bucket(this, "bucket");

// previously
const firstRuleStage = Fn.lookup(
  bucket.lifecycleRule("0").tags,
  "stage",
  "no-stage",
);
const firstRuleTags = bucket.lifecycleRule("0").tags;

// new
const firstRuleStage = bucket.lifecycleRule.get(0).tags("stage"); // tags is now a function
const firstRuleTags = bucket.lifecycleRule
  .get(0)
  .interpolationForAttribute("tags"); // will be improved in a future iteration
```

### feat

- feat(cli): rewrite watch using explicit file globs [\#1658](https://github.com/hashicorp/terraform-cdk/pull/1658)
- feat(cli): stop TFC plans when we discard / stop / ctrl-c [\#1650](https://github.com/hashicorp/terraform-cdk/pull/1650)
- feat(cli): throw clearer error if --from-terraform-project misses an arg [\#1646](https://github.com/hashicorp/terraform-cdk/pull/1646)
- feat(cli): enhance logs with path to construct [\#1635](https://github.com/hashicorp/terraform-cdk/pull/1635)
- feat(cli): match multiple stacks with patterns [\#1634](https://github.com/hashicorp/terraform-cdk/pull/1634)
- feat(cli): allow multiple stacks in the output command [\#1633](https://github.com/hashicorp/terraform-cdk/pull/1633)
- feat(cli): Support nested_type in generator [\#1630](https://github.com/hashicorp/terraform-cdk/pull/1630)
- feat(cli): check whether an existing token is still valid when running login command [\#1627](https://github.com/hashicorp/terraform-cdk/pull/1627)
- feat(cli): parallelize cdktf deploy/destroy [\#1625](https://github.com/hashicorp/terraform-cdk/pull/1625)
- feat(cli): handle dismissing a single stack vs stopping all stacks [\#1621](https://github.com/hashicorp/terraform-cdk/pull/1621)
- feat(lib): Support `impersonate_service_account` and `_delegate` on `gcs` backend [\#1615](https://github.com/hashicorp/terraform-cdk/pull/1615)
- feat(cli): serial multi-stack deploys [\#1609](https://github.com/hashicorp/terraform-cdk/pull/1609)
- feat(cli): properly shutdown subprocesses on abort [\#1605](https://github.com/hashicorp/terraform-cdk/pull/1605)
- feat: stream terraform output on diff, deploy, and destroy [\#1596](https://github.com/hashicorp/terraform-cdk/pull/1596)
- feat(lib): update attributes['//'] instead of assigning to it [\#1543](https://github.com/hashicorp/terraform-cdk/pull/1543)
- feat(provider-generator): allow tfResourceType to be narrowly typed [\#1535](https://github.com/hashicorp/terraform-cdk/pull/1535)
- feat: Model ComplexComputedLists as ComplexLists and ComputedObjects [\#1499](https://github.com/hashicorp/terraform-cdk/pull/1499)

### fix

- fix(readme): update links to getting started guides [\#1664](https://github.com/hashicorp/terraform-cdk/pull/1664)
- fix: ignore vercel for PRs as it currently fails on branches of forks [\#1649](https://github.com/hashicorp/terraform-cdk/pull/1649)
- fix(docs): improve documentation of module map inputs [\#1647](https://github.com/hashicorp/terraform-cdk/pull/1647)
- fix: fix snapshot tests [\#1636](https://github.com/hashicorp/terraform-cdk/pull/1636)
- fix(cli): parse JSON log lines if possible [\#1617](https://github.com/hashicorp/terraform-cdk/pull/1617)
- fix(cli): fix go template stack name replacing for Terraform Cloud [\#1598](https://github.com/hashicorp/terraform-cdk/pull/1598)
- fix: Support Auto Updating Snapshots for forks [\#1595](https://github.com/hashicorp/terraform-cdk/pull/1595)
- fix(examples): update eks python example [\#1400](https://github.com/hashicorp/terraform-cdk/pull/1400)

### chore

- chore(docs): sync up changelog and upgrade guide [\#1671](https://github.com/hashicorp/terraform-cdk/pull/1671)
- chore(docs): update cross stack ref docs for multi-stack deployment story [\#1665](https://github.com/hashicorp/terraform-cdk/pull/1665)
- chore: npm-check-updates && yarn upgrade [\#1663](https://github.com/hashicorp/terraform-cdk/pull/1663)
- chore(cli): remove deploying resource overview [\#1648](https://github.com/hashicorp/terraform-cdk/pull/1648)
- chore(docs): Update README and remove old files [\#1643](https://github.com/hashicorp/terraform-cdk/pull/1643)
- chore(cli): remove json flag from synth [\#1640](https://github.com/hashicorp/terraform-cdk/pull/1640)
- chore: disable watch test [\#1638](https://github.com/hashicorp/terraform-cdk/pull/1638)
- chore: use distinct GitHub token to push changes [\#1623](https://github.com/hashicorp/terraform-cdk/pull/1623)
- chore: npm-check-updates && yarn upgrade [\#1622](https://github.com/hashicorp/terraform-cdk/pull/1622)
- chore: npm-check-updates && yarn upgrade [\#1614](https://github.com/hashicorp/terraform-cdk/pull/1614)
- chore(docs): add vercel config [\#1611](https://github.com/hashicorp/terraform-cdk/pull/1611)
- chore(docs): Update page title and description [\#1603](https://github.com/hashicorp/terraform-cdk/pull/1603)
- chore: npm-check-updates && yarn upgrade [\#1600](https://github.com/hashicorp/terraform-cdk/pull/1600)
- chore(docs): Remove broken link on overview page [\#1594](https://github.com/hashicorp/terraform-cdk/pull/1594)
- chore(provider-generator): Include Provider Version in Generated Bindings [\#1586](https://github.com/hashicorp/terraform-cdk/pull/1586)
- chore(cli): remove date-fns dependency [\#1492](https://github.com/hashicorp/terraform-cdk/pull/1492)

### refactor

- refactor: separate logic from UI layer [\#1511](https://github.com/hashicorp/terraform-cdk/pull/1511)

## 0.9.4

### fix

- fix(lib): check for null objects and don't try to reverse undefined or null [\#1592](https://github.com/hashicorp/terraform-cdk/pull/1592)

### chore

- chore(cli): fix typo in test assertion [\#1591](https://github.com/hashicorp/terraform-cdk/pull/1591)

## 0.9.3

### feat

- feat(examples): Add Scaleway Golang example [\#1576](https://github.com/hashicorp/terraform-cdk/pull/1576)

### fix

- fix(cli): convert failed with a single provider passed [\#1588](https://github.com/hashicorp/terraform-cdk/pull/1588)
- fix(tests): Windows needs special docker host override to work [\#1567](https://github.com/hashicorp/terraform-cdk/pull/1567)

## 0.9.2

### fix

- fix: cross-stack references in terraform cloud remote execution mode [\#1574](https://github.com/hashicorp/terraform-cdk/pull/1574)

### chore

- chore: npm-check-updates && yarn upgrade [\#1579](https://github.com/hashicorp/terraform-cdk/pull/1579)
- chore: npm-check-updates && yarn upgrade [\#1565](https://github.com/hashicorp/terraform-cdk/pull/1565)

## 0.9.1

### feat

- feat(cli): show help when no command is passed [\#1540](https://github.com/hashicorp/terraform-cdk/pull/1540)

### fix

- fix(tests): run package before running unit tests in release pipelines [\#1563](https://github.com/hashicorp/terraform-cdk/pull/1563)
- fix(hcl2cdk): handle no providers passed and add cdktf import for remote state data sources [\#1561](https://github.com/hashicorp/terraform-cdk/pull/1561)
- fix(cli): Fix template for Go not adding jsii import when using Terraform Cloud [\#1556](https://github.com/hashicorp/terraform-cdk/pull/1556)
- fix(lib): Add missing regex Function [\#1531](https://github.com/hashicorp/terraform-cdk/pull/1531)
- fix(cli): add better messaging on inint [\#1524](https://github.com/hashicorp/terraform-cdk/pull/1524)
- fix(docs): fix a typo in serverless-application-typescript.md [\#1517](https://github.com/hashicorp/terraform-cdk/pull/1517)
- fix(provider-generator): Replace jsii incompatible names [\#1516](https://github.com/hashicorp/terraform-cdk/pull/1516)
- fix(provider-generator): don't build generated edge provider output as part of building the provider-generator [\#1509](https://github.com/hashicorp/terraform-cdk/pull/1509)
- fix(tests): add `--ci` flag to jest invocations when in CI [\#1498](https://github.com/hashicorp/terraform-cdk/pull/1498)
- fix: stringValue rated valid strings as unescaped double quotes [\#1566](https://github.com/hashicorp/terraform-cdk/pull/1566)
- chore(deps): upgrade jsii (substantially improves cdktf get performance for Go) [\#1558](https://github.com/hashicorp/terraform-cdk/pull/1558)
- fix(cli): reflect correct node version requirement [\#1573](https://github.com/hashicorp/terraform-cdk/pull/1573)

### chore

- chore(docs): we now support cross stack refs, the section is no longer needed [\#1571](https://github.com/hashicorp/terraform-cdk/pull/1571)
- chore(docs): remove old docs files [\#1542](https://github.com/hashicorp/terraform-cdk/pull/1542)
- chore(docs): Update main from stable-website [\#1529](https://github.com/hashicorp/terraform-cdk/pull/1529)
- chore(docs): remove old layouts folder [\#1522](https://github.com/hashicorp/terraform-cdk/pull/1522)
- chore(docs): Merge stable-website into main [\#1515](https://github.com/hashicorp/terraform-cdk/pull/1515)
- chore(docs): add 0.9 upgrade guide [\#1512](https://github.com/hashicorp/terraform-cdk/pull/1512)

### test

- test(hcl2cdk): check if produced code can generate HCL [\#1539](https://github.com/hashicorp/terraform-cdk/pull/1539)

## 0.9.0

**Breaking Changes**

### Standardize IResolvable Usage [#1299](https://github.com/hashicorp/terraform-cdk/pull/1299)

This is an effort to make sure attributes can be freely passed between resources for all different types.

There is a minor breaking change:

- `count` on resources and data sources has gone from `number | cdktf.IResolvable` to `number`. If code was previously passing an `IResolvable`, it will now need to use `Token.asNumber()`

### Map Tokens [#1411](https://github.com/hashicorp/terraform-cdk/pull/1411)

As part of an effort to use more native types, there are now tokens for maps of primitive values.

As a result, there is a minor breaking change:

- Map attributes have gone from `{ [key: string]: TYPE } | cdktf.IResolvable` to `{ [key: string]:TYPE }` when `TYPE` is `string, number, or boolean`.
  - The most common impact is maps created by using Terraform functions (`Fn.(...)`) will now need to be passed to `Token.as<String/Number/Boolean>Map()` before assigning to a resource attribute.

### Number[] Tokens [#1471](https://github.com/hashicorp/terraform-cdk/pull/1471)

As part of an effort to use more native types, there are now tokens for `number[]`.
This is mostly an internal change, but there is now `Token.asNumberList()` which can be used to convert other values into `number[]`.

As a result of some standardization, there is a minor breaking change:

- Boolean[] attributes have gone from `boolean[]` to `Array<boolean | IResolvable> | IResolvable`.
  - This is done because neither `boolean` or `boolean[]` is representable by a token.
  - This should make it easier to pass around `boolean[]` between resources and fuctions.
  - For jsii languages (especially Java and C#), these types will end up as `List<Object>`.

### feat

- feat(cli): output command [\#1495](https://github.com/hashicorp/terraform-cdk/pull/1495)
- feat(lib): cross-stack references [\#1416](https://github.com/hashicorp/terraform-cdk/pull/1416)
- feat(lib): cross stack references other backends [\#1488](https://github.com/hashicorp/terraform-cdk/pull/1488)
- feat(lib): Allow relative assets [\#1346](https://github.com/hashicorp/terraform-cdk/pull/1346)
- feat(lib): Create assets for local modules [\#1476](https://github.com/hashicorp/terraform-cdk/pull/1476)
- feat(lib): number[] Tokens [\#1471](https://github.com/hashicorp/terraform-cdk/pull/1471)
- feat(lib): produce stable `cdk.tf.json` output [\#1454](https://github.com/hashicorp/terraform-cdk/pull/1454)
- feat(lib): Initial improvements for set support [\#1415](https://github.com/hashicorp/terraform-cdk/pull/1415)
- feat(lib): Map Tokens [\#1411](https://github.com/hashicorp/terraform-cdk/pull/1411)
- feat(provider-generator): reference computed values nested in lists [\#1468](https://github.com/hashicorp/terraform-cdk/pull/1468)
- feat(tests): add test which confirms that modules now support sets [\#1497](https://github.com/hashicorp/terraform-cdk/pull/1497)

### fix

- fix(cli): speed up shell autocompletions [\#1496](https://github.com/hashicorp/terraform-cdk/pull/1496)
- fix(cli): remove deprecated -state option [\#1461](https://github.com/hashicorp/terraform-cdk/pull/1461)
- fix(lib): resolve objects correctly in cross stack references [\#1487](https://github.com/hashicorp/terraform-cdk/pull/1487)
- fix(docs): fix typo [\#1387](https://github.com/hashicorp/terraform-cdk/pull/1387)
- fix: increase memory for `integration:update` command [\#1490](https://github.com/hashicorp/terraform-cdk/pull/1490)

### chore

- chore(examples): Added go/azurerm examples [\#1275](https://github.com/hashicorp/terraform-cdk/pull/1275)
- chore(lib): Standardize IResolvable usage [\#1299](https://github.com/hashicorp/terraform-cdk/pull/1299)
- chore(docs): document pinning state to stack [\#1504](https://github.com/hashicorp/terraform-cdk/pull/1504)
- chore(docs): link to AWS Constructs base class [\#1473](https://github.com/hashicorp/terraform-cdk/pull/1473)
- chore(docs): Final Docs Migration Cleanup [\#1431](https://github.com/hashicorp/terraform-cdk/pull/1431)
- chore(docs): Manual windows testing [\#1407](https://github.com/hashicorp/terraform-cdk/pull/1407)
- chore: migrate docs to mdx [\#1421](https://github.com/hashicorp/terraform-cdk/pull/1421)
- chore: store website nav files [\#1434](https://github.com/hashicorp/terraform-cdk/pull/1434)
- chore: update example for azure app service [\#1484](https://github.com/hashicorp/terraform-cdk/pull/1484)
- chore: add tooling for an automated issue dashboard [\#1474](https://github.com/hashicorp/terraform-cdk/pull/1474)
- chore: decrease update speed of the project board [\#1485](https://github.com/hashicorp/terraform-cdk/pull/1485)
- chore: npm-check-updates && yarn upgrade [\#1477](https://github.com/hashicorp/terraform-cdk/pull/1477)
- chore: npm-check-updates && yarn upgrade [\#1489](https://github.com/hashicorp/terraform-cdk/pull/1489)
- chore: npm-check-updates && yarn upgrade [\#1503](https://github.com/hashicorp/terraform-cdk/pull/1503)
- chore: remove patch file created through update automation [\#1491](https://github.com/hashicorp/terraform-cdk/pull/1491)

## 0.8.6

### fix

- fix(lib): don't treat strings as maps [\#1467](https://github.com/hashicorp/terraform-cdk/pull/1467)
- fix: update specified nodejs version to >=14.0 to reflect our actual requirements [\#1466](https://github.com/hashicorp/terraform-cdk/pull/1466)

### Other

- chore: fix constructs error [\#1460](https://github.com/hashicorp/terraform-cdk/pull/1460)

## 0.8.5

### fix

- fix(provider-generator): rename String resource [\#1455](https://github.com/hashicorp/terraform-cdk/pull/1455)

### chore

- chore(hcl2cdk): update readme [\#1452](https://github.com/hashicorp/terraform-cdk/pull/1452)
- chore(examples): Upgrade aws provider version for Go example [\#1450](https://github.com/hashicorp/terraform-cdk/pull/1450)
- chore: update maven config for publishing [\#1457](https://github.com/hashicorp/terraform-cdk/pull/1457)
- chore: update constructs to 10.0.25 [\#1453](https://github.com/hashicorp/terraform-cdk/pull/1453)

## 0.8.4

### fix

- fix(provider-generator): remove .html suffix for doc links [\#1438](https://github.com/hashicorp/terraform-cdk/pull/1438)
- fix: Update Remote State Outputs documentation [\#1436](https://github.com/hashicorp/terraform-cdk/pull/1436)

### feat

- feat(lib): Add nullable field to terraform variables [\#1435](https://github.com/hashicorp/terraform-cdk/pull/1435)

### chore

- chore: update constructs to 10.0.20 [\#1444](https://github.com/hashicorp/terraform-cdk/pull/1444)
- chore: store website nav files (main) [\#1434](https://github.com/hashicorp/terraform-cdk/pull/1434)
- chore: add make website command to preview docs website [\#1426](https://github.com/hashicorp/terraform-cdk/pull/1426)

## 0.8.3

### fix

- fix(provider-generator): rename `system` attributes as they conflict in CSharp (fixes Okta provider) [\#1422](https://github.com/hashicorp/terraform-cdk/pull/1422)
- fix(docs): fix order of changelog steps to make sure version is bumped after running script [\#1419](https://github.com/hashicorp/terraform-cdk/pull/1419)

### chore

- chore: migrate docs to mdx [\#1421](https://github.com/hashicorp/terraform-cdk/pull/1421)
- chore: fix edge provider tests in pre-release pipeline [\#1423](https://github.com/hashicorp/terraform-cdk/pull/1423)

## 0.8.2

### fix

- fix(lib): make sure to resolve reference expression target [\#1412](https://github.com/hashicorp/terraform-cdk/pull/1412)
- fix(provider-generator): Fix false block attributes [\#1405](https://github.com/hashicorp/terraform-cdk/pull/1405)
- fix(lib): inline references in strings should not destroy string itself [\#1401](https://github.com/hashicorp/terraform-cdk/pull/1401)
- fix: data can be null in some cases as well [\#1395](https://github.com/hashicorp/terraform-cdk/pull/1395)

### chore

- chore(docs): Adds a REAMDE to docs folder [\#1381](https://github.com/hashicorp/terraform-cdk/pull/1381)
- chore: update constructs to 10.0.12 [\#1414](https://github.com/hashicorp/terraform-cdk/pull/1414)
- chore: copy edge provider on release pipeline [\#1408](https://github.com/hashicorp/terraform-cdk/pull/1408)

### test

- test(provider-generator): verify generated provider emit same HCL across languages [\#1311](https://github.com/hashicorp/terraform-cdk/pull/1311)

## 0.8.1 (December 3, 2021)

### fix

- fix(cli): Distribute unbundled source code [\#1379](https://github.com/hashicorp/terraform-cdk/pull/1379)
- fix(lib): Add struct sharding for providers without namespaces [\#1375](https://github.com/hashicorp/terraform-cdk/pull/1375)
- fix(cli): only log if logs are sent [\#1365](https://github.com/hashicorp/terraform-cdk/pull/1365)
- fix(lib): Keep specified empty objects [\#1329](https://github.com/hashicorp/terraform-cdk/pull/1329)

### chore

- chore(cli): typescript init prints link to all prebuilt providers [\#1348](https://github.com/hashicorp/terraform-cdk/pull/1348)

## 0.8.0 (December 1, 2021)

**Breaking Changes**

### Namespaced AWS Provider Resources [#1248](https://github.com/hashicorp/terraform-cdk/pull/1248)

We iterated on the namespacing for the AWS provider which got introduced in [#1101](https://github.com/hashicorp/terraform-cdk/issues/1101). Our goal was, to enable custom L2 / L3 abstractions being built with jsii, improve the general jsii support for the namespacing and last but not least to allow both namespace and barrel imports in Typescript. A welcome side effect is a 5x performance gain when building packages via jsii for Python (from ~ 16 minutes to ~ 3 minutes) and likely other targets such as Java or C#

As a result, there are a few minor breaking changes:

- Namespaces are all lowercased now, without a separating character
- Namespaces are all a single word now (e.g. `DynamoDb` used to be `dynamo_db` in Python - it's now just `dynamodb`)
- `CloudwatchEventBridge` namespace got renamed to `eventbridge`

#### Typescript Example

##### Before

This was pretty much the only way to use the namespaced provider classes.

```ts
import { CloudFront } from "@cdktf/provider-aws";

new CloudFront.CloudfrontDistribution(this, "cloudfront", {});
```

##### After

Now it's possible to either import the entire namespace, or a resource class directly.

```ts
// Similar to before, but namespace is lowercased
import { cloudfront } from "@cdktf/provider-aws";

new cloudfront.CloudfrontDistribution(this, "cloudfront", {});

// new option
import { CloudfrontDistribution } from "@cdktf/provider-aws/lib/cloudfront";

new CloudfrontDistribution(this, "cloudfront", {});
```

See this [Pull Request](https://github.com/hashicorp/terraform-cdk/pull/1248) for more details.

**Other Changes**

### fix

- fix(provider-generator): Fix private registry module generation [\#1361](https://github.com/hashicorp/terraform-cdk/pull/1361)
- fix(lib): Fix incorrect parseInt casing [\#1359](https://github.com/hashicorp/terraform-cdk/pull/1359)
- fix(lib): fix documentation link for lookup [\#1347](https://github.com/hashicorp/terraform-cdk/pull/1347)
- fix(provider-generator): Mutating complex objects [\#1331](https://github.com/hashicorp/terraform-cdk/pull/1331)
- fix(provider-generator): attributes on resources should not be undefined [\#1310](https://github.com/hashicorp/terraform-cdk/pull/1310)
- fix(examples): Make sure we're using pipenv [\#1272](https://github.com/hashicorp/terraform-cdk/pull/1272)
- fix(lib): Increased --max-old-space-size value [\#1265](https://github.com/hashicorp/terraform-cdk/pull/1265)
- fix(examples): temporarily set fixed AWS provider version for Java [\#1261](https://github.com/hashicorp/terraform-cdk/pull/1261)
- fix(cli): fix bug that required cdktf.json in parent directory when running convert [\#1256](https://github.com/hashicorp/terraform-cdk/pull/1256)
- fix(provider-generator): escape hyphens in provider names for Go package identifiers [\#1252](https://github.com/hashicorp/terraform-cdk/pull/1252)
- fix(lib): Rework AWS Provider Namespacing [\#1248](https://github.com/hashicorp/terraform-cdk/pull/1248)
- fix(lib): escape newlines in terraform functions [\#1233](https://github.com/hashicorp/terraform-cdk/pull/1233)
- fix(lib): Also separate Token Map and symbols for interoperability with AWS CDK Tokens [\#1176](https://github.com/hashicorp/terraform-cdk/pull/1176)
- fix(release): only include prs since last version in the changelog [\#1171](https://github.com/hashicorp/terraform-cdk/pull/1171)

### chore

- chore(docs): Fix broken anchor links [\#1345](https://github.com/hashicorp/terraform-cdk/pull/1345)
- chore(docs): link and layout fixes [\#1344](https://github.com/hashicorp/terraform-cdk/pull/1344)
- chore(docs): document list escape hatches [\#1342](https://github.com/hashicorp/terraform-cdk/pull/1342)
- chore(tests): remove jsii version from snapshot [\#1341](https://github.com/hashicorp/terraform-cdk/pull/1341)
- chore(docs): Add constructs documentation to website [\#1338](https://github.com/hashicorp/terraform-cdk/pull/1338)
- chore(deps): upgrade jsii versions and unpin AWS TF provider version for Java example [\#1336](https://github.com/hashicorp/terraform-cdk/pull/1336)
- chore(docs): Move examples up in sidebar, list out tutorials [\#1291](https://github.com/hashicorp/terraform-cdk/pull/1291)
- chore(deps): yarn upgrade [\#1283](https://github.com/hashicorp/terraform-cdk/pull/1283)
- chore(cli): upgrade React version [\#1259](https://github.com/hashicorp/terraform-cdk/pull/1259)
- chore(release): Pre-releases should use next version [\#1257](https://github.com/hashicorp/terraform-cdk/pull/1257)
- chore(docs): Fix docs nits like images, headings, and contractions [\#1245](https://github.com/hashicorp/terraform-cdk/pull/1245)
- chore(deps): remove obsolete dependency `json-schema-to-typescript` [\#1232](https://github.com/hashicorp/terraform-cdk/pull/1232)
- chore(deps): fix dependabot config [\#1220](https://github.com/hashicorp/terraform-cdk/pull/1220)
- chore(deps): re-enable dependabot [\#1219](https://github.com/hashicorp/terraform-cdk/pull/1219)
- chore(docs): document escape hatch for dynamic blocks [\#1215](https://github.com/hashicorp/terraform-cdk/pull/1215)
- chore(docs): copy over aspects [\#1214](https://github.com/hashicorp/terraform-cdk/pull/1214)
- chore(docs): revert link change [\#1177](https://github.com/hashicorp/terraform-cdk/pull/1177)
- chore(docs): Laura fix docs nits [\#1172](https://github.com/hashicorp/terraform-cdk/pull/1172)
- chore(examples): Use AWS provider 3.0 [\#1155](https://github.com/hashicorp/terraform-cdk/pull/1155)

### Other

- chore: add website release automation [\#1255](https://github.com/hashicorp/terraform-cdk/pull/1255)
- fix: Fix EC2 Instance creation example [\#1254](https://github.com/hashicorp/terraform-cdk/pull/1254)
- fix: Minor typo in error message about missing providers [\#1240](https://github.com/hashicorp/terraform-cdk/pull/1240)

### feat

- feat(cli): use ts-node to compile main.ts [\#1253](https://github.com/hashicorp/terraform-cdk/pull/1253)
- feat(docs): add link to new deploy apps tutorial [\#1236](https://github.com/hashicorp/terraform-cdk/pull/1236)
- feat(lib): Add `staticId` option to TerraformOutput (uses construct id as synthesized output name)" [\#1213](https://github.com/hashicorp/terraform-cdk/pull/1213)
- feat(lib): throw error when a token is used in a construct name [\#1181](https://github.com/hashicorp/terraform-cdk/pull/1181)
- feat(hcl2cdk): document providers with missing type information [\#1174](https://github.com/hashicorp/terraform-cdk/pull/1174)
- feat(lib): Expand Output value types [\#1145](https://github.com/hashicorp/terraform-cdk/pull/1145)

### test

- test(cli): test generated providers [\#1235](https://github.com/hashicorp/terraform-cdk/pull/1235)
- test(lib): ensure assets dont redeploy without FS changes [\#1178](https://github.com/hashicorp/terraform-cdk/pull/1178)

## 0.7.0 (October 19, 2021)

**Breaking Changes**

Abbreviated version below, for a guide see [Upgrade Guide for 0.7](./docs/upgrade-guide/upgrading-to-0.7.md)

### Namespaced AWS Provider Resources [#572](https://github.com/hashicorp/terraform-cdk/issues/572)

The AWS Provider has a size that makes it hard to navigate in editors, especially in languages that compile it to a single file like Python. We implemented namespaces that hold Resources and Data Sources the same category together, the categories can be found on the [AWS Provider page](https://registry.terraform.io/providers/hashicorp/aws/latest/docs).
If you don't use the AWS provider no action is needed, if you do you need to adjust your import statements to match the namespaces. You can find more information at [the upgrade guide](./docs/upgrade-guide/upgrading-to-0.7.md).

### Simplify Provider API Surface [#258](https://github.com/hashicorp/terraform-cdk/issues/258)

When generating the provider bindings we previously translated any block to an array of a certain type, both in configuration and as properties on the resource / data source instances. For blocks that can only appear once at most this is making the API harder to use. From this version on these blocks are going to be just the type instead of an array of a certain type.
For information on how to migrate please see [the upgrade guide](./docs/upgrade-guide/upgrading-to-0.7.md).

**Technical Preview**

### AWS Adapter

> **The AWS Adapter is a technical preview and not ready for production usage.** Its API is not stable and things might break unexpectedly.

The `AwsTerraformAdapter` (included in the `@cdktf/aws-cdk` package) allows you to use Amazon Web Services Cloud Development Kit (AWS CDK) constructs in your CDK for Terraform (CDKTF) projects. Find out more in the Github repository [hashicorp/aws-cdk](https://github.com/hashicorp/cdktf-aws-cdk) or jump straight to the [documentation](https://www.terraform.io/docs/cdktf/create-and-deploy/aws-adapter.html).

**Features**

- feat(docs): Aws Adapter [\#1149](https://github.com/hashicorp/terraform-cdk/pull/1149)
- feat(lib): change the namespace of encoded string, list and number tokens [\#1148](https://github.com/hashicorp/terraform-cdk/pull/1148)
- feat(docs): document the use of aspects and annotations [\#1144](https://github.com/hashicorp/terraform-cdk/pull/1144)
- feat(lib): invoke Aspects when using `Testing.synth` and `Testing.synthScope` [\#1143](https://github.com/hashicorp/terraform-cdk/pull/1143)
- feat(cli): namespace aws provider [\#1101](https://github.com/hashicorp/terraform-cdk/pull/1101)
- feat(docs): add telemetry docs [\#1071](https://github.com/hashicorp/terraform-cdk/pull/1071)
- feat(examples): add example azure service bus [\#1063](https://github.com/hashicorp/terraform-cdk/pull/1063)
- feat(hcl2cdk): Copy local modules when init from TF project [\#1024](https://github.com/hashicorp/terraform-cdk/pull/1024)
- feat(lib): use objects instead of objects in arrays if possible [\#935](https://github.com/hashicorp/terraform-cdk/pull/935)
- feat: Extend support for Terraform expressions [\#1131](https://github.com/hashicorp/terraform-cdk/pull/1131)

**Fixed Bugs**

- fix(docs): fix missing backticks [\#1167](https://github.com/hashicorp/terraform-cdk/pull/1167)
- fix(lib): Lock jsii version [\#1166](https://github.com/hashicorp/terraform-cdk/pull/1166)
- fix(provider-generator): rename lambda namespace in lambda functions [\#1154](https://github.com/hashicorp/terraform-cdk/pull/1154)
- fix(docs): fix typo in remote templates docs [\#1151](https://github.com/hashicorp/terraform-cdk/pull/1151)
- fix(examples): fix path to setup.js file in jest config [\#1147](https://github.com/hashicorp/terraform-cdk/pull/1147)
- fix(hcl2cdk): Convert null provider [\#1142](https://github.com/hashicorp/terraform-cdk/pull/1142)
- fix(docs): fix example for integration test [\#1129](https://github.com/hashicorp/terraform-cdk/pull/1129)
- fix(tests): quote lerna scope to prevent shell expansion [\#1121](https://github.com/hashicorp/terraform-cdk/pull/1121)
- fix(hcl2cdk): Always using module binding for convert command [\#1120](https://github.com/hashicorp/terraform-cdk/pull/1120)
- fix(hcl2cdk): Fix duplicate modules [\#1025](https://github.com/hashicorp/terraform-cdk/pull/1025)

**Refactoring**

- refactor(cli): replace links with redirects [\#1138](https://github.com/hashicorp/terraform-cdk/pull/1138)

**Documentation**

- chore(docs): Fix link to outputs doc [\#1164](https://github.com/hashicorp/terraform-cdk/pull/1164)
- chore(docs): Fixes broken links [\#1163](https://github.com/hashicorp/terraform-cdk/pull/1163)
- chore(docs): Update docs link [\#1162](https://github.com/hashicorp/terraform-cdk/pull/1162)
- chore(docs): Fix docs links [\#1161](https://github.com/hashicorp/terraform-cdk/pull/1161)
- chore(docs): reference interoperability layer [\#1160](https://github.com/hashicorp/terraform-cdk/pull/1160)
- chore(docs): add new namespaces [\#1159](https://github.com/hashicorp/terraform-cdk/pull/1159)
- chore(docs): review cli reference [\#1158](https://github.com/hashicorp/terraform-cdk/pull/1158)
- chore(docs): remove adapter part [\#1157](https://github.com/hashicorp/terraform-cdk/pull/1157)
- chore(docs): improve release script to not require manual pr selection [\#1156](https://github.com/hashicorp/terraform-cdk/pull/1156)
- chore(docs): Proofreading edits [\#1150](https://github.com/hashicorp/terraform-cdk/pull/1150)
- chore(docs): Terraform Docs [\#1146](https://github.com/hashicorp/terraform-cdk/pull/1146)
- chore(docs): document numeric tokens [\#1140](https://github.com/hashicorp/terraform-cdk/pull/1140)
- chore(deps): add script to update all snapshot tests [\#1139](https://github.com/hashicorp/terraform-cdk/pull/1139)
- chore(docs): Laura architecture edits [\#1137](https://github.com/hashicorp/terraform-cdk/pull/1137)
- chore(docs): Merge docs content to stable website [\#1133](https://github.com/hashicorp/terraform-cdk/pull/1133)
- chore(docs): Laura docs todos edits [\#1128](https://github.com/hashicorp/terraform-cdk/pull/1128)
- chore(docs): Add note and copyediting to providers page [\#1127](https://github.com/hashicorp/terraform-cdk/pull/1127)
- chore(docs): Address todos [\#1126](https://github.com/hashicorp/terraform-cdk/pull/1126)
- chore(docs): CDK for Terraform Architecture [\#1112](https://github.com/hashicorp/terraform-cdk/pull/1112)
- chore(docs): Update cli configuration doc [\#1111](https://github.com/hashicorp/terraform-cdk/pull/1111)
- chore(docs): Autofix prettier [\#1110](https://github.com/hashicorp/terraform-cdk/pull/1110)
- chore(tests): Ignore website changes for test workflows [\#1109](https://github.com/hashicorp/terraform-cdk/pull/1109)
- chore(docs): Combine Resources and Providers pages [\#1092](https://github.com/hashicorp/terraform-cdk/pull/1092)
- chore(docs): Edits to Project Setup & Config file docs [\#1085](https://github.com/hashicorp/terraform-cdk/pull/1085)
- chore(docs): Terraform Outputs [\#1078](https://github.com/hashicorp/terraform-cdk/pull/1078)
- chore(docs): Adds descriptions example drafts [\#1073](https://github.com/hashicorp/terraform-cdk/pull/1073)
- chore(docs): improve community documentation [\#1066](https://github.com/hashicorp/terraform-cdk/pull/1066)
- chore(docs): What is CDKTF and Interoperability [\#1065](https://github.com/hashicorp/terraform-cdk/pull/1065)
- chore(docs): link docs to Pocket codebase, YouTube [\#1062](https://github.com/hashicorp/terraform-cdk/pull/1062)
- chore(docs): Project Setup [\#1056](https://github.com/hashicorp/terraform-cdk/pull/1056)

## 0.6.4 (October 4, 2021)

**Breaking Changes**

### fix(cli): Better handle non-registry modules and improved naming [\#929](https://github.com/hashicorp/terraform-cdk/pull/929)

If you use Terraform Modules you will need to adust their names. We changed the naming to be more intuitive, e.g. `TerraformAwsModulesVpcAws` is now `Vpc`. To migrate please run `cdktf get` with this version and change your imports to match the new abbreviated form.

**Fixed Bugs**

- fix(cli): directly depend on cli-spinners v2.6.0 [\#1116](https://github.com/hashicorp/terraform-cdk/pull/1116)
- fix(cli): create .cdktf folder if needed [\#1107](https://github.com/hashicorp/terraform-cdk/pull/1107)
- fix(lib): check for null on removing metadata in testing framework [\#1075](https://github.com/hashicorp/terraform-cdk/pull/1075)
- fix: ignore build output in prettier [\#1077](https://github.com/hashicorp/terraform-cdk/pull/1077)

**Chores**

- chore(deps): bump trim-newlines from 3.0.0 to 3.0.1 [\#863](https://github.com/hashicorp/terraform-cdk/pull/863)
- chore(docs): remove roadmap link from README [\#1067](https://github.com/hashicorp/terraform-cdk/pull/1067)

## 0.6.3 (September 22, 2021)

**Features**

- feat(hcl2cdk): Add logical id override when construct id's aren't unique [\#1045](https://github.com/hashicorp/terraform-cdk/pull/1045)
- feat(lib): use jest asymetric matchers & nicer error messages [\#1052](https://github.com/hashicorp/terraform-cdk/pull/1052)

**Fixed Bugs**

- fix(hcl2cdk): Correctly handle remote state [\#1031](https://github.com/hashicorp/terraform-cdk/pull/1031)
- fix(docs): adjust setup handling in docs [\#1048](https://github.com/hashicorp/terraform-cdk/pull/1048)
- fix(cli): don't create config.json files if none was present before [\#1054](https://github.com/hashicorp/terraform-cdk/pull/1054)
- fix(lib): fix source path generated for local modules [\#947](https://github.com/hashicorp/terraform-cdk/pull/947)
- fix(docs): typo in documentation [\#1060](https://github.com/hashicorp/terraform-cdk/pull/1060)
- fix(lib): Fix release pipeline [\#1061](https://github.com/hashicorp/terraform-cdk/pull/1061)

**Chores**

- chore(tests): Build examples as matrix - 1 build per example [\#1043](https://github.com/hashicorp/terraform-cdk/pull/1043)
- chore(tests): Fix release pipeline [\#1050](https://github.com/hashicorp/terraform-cdk/pull/1050)
- chore(tests): Upgrade to jest 0.27 for integration tests and retry failed tests once [\#1051](https://github.com/hashicorp/terraform-cdk/pull/1051)
- chore(deps): bump tmpl from 1.0.4 to 1.0.5 [\#1055](https://github.com/hashicorp/terraform-cdk/pull/1055)
- chore: fix config for dependabot [\#1057](https://github.com/hashicorp/terraform-cdk/pull/1057)

## 0.6.2 (September 17, 2021)

**Fixed Bugs**

- fix(cli): replaceAll not available in node v14 [\#1036](https://github.com/hashicorp/terraform-cdk/pull/1036)
- fix(cli): fix import path for Manifest (was relative) [\#1037](https://github.com/hashicorp/terraform-cdk/pull/1037)

**Chores**

- chore: lint monorepo for relative imports between packages [\#1040](https://github.com/hashicorp/terraform-cdk/pull/1040)
- chore: remove duplicated jest interface members [\#1042](https://github.com/hashicorp/terraform-cdk/pull/1042)

**Documentation**

- feat(docs): add docs for `Testing.renderConstructTree()` [\#1029](https://github.com/hashicorp/terraform-cdk/pull/1029)

## 0.6.1 (September 16, 2021)

**Fixed Bugs**

- fix(lib): Fix testing setup [\#1027](https://github.com/hashicorp/terraform-cdk/pull/1027)

## 0.6.0 (September 15, 2021)

**Breaking Changes**

Abbreviated version below, for a guide see [Upgrade Guide for 0.6](./docs/upgrade-guide/upgrading-to-0.6.md)

### Constructs upgrade (`v3` to `v10`)

The `constructs` package serves as the base for all building blocks of the CDKs (e.g. CDK for Terraform, AWS CDK and cdk8s). Recently the `constructs` package was lifted to v10 with a few but major changes. The reason behind those was to make it future proof and stable across different CDKs. In this process the API surface area of the `constructs` base package was reduced and some functionality has been moved directly to the AWS CDK instead. For more information and the underlying motivation for the changes to the `constructs` library refer to the [Removal of Construct Compatibility Layer RFC](https://github.com/aws/aws-cdk-rfcs/blob/master/text/0192-remove-constructs-compat.md).

#### Moved functionality

- `Aspects` are now part of `cdktf` as they've been removed from `constructs`. If you use them, you need to change your import statement to import them from the `cdktf` package. The api also has changed a bit. The new way to register `Aspects` is `Aspects.of(construct).add(aspect)` instead of `construct.node.applyAspect(aspect)`.
- The `construct.node.addInfo()`, `construct.node.addWarning()` and `construct.node.addError()` methods are now available under the `Annotations.of(construct)` API: e.g. `Annotations.of(construct).addWarning('my warning')`. `Annotations` are a part of the `cdktf` base library.

#### Removed functionality

- `construct.onPrepare` / `construct.prepare()` has been removed. Instead you can use [`Aspects`](./docs/upgrade-guide/upgrading-to-0.6.md#onprepare-and-prepare-have-been-removed).
- `onSynthesize` has been removed. If you find yourself needing support for it, please file a new issue on this repo and describe your use-case.

**Features**

- feat(hcl2cdk): inform about recommended variable usage [\#875](https://github.com/hashicorp/terraform-cdk/pull/875)
- feat(lib): make asset paths change if asset content changes [\#769](https://github.com/hashicorp/terraform-cdk/pull/769)
- feat(cli): Introduce support for shell completions [\#943](https://github.com/hashicorp/terraform-cdk/pull/943)
- feat(lib): Print a hint when the app has been passed to a backend instead of the stack [\#945](https://github.com/hashicorp/terraform-cdk/pull/945)
- feat(lib): expose unit testing helpers [\#942](https://github.com/hashicorp/terraform-cdk/pull/942)
- feat(cli): detect and validate used node & go version [\#855](https://github.com/hashicorp/terraform-cdk/pull/855)
- feat(lib): expose terraform functions [\#903](https://github.com/hashicorp/terraform-cdk/pull/903)

**Documentation**

- chore(docs): add a first short note about how to release [\#864](https://github.com/hashicorp/terraform-cdk/pull/864)
- feat(docs): document how to connect CDKTF to Terraform Cloud [\#874](https://github.com/hashicorp/terraform-cdk/pull/874)
- fix(docs): update docs to be correct about outdir since multiple stacks feature [\#872](https://github.com/hashicorp/terraform-cdk/pull/872)
- fix(hcl2cdk): aliased provider missed in graph [\#876](https://github.com/hashicorp/terraform-cdk/pull/876)
- chore(docs): release pre-built providers [\#892](https://github.com/hashicorp/terraform-cdk/pull/892)
- chore(docs): update telemetry.md for 0.6 release [\#1017](https://github.com/hashicorp/terraform-cdk/pull/1017)
- chore(docs): remove custom adapter section for now [\#1021](https://github.com/hashicorp/terraform-cdk/pull/1021)
- feat(docs): upgrade guide for v0.6 [\#991](https://github.com/hashicorp/terraform-cdk/pull/991)

**Fixed Bugs**

- fix(lib): keysToSnakeCase needs to ignore intrinsic tokens [\#902](https://github.com/hashicorp/terraform-cdk/pull/902)
- fix(lib): synthesise numbers correctly [\#899](https://github.com/hashicorp/terraform-cdk/pull/899)
- fix(lib): better error for uninitialized provider [\#896](https://github.com/hashicorp/terraform-cdk/pull/896)
- fix(cli): Don't specify --user flag when running in an pip activated virtualenv [\#912](https://github.com/hashicorp/terraform-cdk/pull/912)
- fix(deps): check in husky hooks [\#919](https://github.com/hashicorp/terraform-cdk/pull/919)
- fix(lib): Alternative Validation Approach [\#911](https://github.com/hashicorp/terraform-cdk/pull/911)
- fix(cli): Don't print sensitive outputs when running deploy [\#940](https://github.com/hashicorp/terraform-cdk/pull/940)
- fix(tests): enable windows test with escapes [\#957](https://github.com/hashicorp/terraform-cdk/pull/957)
- fix(hcl2cdk): Fix convert with numeric count [\#1011](https://github.com/hashicorp/terraform-cdk/pull/1011)
- fix(lib): Module references to providers synthesizes array instead of map [\#933](https://github.com/hashicorp/terraform-cdk/pull/933)
- fix(tests): disable terraform cloud test for now [\#955](https://github.com/hashicorp/terraform-cdk/pull/955)

**Chores**

- chore(lib): speed up TS compilation [\#873](https://github.com/hashicorp/terraform-cdk/pull/873)
- chore(deps): ignore tsbuildinfo [\#894](https://github.com/hashicorp/terraform-cdk/pull/894)
- chore(docs): Brief reference for local provider usage [\#897](https://github.com/hashicorp/terraform-cdk/pull/897)
- chore(docs): Link Python Poetry community template [\#922](https://github.com/hashicorp/terraform-cdk/pull/922)
- chore(deps): bump tar from 4.4.13 to 4.4.17 [\#914](https://github.com/hashicorp/terraform-cdk/pull/914)
- chore(tests): remove unused aws provider dependency to speed up test [\#926](https://github.com/hashicorp/terraform-cdk/pull/926)
- chore: fix typos [\#927](https://github.com/hashicorp/terraform-cdk/pull/927)
- chore(lib): BREAKING CHANGE upgrade constructs lib to v10 [\#921](https://github.com/hashicorp/terraform-cdk/pull/921)
- chore(deps): Upgrade yargs to v17 [\#779](https://github.com/hashicorp/terraform-cdk/pull/779)
- chore(tests): Align workflow trigger [\#931](https://github.com/hashicorp/terraform-cdk/pull/931)
- chore(cli): Make sure Python dependencies are working locally [\#936](https://github.com/hashicorp/terraform-cdk/pull/936)
- chore(deps): bump tar from 4.4.17 to 4.4.19 [\#941](https://github.com/hashicorp/terraform-cdk/pull/941)
- chore(release): run all tests on npm test [\#962](https://github.com/hashicorp/terraform-cdk/pull/962)
- chore(hcl2cdk): Provide guidance for imports [\#949](https://github.com/hashicorp/terraform-cdk/pull/949)
- chore(deps): bump axios from 0.21.1 to 0.21.4 [\#963](https://github.com/hashicorp/terraform-cdk/pull/963)
- refactor(lib): use the same jest config everywhere [\#930](https://github.com/hashicorp/terraform-cdk/pull/930)
- feat(cli): Improve telemetry [\#895](https://github.com/hashicorp/terraform-cdk/pull/895)

## 0.5.0 (July 29, 2021)

**New Features**

- feat(cli): implement hcl2cdk [\#796](https://github.com/hashicorp/terraform-cdk/pull/796)
- feat(cli): add cdktf `watch` command [\#817](https://github.com/hashicorp/terraform-cdk/pull/817)

**Documentation**

- chore(docs): link docker integration example [\#789](https://github.com/hashicorp/terraform-cdk/pull/789)
- chore(docs): add google cloud kubernetes example [\#742](https://github.com/hashicorp/terraform-cdk/pull/742)
- chore(docs): python example for gcp cloud function [\#776](https://github.com/hashicorp/terraform-cdk/pull/776)
- chore(docs): Add serverless application guide [\#786](https://github.com/hashicorp/terraform-cdk/pull/786)
- chore(docs): link to serverless e2e example [\#795](https://github.com/hashicorp/terraform-cdk/pull/795)
- chore(docs): add examples for ucloud provider (ts/python/java/c#/go) [\#790](https://github.com/hashicorp/terraform-cdk/pull/790)
- chore(docs): add azure python link [\#773](https://github.com/hashicorp/terraform-cdk/pull/773)
- chore(docs): Enhance readme with Terraform Platform Illustration [\#778](https://github.com/hashicorp/terraform-cdk/pull/778)
- chore(docs): Add Project Maturity section to README [\#797](https://github.com/hashicorp/terraform-cdk/pull/797)
- chore(docs): Add callouts to Learn tutorials [\#767](https://github.com/hashicorp/terraform-cdk/pull/767)
- chore(docs): Create BUGPROCESS.md [\#815](https://github.com/hashicorp/terraform-cdk/pull/815)
- refactor(docs): clarify that we support all providers and modules [\#783](https://github.com/hashicorp/terraform-cdk/pull/783)
- fix(docs): remove Csharp readme in Python for #745 [\#820](https://github.com/hashicorp/terraform-cdk/pull/820)
- fix(docs): add mandatory cdktf get step [\#784](https://github.com/hashicorp/terraform-cdk/pull/784)
- fix(docs): document module generation [\#848](https://github.com/hashicorp/terraform-cdk/pull/848)

**Fixed Bugs**

- fix(cli): throw explicit error when commands are invoked outside of a cdktf project [\#854](https://github.com/hashicorp/terraform-cdk/pull/854)
- fix(cli): dont compile cdktf output directory [\#754](https://github.com/hashicorp/terraform-cdk/pull/754)
- fix(cli): dont upload .terraform folders [\#758](https://github.com/hashicorp/terraform-cdk/pull/758)
- fix(cli): polish user interaction by switching libraries [\#850](https://github.com/hashicorp/terraform-cdk/pull/850)
- fix(cli): update hint for tfstate file [\#756](https://github.com/hashicorp/terraform-cdk/pull/756)
- fix(cli): parse JSON output [\#774](https://github.com/hashicorp/terraform-cdk/pull/774)
- fix(hcl2cdk): exclude non-registry modules from the cdktf.json [\#847](https://github.com/hashicorp/terraform-cdk/pull/847)
- fix(hcl2cdk): adjust link for label renaming [\#852](https://github.com/hashicorp/terraform-cdk/pull/852)
- fix(hcl2cdk): only run get conditionally [\#846](https://github.com/hashicorp/terraform-cdk/pull/846)
- fix(hcl2cdk): camelCase backend properties [\#862](https://github.com/hashicorp/terraform-cdk/pull/862)
- fix(hcl2cdk): suffix variables and locals [\#845](https://github.com/hashicorp/terraform-cdk/pull/845)
- fix(tests): make less assumptions about environment in config.test.ts [\#832](https://github.com/hashicorp/terraform-cdk/pull/832)
- fix(lib): Add in new optional AWS route attributes [\#821](https://github.com/hashicorp/terraform-cdk/pull/821)

**Chores**

- chore(deps): use nodejs v14 version of aws jsii/superchain image [\#843](https://github.com/hashicorp/terraform-cdk/pull/843)
- chore(deps): add gcc and gcc-c++ to Dockerfile required for node-gyp [\#849](https://github.com/hashicorp/terraform-cdk/pull/849)
- chore(deps): Upgrade eslint to v7 [\#819](https://github.com/hashicorp/terraform-cdk/pull/819)
- chore(deps): bump ws from 7.4.2 to 7.4.6 [\#747](https://github.com/hashicorp/terraform-cdk/pull/747)
- chore(deps): bump y18n from 4.0.0 to 4.0.3 [\#777](https://github.com/hashicorp/terraform-cdk/pull/777)
- chore(cli): send telemetry on errors [\#829](https://github.com/hashicorp/terraform-cdk/pull/829)
- chore(cli): lint tsx files and clean up React Hooks code [\#818](https://github.com/hashicorp/terraform-cdk/pull/818)
- chore(cli): add prettier [\#793](https://github.com/hashicorp/terraform-cdk/pull/793)
- chore(lib): track overrides and backend types in stack [\#830](https://github.com/hashicorp/terraform-cdk/pull/830)
- chore(tests): Provide global PR workflow status [\#781](https://github.com/hashicorp/terraform-cdk/pull/781)

## 0.4.1 (June 7, 2021)

**Fixed Bugs**

- Fix `cdktf destroy` - Make sure output parses only relevant parts [\#761](https://github.com/hashicorp/terraform-cdk/pull/761)
- Dont error on init when log has been written [\#759](https://github.com/hashicorp/terraform-cdk/pull/759)

## 0.4.0 (May 27, 2021)

**Implemented enhancements**

- Experimental Go Support [\#686](https://github.com/hashicorp/terraform-cdk/pull/686)
- Add Asset Construct [\#698](https://github.com/hashicorp/terraform-cdk/pull/698)
- Support sensitive variables [\#701](https://github.com/hashicorp/terraform-cdk/pull/701)
- Update python templates to use RemoteBackend construct [\#644](https://github.com/hashicorp/terraform-cdk/pull/644) & [\#669](https://github.com/hashicorp/terraform-cdk/pull/669)
- UX: Explain how to specify a stack in the error message [\#689](https://github.com/hashicorp/terraform-cdk/pull/689)
- Terraform Cloud: Output uses attribute name instead of id [\#717](https://github.com/hashicorp/terraform-cdk/pull/717)
- Terraform Cloud: Stream resource updates [\#712](https://github.com/hashicorp/terraform-cdk/pull/712)
- Add JSDoc links to Terraform Registry docs when generating providers [\#576](https://github.com/hashicorp/terraform-cdk/pull/576)

**Fixed Bugs**

- Return non-zero exit code on unknown command and allow terraform-like command names [\#680](https://github.com/hashicorp/terraform-cdk/pull/680)
- Add cdktf.log to .gitignore of built-in templates [\#662](https://github.com/hashicorp/terraform-cdk/pull/662)
- Fix elasticsearch index resource [\#681](https://github.com/hashicorp/terraform-cdk/pull/681)
- Fix gitignore after init [\#691](https://github.com/hashicorp/terraform-cdk/pull/691)
- Deploy changes on TF output changes [\#687](https://github.com/hashicorp/terraform-cdk/pull/687)
- Fix: Unable to use resources containing an argument named 'stack' [\#716](https://github.com/hashicorp/terraform-cdk/pull/716)
- OCI Synth issues: "module has already exported a member" [\#713](https://github.com/hashicorp/terraform-cdk/pull/713)
- Adapt to changed output format in Terraform 0.15.4 [\#736](https://github.com/hashicorp/terraform-cdk/pull/736)

## 0.3.0 (April 21, 2021)

**Breaking Changes**

We're now supporting multiple Stacks! - existing Terraform state files from **local** Terraform workflows have to be renamed to match the stack name.

Up until CDK for Terraform version `0.2` only a single stack was supported. For local state handling, a `terraform.tfstate` file in the project root folder was used. With version `0.3.0` the local state file reflects the stack name it belongs to in its file name. When a `terraform.tfstate` file is still present in the project root folder, it has to be renamed to match the schema `terraform.<stack-name>.tfstate` manually.

**Implemented enhancements**

- Add support for remote templates [\#645](https://github.com/hashicorp/terraform-cdk/pull/645)
- Handle Multiple Stacks [\#636](https://github.com/hashicorp/terraform-cdk/pull/636)

**Fixed Bugs**

- Wait for ConfigurationVersion to be ready when using Terraform Cloud [\#655](https://github.com/hashicorp/terraform-cdk/pull/655)
- Fix module variables without type [\#630](https://github.com/hashicorp/terraform-cdk/pull/630)
- Fix module without newline [\#633](https://github.com/hashicorp/terraform-cdk/pull/633)
- Rename instance variable to a more specific name to avoid name collisions [\#640](https://github.com/hashicorp/terraform-cdk/pull/640)
- Fix multiple modules with same end name [\#637](https://github.com/hashicorp/terraform-cdk/pull/637)

## 0.2.2 (April 13, 2021)

**Fixed Bugs**

- Resources containing hyphens in resource ids did not correctly display their apply status [\#614](https://github.com/hashicorp/terraform-cdk/pull/614)
- Add missing handling for resource status lines [\#619](https://github.com/hashicorp/terraform-cdk/pull/619)
- Print more descriptive error messages if requests to Terraform Cloud fail [\#623](https://github.com/hashicorp/terraform-cdk/pull/623), [\#626](https://github.com/hashicorp/terraform-cdk/pull/626), [\#488](https://github.com/hashicorp/terraform-cdk/issues/488), [\#400](https://github.com/hashicorp/terraform-cdk/issues/400)

## 0.2.1 (March 29, 2021)

**Fixed Bugs**

- Allow for module without outputs [\#599](https://github.com/hashicorp/terraform-cdk/pull/599)
- Fix Python template [\#604](https://github.com/hashicorp/terraform-cdk/pull/604)
- Don't treat warning lines as resources [\#585](https://github.com/hashicorp/terraform-cdk/pull/585)
- Handle malformed code blocks in provider schema descriptions [\#605](https://github.com/hashicorp/terraform-cdk/pull/605)

## 0.2.0 (March 11, 2021)

**Breaking Changes**

- Generated classes for modules from the registry will change - see [this comment](https://github.com/hashicorp/terraform-cdk/pull/584#issuecomment-794534236) for more details
- Phased out testing and support for Terraform `0.12`. It's likely to still work for now, but it's not guaranteed anymore [\#592](https://github.com/hashicorp/terraform-cdk/issues/592)

**Implemented enhancements:**

- Improve Module Support [\#584](https://github.com/hashicorp/terraform-cdk/issues/584)
- Release packages to Maven Central [\#556](https://github.com/hashicorp/terraform-cdk/issues/556)
- Release packages to Nuget.org [\#528](https://github.com/hashicorp/terraform-cdk/issues/528)
- TerraformHclModule outputs use tokens [\#512](https://github.com/hashicorp/terraform-cdk/issues/512)
- Improve C# init behaviour for Github Package Registry [\#497](https://github.com/hashicorp/terraform-cdk/issues/497)
- Support for dynamic attribute type [\#565](https://github.com/hashicorp/terraform-cdk/issues/565)
- Upgrade to ink v3 [\#559](https://github.com/hashicorp/terraform-cdk/issues/559)

**Fixed bugs:**

- Correct depends on casing for modules [\#508](https://github.com/hashicorp/terraform-cdk/issues/508)
- Python pip template adjustments for windows [\#535](https://github.com/hashicorp/terraform-cdk/issues/535)
- Checkpoint Error Handling / Timeout [\#552](https://github.com/hashicorp/terraform-cdk/issues/552)
- Inject defaults for certain attributes [\#479](https://github.com/hashicorp/terraform-cdk/issues/479)
- Python-pip template fix/improvements [\#541](https://github.com/hashicorp/terraform-cdk/issues/541)
- Quote cdktf path in init templates [\#511](https://github.com/hashicorp/terraform-cdk/issues/511)
- Include feature flags in java template and test [\#471](https://github.com/hashicorp/terraform-cdk/issues/471)
- Update jsii-srcmak to remove symlink [\#580](https://github.com/hashicorp/terraform-cdk/issues/580)
- Rename null provider for java & c# [\#589](https://github.com/hashicorp/terraform-cdk/issues/589)

**Chores:**

- Fix typo in execTerraformSynth [\#554](https://github.com/hashicorp/terraform-cdk/issues/554)
- Upgrade Java exec-maven-plugin 3.0.0 [\#536](https://github.com/hashicorp/terraform-cdk/issues/536)

## 0.1.0 (January 14, 2021)

**Implemented enhancements:**

- C# Support [\#477](https://github.com/hashicorp/terraform-cdk/issues/477)
- Terraform Cloud support with remote execution mode [\#449](https://github.com/hashicorp/terraform-cdk/issues/449)

**Fixed bugs:**

- Include feature flags in java template and test [\#471](https://github.com/hashicorp/terraform-cdk/issues/471)

**Security Updates:**

- Bump ini from 1.3.5 to 1.3.8 [\#460](https://github.com/hashicorp/terraform-cdk/issues/460)
- CVE-2020-7789 / GHSA-p9pc-299p-vxgp [\#478](https://github.com/hashicorp/terraform-cdk/issues/478) / [\#493](https://github.com/hashicorp/terraform-cdk/issues/493)

## 0.0.19 (December 6, 2020)

**Fixed bugs:**

- Depends on expansion [\#442](https://github.com/hashicorp/terraform-cdk/issues/442)
- Make sure tokens resolved before converting to json [\#439](https://github.com/hashicorp/terraform-cdk/issues/439)
- Alter reset and input names when they conflict [\#429](https://github.com/hashicorp/terraform-cdk/issues/429)
- Fix complex map attribute data source reference [\#441](https://github.com/hashicorp/terraform-cdk/issues/441)
- Remap 'equals' to 'equalTo' to work around jsii limitation [\#428](https://github.com/hashicorp/terraform-cdk/issues/428)
- Generated custom mappings [\#395](https://github.com/hashicorp/terraform-cdk/issues/395)

## 0.0.18 (November 5, 2020)

**Fixed bugs:**

- Update jsii with python docs fix [\#418](https://github.com/hashicorp/terraform-cdk/issues/418)
- Maintain dependencies between required construct properties [\#310](https://github.com/hashicorp/terraform-cdk/issues/310)

**Implemented enhancements:**

- Java support [\#360](https://github.com/hashicorp/terraform-cdk/issues/360)
- Simple Terraform Locals [\#357](https://github.com/hashicorp/terraform-cdk/issues/357)
- allow to use TERRAFORM_BINARY_NAME env to set terraform binary [\#366](https://github.com/hashicorp/terraform-cdk/issues/366)
- Default to NPM in templates [\#359](https://github.com/hashicorp/terraform-cdk/issues/359)
- Terraform version check [\#378](https://github.com/hashicorp/terraform-cdk/issues/378)
- Terraform Variables [\#277](https://github.com/hashicorp/terraform-cdk/issues/277)
- Terraform hcl module [\#375](https://github.com/hashicorp/terraform-cdk/issues/375)
- Support for matching existing Terraform names [\#329](https://github.com/hashicorp/terraform-cdk/issues/329)

## 0.0.17 (September 1, 2020)

**Fixed bugs:**

- Fix Orcale Provider [\#341](https://github.com/hashicorp/terraform-cdk/issues/341)
- Run Terraform commands with `input=false` flag [\#343](https://github.com/hashicorp/terraform-cdk/issues/343)
- Use default provider caching of Terraform, rather than creating error prone symlinks [\#344](https://github.com/hashicorp/terraform-cdk/issues/344)

**Implemented enhancements:**

- Streamline CLI workflows for prebuilt providers [\#331](https://github.com/hashicorp/terraform-cdk/issues/331)
- CLI installable via Homebrew [\#342](https://github.com/hashicorp/terraform-cdk/issues/342)
- Support Terraform provider caching by default [#189](https://github.com/hashicorp/terraform-cdk/issues/189), [\#222](https://github.com/hashicorp/terraform-cdk/issues/222), [\#349](https://github.com/hashicorp/terraform-cdk/issues/349)

## 0.0.16 (August 21, 2020)

**Fixed bugs:**

- Fix TerraformProvider alias definition [\#332](https://github.com/hashicorp/terraform-cdk/issues/332)

**Implemented enhancements:**

- Checkpoint telemetry integration [\#326](https://github.com/hashicorp/terraform-cdk/issues/326)
- Adding cdktf version to the terraform user agent [\#321](https://github.com/hashicorp/terraform-cdk/issues/321)
- Migrate to jsii-srcmak [\#276](https://github.com/hashicorp/terraform-cdk/issues/276)

## 0.0.15 (August 17, 2020)

**Fixed bugs:**

- Terraform 0.13 Compatibility for 3rd Party Providers (e.g. Docker) in Python [\#309](https://github.com/hashicorp/terraform-cdk/issues/309)
- Fix Naming Collision with Config interfaces [\#300](https://github.com/hashicorp/terraform-cdk/issues/300)

**Implemented enhancements:**

- Use remote backend class for typescript template [\#313](https://github.com/hashicorp/terraform-cdk/issues/313)

## 0.0.14 (August 9, 2020)

**Implemented enhancements:**

- Terraform 0.13 Compatibility [\#285](https://github.com/hashicorp/terraform-cdk/issues/285)

**Security Updates:**

- Fix dot-prop security dependency bot alert [\#296](https://github.com/hashicorp/terraform-cdk/issues/296)

## 0.0.13 (July 31, 2020)

**Fixed bugs:**

- Fix interpolation bug in complex computed list of data sources [\#215](https://github.com/hashicorp/terraform-cdk/issues/215)
- Avoid conflicts with resource attributes called "node" [\#230](https://github.com/hashicorp/terraform-cdk/pull/230)
- Python: setup imports dir as a package [\#262](https://github.com/hashicorp/terraform-cdk/pull/262)

**Implemented enhancements:**

- Add support for List of Maps in schema generator [\#229](https://github.com/hashicorp/terraform-cdk/issues/229)
- Add Lists of Maps [\#229](https://github.com/hashicorp/terraform-cdk/pull/229)
- Bump and align Typescript / @node/types Dependencies - Upgrade lodash [\#252](https://github.com/hashicorp/terraform-cdk/pull/252)
- Terraform backend config [\#224](https://github.com/hashicorp/terraform-cdk/pull/224)
- Terraform data remote state [\#241](https://github.com/hashicorp/terraform-cdk/pull/241)

## 0.0.12 (July 18, 2020)

**Fixed bugs:**

- `cdktf init` was broken on Windows [\#198](https://github.com/hashicorp/terraform-cd
