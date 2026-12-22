<!-- markdownlint-disable MD041 -->
<br>

<div align="center">
  <h1>quantile.co</h1>
  <p>Quantile marketing site.</p>
  <p>
    <a href="#prerequisites">Prerequisites</a> ·
    <a href="#development">Development</a>
  </p>
</div>

<br>
<!-- markdownlint-enable MD041 -->

## Prerequisites

- [Nix](https://nix.dev/install-nix.html)
- [direnv](https://direnv.net/docs/installation.html)

After cloning, allow direnv to load the development environment:

```sh
direnv allow
```

## Development

### Install

```sh
pnpm install --frozen-lockfile
```

### App

```sh
pnpm dev
```

Open <http://localhost:3000>.

### Checks

```sh
pnpm run check
pnpm run fix
```

### Tests

```sh
pnpm test # Run local tests.
```

### Build

```sh
pnpm run build
```
