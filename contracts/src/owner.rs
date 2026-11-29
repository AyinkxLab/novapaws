use crate::storage_types::DataKey;
use soroban_sdk::{Address, Env};

pub fn read_owner(env: &Env, id: u32) -> Option<Address> {
    env.storage().persistent().get(&DataKey::Owner(id))
}

pub fn write_owner(env: &Env, id: u32, owner: &Address) {
    env.storage().persistent().set(&DataKey::Owner(id), owner);
}

pub fn remove_owner(env: &Env, id: u32) {
    env.storage().persistent().remove(&DataKey::Owner(id));
}

/// Panics unless `auth` currently owns token `id`.
pub fn check_owner(env: &Env, auth: &Address, id: u32) {
    match read_owner(env, id) {
        Some(owner) if &owner == auth => {}
        _ => panic!("not the owner for this token"),
    }
}
