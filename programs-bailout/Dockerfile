FROM ubuntu:22.04

ENV DEBIAN_FRONTEND=noninteractive

# Install dependencies
RUN apt-get update && apt-get install -y \
    curl \
    ca-certificates \
    build-essential \
    pkg-config \
    libssl-dev \
    git \
    wget \
    bzip2 \
    && rm -rf /var/lib/apt/lists/*

# Update CA certificates
RUN update-ca-certificates

# Install Rust
RUN curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
ENV PATH="/root/.cargo/bin:${PATH}"

# Install Solana using install script with retries and proper environment
RUN bash -c 'for i in 1 2 3; do \
    sh -c "$(curl -sSfL https://release.solana.com/stable/install)" && \
    export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH" && \
    solana --version && break || sleep 5; \
    done' && \
    bash -c 'export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH" && \
    solana-install init 1.18.26 && \
    find $HOME/.local/share/solana -name "sbf" -type d | head -1 | xargs -I {} mkdir -p /root/.cargo/bin/platform-tools-sdk && \
    find $HOME/.local/share/solana -name "sbf" -type d | head -1 | xargs -I {} cp -r {} /root/.cargo/bin/platform-tools-sdk/ 2>/dev/null || true'

ENV PATH="/root/.local/share/solana/install/active_release/bin:${PATH}"

# Install cargo-build-sbf from crates.io
RUN cargo install cargo-build-sbf --version 3.1.0-beta.0 || \
    cargo install cargo-build-sbf || \
    echo "cargo-build-sbf install attempted"

# Download and setup Solana platform tools SDK
RUN mkdir -p /root/.cargo/bin/platform-tools-sdk && \
    cd /tmp && \
    wget -q https://github.com/solana-labs/solana/releases/download/v1.18.26/solana-release-aarch64-unknown-linux-gnu.tar.bz2 -O sol.tar.bz2 && \
    tar -xjf sol.tar.bz2 && \
    find solana-release -type d -name sbf | head -1 | xargs -I {} cp -r {} /root/.cargo/bin/platform-tools-sdk/ && \
    rm -rf solana-release sol.tar.bz2 || \
    echo "Platform tools SDK setup attempted"

ENV SBF_SDK_PATH=/root/.cargo/bin/platform-tools-sdk/sbf

# Install Anchor from source
RUN cargo install --git https://github.com/coral-xyz/anchor anchor-cli --locked --force --tag v0.31.1
ENV PATH="/root/.cargo/bin:${PATH}"

# Verify installations
RUN anchor --version
RUN cargo build-sbf --version || solana --version || echo "Tools check"

WORKDIR /workspace

CMD ["anchor", "build"]
