use crate::storage_types::DataKey;
use soroban_sdk::{Env, String};

const URIS: [&str; 9] = [
    "images/bacon.png",
    "images/bailey.png",
    "images/coco.png",
    "images/frankie.png",
    "images/marley.png",
    "images/noir.png",
    "images/riley.png",
    "images/scout.png",
    "images/shadow.png",
];

pub fn read_name(env: &Env) -> String {
    env.storage().instance().get(&DataKey::Name).unwrap()
}

pub fn write_name(env: &Env, name: &String) {
    env.storage().instance().set(&DataKey::Name, name);
}

pub fn read_symbol(env: &Env) -> String {
    env.storage().instance().get(&DataKey::Symbol).unwrap()
}

pub fn write_symbol(env: &Env, symbol: &String) {
    env.storage().instance().set(&DataKey::Symbol, symbol);
}

pub fn read_token_uri(env: &Env, id: u32) -> String {
    env.storage()
        .persistent()
        .get(&DataKey::Uri(id))
        .expect("token does not exist")
}

pub fn write_token_uri(env: &Env, id: u32, uri: &String) {
    env.storage().persistent().set(&DataKey::Uri(id), uri);
}

/// Picks a portrait from the token id alone.
///
/// Deriving it from the ledger let the minter choose the image by choosing
/// when to submit, so the id is the only input.
pub fn uri_for(env: &Env, id: u32) -> String {
    let index = id % URIS.len() as u32;
    String::from_str(env, URIS[index as usize])
}
