{ pkgs, lib, config, ... }:

let
  # Native libraries for the Tauri v2 desktop app (WebKitGTK 4.1 + GTK3).
  tauriLibs = with pkgs; [
    webkitgtk_4_1
    gtk3
    libsoup_3
    glib
    glib-networking
    cairo
    pango
    gdk-pixbuf
    atk
    librsvg
    dbus
    openssl
  ];

  # GStreamer plugin for Tauri's asset:// protocol (video/audio playback on Linux).
  gstPluginAsset = pkgs.cargo-tauri.gst-plugin;
in
{
  languages.rust = {
    enable = true;
    channel = "nixpkgs";
    components = [ "rustc" "cargo" "clippy" "rustfmt" "rust-analyzer" ];
  };

  languages.javascript = {
    enable = true;
    package = pkgs.nodejs_22;
    bun.enable = true;
  };

  packages =
    with pkgs;
    [
      cargo-nextest
      cargo-deny
      pkg-config
      wrapGAppsHook3

      # Inspecting .jwpub files (zip -> manifest.json + contents zip -> SQLite)
      sqlite-interactive
      unzip
      zip
      jq
      file
      xxd
      hexyl

      sqlite
      gstPluginAsset
    ]
    ++ tauriLibs
    # WebKitGTK plays media through GStreamer. The recordings are H.264/AAC
    # MP4, which needs the libav decoders.
    ++ (with pkgs.gst_all_1; [
      gstreamer
      gst-plugins-base
      gst-plugins-good
      gst-plugins-bad
      gst-libav
    ]);

  env.RUST_BACKTRACE = "1";
  env.GIO_MODULE_DIR = "${pkgs.glib-networking}/lib/gio/modules/";

  enterShell = ''
    # GTK file dialogs need the schemas; TLS in WebKit needs glib-networking.
    export XDG_DATA_DIRS="${pkgs.gsettings-desktop-schemas}/share/gsettings-schemas/${pkgs.gsettings-desktop-schemas.name}:${pkgs.gtk3}/share/gsettings-schemas/${pkgs.gtk3.name}:$XDG_DATA_DIRS"
    [ -n "$PERGAMENT_TEST_JWPUB" ] || echo "hint: export PERGAMENT_TEST_JWPUB=/path/to/nwtsty_X.jwpub for fixture tests"
  '';
}
