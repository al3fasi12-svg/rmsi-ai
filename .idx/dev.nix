{ pkgs }: {
  channel = "stable-24.05";
  packages = [ pkgs.nodejs_20 ];
  idx.extensions = [
    "svelte.svelte-vscode"
    "vue.volar"
  ];
  idx.previews = {
    previews = {
      web = {
        command = [ "npm" "run" "dev" "--" "--port" "$PORT" "--host" "0.0.0.0" ];
        manager = "web";
        env = { VITE_API_KEY = "AIzaSyB9RGlebntJvkO09fq6i3sJo-suCiPzlzM"; };
      };
    };
  };
}
