{
  description = "Dev shell for url-shortener (Next.js + Prisma + Neon Postgres)";

  inputs = {
    nixpkgs.url = "github:nixos/nixpkgs/nixos-26.05";
  };

  outputs = { self, nixpkgs }:
    let
      system = "x86_64-linux";
      pkgs = nixpkgs.legacyPackages.${system};
    in {
      devShells.${system}.default = pkgs.mkShell {
        packages = [
          pkgs.nodejs_24
          pkgs.prisma-engines
          pkgs.openssl
          (pkgs.python3.withPackages (ps: [ ps.psycopg2 ps.python-dotenv ps.requests ]))
        ];

        # Prisma's precompiled engine downloads don't have NixOS builds;
        # point it at nixpkgs' own prisma-engines binaries instead.
        shellHook = ''
          export PRISMA_QUERY_ENGINE_BINARY="${pkgs.prisma-engines}/bin/query-engine"
          export PRISMA_SCHEMA_ENGINE_BINARY="${pkgs.prisma-engines}/bin/schema-engine"
          export PRISMA_FMT_BINARY="${pkgs.prisma-engines}/bin/prisma-fmt"
          export PRISMA_INTROSPECTION_ENGINE_BINARY="${pkgs.prisma-engines}/bin/introspection-engine"
          export PRISMA_LIBQUERY_ENGINE_LIBRARY="${pkgs.prisma-engines}/lib/libquery_engine.node"
        '';
      };
    };
}
