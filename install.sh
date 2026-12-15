#!/usr/bin/env sh
# psn-cli installer: fetch source, install deps, compile a binary for this machine.
# compiling locally matters - OpenTUI needs its native library baked into the
# binary, so one binary built elsewhere ends up broken.
set -eu

REPO=${PSN_CLI_REPO:-Nitikpsn/psn-cli}
REF=${PSN_CLI_REF:-main}
PREFIX=${PSN_CLI_PREFIX:-$HOME/.local/bin}

say() { printf 'psn-cli: %s\n' "$1"; }
die() { say "$1" >&2; exit 1; }

command -v curl >/dev/null 2>&1 || die 'curl is required'
command -v tar  >/dev/null 2>&1 || die 'tar is required'

if ! command -v bun >/dev/null 2>&1; then
  say 'no bun found, installing it'
  curl -fsSL https://bun.sh/install | bash
  export BUN_INSTALL=${BUN_INSTALL:-$HOME/.bun}
  export PATH="$BUN_INSTALL/bin:$PATH"
  command -v bun >/dev/null 2>&1 || die 'bun install failed'
fi

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

say "fetching $REPO@$REF"
curl -fsSL -o "$work/src.tar.gz" "https://github.com/$REPO/archive/$REF.tar.gz"
tar -xzf "$work/src.tar.gz" -C "$work" --strip-components=1

cd "$work"
say 'installing dependencies'
# all platform variants need to be present, or the bundler can't resolve
# OpenTUI's dynamic imports for the other targets during --compile
bun install --frozen-lockfile --cpu='*' --os='*' --libc='*'

say "compiling for $(uname -s)/$(uname -m)"
mkdir -p "$PREFIX"
bun build --compile --outfile "$PREFIX/psn-cli" src/index.tsx

say "installed: $PREFIX/psn-cli"
case ":$PATH:" in
  *":$PREFIX:"*) ;;
  *) say "add $PREFIX to PATH, then run: psn-cli" ;;
esac
