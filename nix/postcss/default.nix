{ pkgs, factory }:
{
  configFile = factory.oxfmt.formatFile "postcss.config.cjs" (
    pkgs.writeText "postcss.config.cjs" ''
      module.exports = ${
        builtins.toJSON {
          plugins = {
            "@tailwindcss/postcss" = { };
          };
        }
      };
    ''
  );
}
