use crate::storage_types::DataKey;
use soroban_sdk::{Address, Env};

pub enum WriteType {
    Add,
    Remove,
}

pub fn read_balance(env: &Env, owner: &Address) -> u32 {
    env.storage()
        .persistent()
        .get(&DataKey::Balance(owner.clone()))
        .unwrap_or(0)
}

pub fn write_balance(env: &Env, owner: &Address, write_type: WriteType) {
    let balance = read_balance(env, owner);

    let next = match write_type {
        WriteType::Add => balance.checked_add(1).expect("balance would overflow"),
        WriteType::Remove => balance.checked_sub(1).expect("balance would underflow"),
    };

    if next == 0 {
        env.storage()
            .persistent()
            .remove(&DataKey::Balance(owner.clone()));
    } else {
        env.storage()
            .persistent()
            .set(&DataKey::Balance(owner.clone()), &next);
    }
}

pub fn read_supply(env: &Env) -> u32 {
    env.storage().instance().get(&DataKey::Supply).unwrap_or(0)
}

pub fn increment_supply(env: &Env) -> u32 {
    let supply = read_supply(env)
        .checked_add(1)
        .expect("supply would overflow");
    env.storage().instance().set(&DataKey::Supply, &supply);
    supply
}

pub fn read_minted(env: &Env, owner: &Address) -> bool {
    env.storage()
        .persistent()
        .get(&DataKey::Minted(owner.clone()))
        .unwrap_or(false)
}

pub fn write_minted(env: &Env, owner: &Address) {
    env.storage()
        .persistent()
        .set(&DataKey::Minted(owner.clone()), &true);
}

pub fn check_minted(env: &Env, owner: &Address) {
    if read_minted(env, owner) {
        panic!("already minted");
    }
}
