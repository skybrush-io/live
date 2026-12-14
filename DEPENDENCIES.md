# Dependency notes

This document lists the reasons why specific dependencies are pinned down to
exact versions or held back at an older major version. Make sure to consider
these points before updating dependencies to their latest versions.

## `@babel/*` (Babel 8)

Babel 8 needs the following changes before we can switch to it:

- `babel-preset-current-node-syntax` (pulled in by Jest via `babel-jest` and
  `jest-snapshot`) depends on `@babel/plugin-syntax-*` 7.x packages with a peer
  dependency on `@babel/core@^7`. `npm install` fails with `ERESOLVE` until
  https://github.com/jestjs/jest/issues/15152 is resolved. A workaround is an
  npm override that points `@babel/core` of `babel-preset-current-node-syntax`
  to our own version.
- `@babel/preset-env` no longer accepts the `useBuiltIns` and `corejs` options
  that we use in `babel.config.json`. They need to be replaced with
  `babel-plugin-polyfill-corejs3`.
- `@babel/plugin-transform-modules-commonjs` is referenced in
  `babel.config.json` but is only installed as a transitive dependency of
  `@babel/preset-env` 7. It needs to become an explicit dev dependency.
- Babel 8 requires Node.js `^22.18.0 || >=24.11.0`.

See https://babeljs.io/docs/v8-migration for the full migration guide.

## `@date-io/core`, `@date-io/date-fns` and `date-fns`

`@date-io/date-fns@1.3.13` has a peer dependency on `date-fns@^2.0.0`. This
keeps `date-fns` on 2.x. Neither `@date-io` package is imported from our code,
and no other package depends on their 1.x versions. We plan to sort this out
in a separate step.

Moving to `date-fns` 3.x or 4.x also requires the following:

- Subpath modules have named exports only since `date-fns` 3. Imports such as
  `import formatDate from 'date-fns/format'` must be rewritten to
  `import { format as formatDate } from 'date-fns'`.
- `StartTimeDialog` uses the `AdapterDateFnsV2` adapter of
  `@mui/x-date-pickers`. This adapter works with `date-fns` 2.x only and must
  be replaced with `AdapterDateFns`.

## `@mui/*` and `mui-rff`

We are still on MUI v7 and plan to migrate to a newer major version in a
separate step. `mui-rff@8.2.25` is the last release that supports MUI v7;
`mui-rff@10` requires `@mui/material@^9` and `@mui/x-date-pickers@^9`. There is
no `mui-rff` 9.x.

## `electron` (Electron 45)

Since Electron 45, a window opened with `window.open()` from an unsandboxed
window runs in its own sandboxed process by default. `window.open()` returns
`null` in the opener in this case. Our main window is unsandboxed because the
preload script needs Node.js modules. `ExternalWindow` (used for detachable
panels) accesses the document of the window returned by `window.open()`, and
this access throws on Electron 45.

The window open handler in `@skybrush/electron-app-framework` must return
`sandbox: false` in `overrideBrowserWindowOptions.webPreferences` before we can
update Electron. See the "`window.open()` children of unsandboxed windows get
their own sandboxed process" section in
https://github.com/electron/electron/blob/main/docs/breaking-changes.md.

## `golden-layout`

We stick to `golden-layout` 1.5.9. Version 2.x is a backward-incompatible
rewrite, and we plan to move to Dockview instead in a future version.

## `p-timeout`

`p-timeout==7.0.0` started throwing weird errors during the connection to the
server via a TCP socket. Version 6.1.4 seems to be okay, and the issue
probably has to do something with Electron _and_ the modifications in this
commit:

https://github.com/sindresorhus/p-timeout/commit/234f6428dabd228116a31a146c725eb2c1f5ab63

We should stick to 6.1.4 until this is sorted out, _or_ maybe refactor our code
to use an `AbortSignal` instead where possible.

Version 7.0.1 fixed an "Illegal invocation" error caused by the commit above
(https://github.com/sindresorhus/p-timeout/issues/45). This is likely the same
issue, but it has not been tested with our app yet.

## `type-fest`

`type-fest` 6.x requires the `exactOptionalPropertyTypes` TypeScript option.
Disabling it is unsupported, and we do not enable it in `tsconfig.json`.
Enabling it is likely to produce a large number of new type errors.

`PartialDeep` also recurses into arrays by default since 6.x. This weakens the
type of `ConfigOverrides` in `types/config/index.d.ts` without any compile
error, because arrays in the configuration are replaced as a whole. Use
`PartialDeep<Config, { recurseIntoArrays: false }>` when updating.

## `typescript` (TypeScript 7)

TypeScript 7.0 does not provide the classic compiler API. `ts-loader` 9.x
needs this API to compile our TypeScript sources with webpack. `ts-loader` 10
supports TypeScript 7, but only from 7.1.1 onwards, and it is not stable yet.
`typescript-eslint` 8.x requires `typescript <6.1.0`.
