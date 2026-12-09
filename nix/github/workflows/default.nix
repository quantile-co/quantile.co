{ factory, ... }:
let
  workflow = name: builtins.readFile factory.github.workflows.${name}.configFile;
  infrastructure =
    name:
    builtins.toFile "${name}.yaml" (
      builtins.replaceStrings [ "group: factory-production" ] [ "group: site-production" ] (workflow name)
    );
in
{
  plan.configFile = infrastructure "plan";
  apply.configFile = infrastructure "apply";
}
