// Locks a value with a repository's public key in the browser (GitHub's documented method:
// a libsodium sealed box). Only GitHub can open it; our API only ever relays the locked value.

export async function sealForGitHub(publicKeyBase64: string, value: string): Promise<string> {
  const sodium = (await import("libsodium-wrappers")).default;
  await sodium.ready;
  const key = sodium.from_base64(publicKeyBase64, sodium.base64_variants.ORIGINAL);
  const sealed = sodium.crypto_box_seal(sodium.from_string(value), key);
  return sodium.to_base64(sealed, sodium.base64_variants.ORIGINAL);
}
