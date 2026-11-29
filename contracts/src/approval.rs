use crate::storage_types::{ApprovalAll, DataKey};
use soroban_sdk::{Address, Env};

pub fn read_approval(env: &Env, id: u32) -> Option<Address> {
    env.storage().persistent().get(&DataKey::Approval(id))
}

pub fn write_approval(env: &Env, id: u32, operator: &Address) {
    env.storage()
        .persistent()
        .set(&DataKey::Approval(id), operator);
}

pub fn remove_approval(env: &Env, id: u32) {
    env.storage().persistent().remove(&DataKey::Approval(id));
}

pub fn read_approval_all(env: &Env, owner: &Address, operator: &Address) -> bool {
    let key = DataKey::ApprovalAll(ApprovalAll {
        owner: owner.clone(),
        operator: operator.clone(),
    });

    env.storage().persistent().get(&key).unwrap_or(false)
}

pub fn write_approval_all(env: &Env, owner: &Address, operator: &Address, approved: bool) {
    let key = DataKey::ApprovalAll(ApprovalAll {
        owner: owner.clone(),
        operator: operator.clone(),
    });

    env.storage().persistent().set(&key, &approved);
}
