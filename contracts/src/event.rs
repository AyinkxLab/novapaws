use soroban_sdk::{symbol_short, Address, Env};

pub(crate) fn transfer(env: &Env, from: &Address, to: &Address, id: u32) {
    env.events()
        .publish((symbol_short!("transfer"), from.clone(), to.clone()), id);
}

pub(crate) fn set_admin(env: &Env, admin: &Address, new_admin: &Address) {
    env.events().publish(
        (symbol_short!("set_admin"), admin.clone()),
        new_admin.clone(),
    );
}

pub(crate) fn mint(env: &Env, to: &Address, id: u32) {
    env.events()
        .publish((symbol_short!("mint"), to.clone()), id);
}

pub(crate) fn burn(env: &Env, from: &Address, id: u32) {
    env.events()
        .publish((symbol_short!("burn"), from.clone()), id);
}

pub(crate) fn approve(env: &Env, owner: &Address, operator: &Address, id: u32) {
    env.events()
        .publish((symbol_short!("appr"), owner.clone(), operator.clone()), id);
}

pub(crate) fn approve_all(env: &Env, owner: &Address, operator: &Address, approved: bool) {
    env.events().publish(
        (symbol_short!("appr_all"), owner.clone(), operator.clone()),
        approved,
    );
}
