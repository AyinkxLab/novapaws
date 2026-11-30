# Local Stellar quickstart node for contract development.
#
# Image: stellar/quickstart:soroban-dev
# Digest: sha256:8968d5c3344fe447941ebef12c5bede6f15ba29b63317a488c16c5d5842e4a71
# Protocol: 20 (--protocol-version 20)
#
# The image is pinned by digest on purpose: pulling a newer quickstart image
# changes the protocol the node speaks. contracts/Cargo.toml now builds against
# soroban-sdk 22, so this protocol-20 pin is stale — bump the digest and the
# protocol version together (see below) before relying on this script to
# deploy the current contract. The exact pin date is not recorded (the
# repository history was squashed); treat the digest as frozen until it is
# bumped deliberately.
#
# When bumping: upgrade soroban-sdk (and its toolchain in CI) first, then pick
# a quickstart tag built for the matching protocol from
# https://hub.docker.com/r/stellar/quickstart/tags, run `docker pull` on it and
# copy the digest from `docker inspect --format='{{index .RepoDigests 0}}'`.
# Update this digest, the protocol version below, and the matching note in
# README.md in the same change, then deploy and mint against the new node.
#
# --futurenet is a legacy flag of this image; newer quickstart images may not
# accept it.
docker run --rm -ti \
  --platform linux/amd64 \
  --name stellar \
  -p 8000:8000 \
  stellar/quickstart:soroban-dev@sha256:8968d5c3344fe447941ebef12c5bede6f15ba29b63317a488c16c5d5842e4a71 \
  --futurenet \
  --enable-soroban-rpc \
  --protocol-version 20
