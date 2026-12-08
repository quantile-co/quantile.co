{ pkgs }:
{
  # Factory's opt-in Renovate policy; the pinned Factory input predates it.
  configFile = pkgs.fetchurl {
    url = "https://raw.githubusercontent.com/quantile-co/factory/6dc75b8b7ce4f3a738a10819776b2bcf0ac98a7a/etc/renovate/renovate.json";
    hash = "sha256-KH8VtRZ+yN3wv0t86aBwN32f8PU4RQQlMu9JWA2hj5Y=";
  };
}
