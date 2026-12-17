{
  pkgs,
  factory,
}:
{
  oxlint = import ./oxlint { inherit pkgs factory; };
  editorconfig = import ./editorconfig { inherit pkgs factory; };
  git = import ./git { inherit pkgs factory; };
  knip = import ./knip { inherit pkgs factory; };
  next = import ./next { inherit pkgs factory; };
  postcss = import ./postcss { inherit pkgs factory; };
  typescript = import ./typescript { inherit factory; };
  vale = import ./vale { inherit pkgs factory; };
  vitest = import ./vitest { inherit pkgs factory; };
  worker = import ./worker { inherit pkgs; };
}
