use crate::admin::{has_administrator, read_administrator, write_administrator};
use crate::approval::{
    read_approval, read_approval_all, remove_approval, write_approval, write_approval_all,
};
use crate::balance::{
    check_minted, increment_supply, read_balance, read_supply, write_balance, write_minted,
    WriteType,
};
use crate::event;
use crate::metadata::{
    read_name, read_symbol, read_token_uri, uri_for, write_name, write_symbol, write_token_uri,
};
use crate::owner::{check_owner, read_owner, remove_owner, write_owner};
use crate::storage_types::DataKey;
use soroban_sdk::{contract, contractimpl, Address, Env, String};

// Roughly one day and thirty days at five-second ledgers.
const TTL_THRESHOLD: u32 = 17_280;
const TTL_EXTEND_TO: u32 = 518_400;

/// Total number of tokens the contract will ever mint.
pub const MAX_SUPPLY: u32 = 100;

#[contract]
pub struct NonFungibleToken;

fn bump_instance(env: &Env) {
    env.storage()
        .instance()
        .extend_ttl(TTL_THRESHOLD, TTL_EXTEND_TO);
}

fn read_next_id(env: &Env) -> u32 {
    env.storage().instance().get(&DataKey::NextId).unwrap_or(1)
}

fn write_next_id(env: &Env, id: u32) {
    env.storage().instance().set(&DataKey::NextId, &id);
}

fn require_admin(env: &Env) -> Address {
    let admin = read_administrator(env);
    admin.require_auth();
    admin
}

fn create_token(env: &Env, to: &Address, id: u32) {
    write_balance(env, to, WriteType::Add);
    write_owner(env, id, to);
    increment_supply(env);

    let uri = uri_for(env, id);
    write_token_uri(env, id, &uri);

    event::mint(env, to, id);
    bump_instance(env);
}

#[contractimpl]
impl NonFungibleToken {
    /// Sets the administrator, name and symbol. Callable once.
    pub fn initialize(env: Env, admin: Address, name: String, symbol: String) {
        if has_administrator(&env) {
            panic!("already initialized");
        }

        admin.require_auth();

        write_administrator(&env, &admin);
        write_name(&env, &name);
        write_symbol(&env, &symbol);
        write_next_id(&env, 1);
        bump_instance(&env);
    }

    pub fn admin(env: Env) -> Address {
        read_administrator(&env)
    }

    /// Hands the administrator role to `new_admin`. Requires the current admin.
    pub fn set_admin(env: Env, new_admin: Address) {
        let admin = require_admin(&env);

        write_administrator(&env, &new_admin);

        event::set_admin(&env, &admin, &new_admin);
        bump_instance(&env);
    }

    pub fn name(env: Env) -> String {
        read_name(&env)
    }

    pub fn symbol(env: Env) -> String {
        read_symbol(&env)
    }

    pub fn token_uri(env: Env, id: u32) -> String {
        read_token_uri(&env, id)
    }

    /// Number of live tokens.
    pub fn total_supply(env: Env) -> u32 {
        read_supply(&env)
    }

    pub fn balance(env: Env, owner: Address) -> u32 {
        read_balance(&env, &owner)
    }

    pub fn owner(env: Env, id: u32) -> Option<Address> {
        read_owner(&env, id)
    }

    /// Mints `id` to `to`. Requires the administrator.
    pub fn mint(env: Env, to: Address, id: u32) {
        require_admin(&env);
        assert!(read_supply(&env) < MAX_SUPPLY, "max supply reached");

        if read_owner(&env, id).is_some() {
            panic!("token already exists");
        }

        create_token(&env, &to, id);

        if id >= read_next_id(&env) {
            write_next_id(&env, id + 1);
        }
    }

    /// Mints the next unused id to `to`, once per address.
    pub fn mint_next(env: Env, to: Address) {
        to.require_auth();
        assert!(read_supply(&env) < MAX_SUPPLY, "max supply reached");

        check_minted(&env, &to);
        write_minted(&env, &to);

        let id = read_next_id(&env);
        write_next_id(&env, id + 1);

        create_token(&env, &to, id);
    }

    /// Approves `operator` for one token.
    pub fn appr(env: Env, owner: Address, operator: Address, id: u32) {
        owner.require_auth();
        check_owner(&env, &owner, id);

        write_approval(&env, id, &operator);

        event::approve(&env, &owner, &operator, id);
        bump_instance(&env);
    }

    /// Approves or revokes `operator` for every token `owner` holds.
    pub fn appr_all(env: Env, owner: Address, operator: Address, approved: bool) {
        owner.require_auth();

        write_approval_all(&env, &owner, &operator, approved);

        event::approve_all(&env, &owner, &operator, approved);
        bump_instance(&env);
    }

    pub fn get_appr(env: Env, id: u32) -> Option<Address> {
        read_approval(&env, id)
    }

    pub fn is_appr(env: Env, owner: Address, operator: Address) -> bool {
        read_approval_all(&env, &owner, &operator)
    }

    /// Transfers `id` from `from` to `to`.
    pub fn xfer(env: Env, from: Address, to: Address, id: u32) {
        from.require_auth();
        check_owner(&env, &from, id);

        write_owner(&env, id, &to);
        write_balance(&env, &from, WriteType::Remove);
        write_balance(&env, &to, WriteType::Add);
        remove_approval(&env, id);

        event::transfer(&env, &from, &to, id);
        bump_instance(&env);
    }

    /// Transfers `id` using an approval granted to `spender`.
    pub fn xfer_from(env: Env, spender: Address, from: Address, to: Address, id: u32) {
        spender.require_auth();
        check_owner(&env, &from, id);

        let approved = read_approval(&env, id)
            .map(|a| a == spender)
            .unwrap_or(false)
            || read_approval_all(&env, &from, &spender);

        if !approved {
            panic!("not approved");
        }

        write_owner(&env, id, &to);
        write_balance(&env, &from, WriteType::Remove);
        write_balance(&env, &to, WriteType::Add);
        remove_approval(&env, id);

        event::transfer(&env, &from, &to, id);
        bump_instance(&env);
    }

    /// Burns `id`. Requires the administrator.
    pub fn burn(env: Env, id: u32) {
        require_admin(&env);

        let from = read_owner(&env, id).expect("token does not exist");

        remove_owner(&env, id);
        env.storage().persistent().remove(&DataKey::Uri(id));
        remove_approval(&env, id);
        write_balance(&env, &from, WriteType::Remove);

        let supply = read_supply(&env).saturating_sub(1);
        env.storage().instance().set(&DataKey::Supply, &supply);

        event::burn(&env, &from, id);
        bump_instance(&env);
    }
}
