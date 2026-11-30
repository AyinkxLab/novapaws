use crate::{contract::NonFungibleToken, contract::NonFungibleTokenClient, contract::MAX_SUPPLY};
use soroban_sdk::{
    testutils::{Address as _, Ledger as _},
    Address, Env, String,
};

fn setup() -> (Env, NonFungibleTokenClient<'static>, Address) {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(NonFungibleToken, ());
    let client = NonFungibleTokenClient::new(&env, &contract_id);
    let admin = Address::generate(&env);

    client.initialize(
        &admin,
        &String::from_str(&env, "NovaPaws"),
        &String::from_str(&env, "PAWS"),
    );

    (env, client, admin)
}

#[test]
fn initialize_sets_metadata_and_admin() {
    let (env, client, admin) = setup();

    assert_eq!(client.admin(), admin);
    assert_eq!(client.name(), String::from_str(&env, "NovaPaws"));
    assert_eq!(client.symbol(), String::from_str(&env, "PAWS"));
    assert_eq!(client.total_supply(), 0);
}

#[test]
#[should_panic(expected = "already initialized")]
fn initialize_twice_panics() {
    let (env, client, admin) = setup();
    client.initialize(
        &admin,
        &String::from_str(&env, "Again"),
        &String::from_str(&env, "AGN"),
    );
}

#[test]
fn mint_sets_owner_balance_and_uri() {
    let (env, client, _admin) = setup();
    let holder = Address::generate(&env);

    client.mint(&holder, &7);

    assert_eq!(client.owner(&7), Some(holder.clone()));
    assert_eq!(client.balance(&holder), 1);
    assert_eq!(client.total_supply(), 1);
    assert!(!client.token_uri(&7).is_empty());
}

#[test]
fn token_uri_depends_only_on_the_token_id() {
    let (env, client, _admin) = setup();
    let holder = Address::generate(&env);

    client.mint(&holder, &1);
    let uri = client.token_uri(&1);

    // The image must not move with the ledger the mint landed in.
    env.ledger()
        .set_sequence_number(env.ledger().sequence() + 100);
    assert_eq!(client.token_uri(&1), uri);
}

#[test]
#[should_panic(expected = "token already exists")]
fn mint_same_id_twice_panics() {
    let (env, client, _admin) = setup();
    let holder = Address::generate(&env);

    client.mint(&holder, &1);
    client.mint(&holder, &1);
}

fn fill_to_cap(env: &Env, client: &NonFungibleTokenClient) {
    let holder = Address::generate(env);
    for id in 1..=MAX_SUPPLY {
        client.mint(&holder, &id);
    }
}

#[test]
fn mint_up_to_the_supply_cap_succeeds() {
    let (env, client, _admin) = setup();
    fill_to_cap(&env, &client);

    assert_eq!(client.total_supply(), MAX_SUPPLY);
    assert!(client.owner(&MAX_SUPPLY).is_some());
}

#[test]
#[should_panic(expected = "max supply reached")]
fn mint_past_the_supply_cap_panics() {
    let (env, client, _admin) = setup();
    fill_to_cap(&env, &client);

    let holder = Address::generate(&env);
    client.mint(&holder, &(MAX_SUPPLY + 1));
}

#[test]
#[should_panic(expected = "max supply reached")]
fn mint_next_past_the_supply_cap_panics() {
    let (env, client, _admin) = setup();
    fill_to_cap(&env, &client);

    let holder = Address::generate(&env);
    client.mint_next(&holder);
}

#[test]
fn mint_next_hands_out_increasing_ids_once_per_address() {
    let (env, client, _admin) = setup();
    let first = Address::generate(&env);
    let second = Address::generate(&env);

    client.mint_next(&first);
    client.mint_next(&second);

    assert_eq!(client.owner(&1), Some(first.clone()));
    assert_eq!(client.owner(&2), Some(second.clone()));
    assert_eq!(client.total_supply(), 2);
}

#[test]
#[should_panic(expected = "already minted")]
fn mint_next_twice_from_one_address_panics() {
    let (env, client, _admin) = setup();
    let holder = Address::generate(&env);

    client.mint_next(&holder);
    client.mint_next(&holder);
}

#[test]
fn xfer_moves_the_token_and_balances() {
    let (env, client, _admin) = setup();
    let from = Address::generate(&env);
    let to = Address::generate(&env);

    client.mint(&from, &3);
    client.xfer(&from, &to, &3);

    assert_eq!(client.owner(&3), Some(to.clone()));
    assert_eq!(client.balance(&from), 0);
    assert_eq!(client.balance(&to), 1);
}

#[test]
#[should_panic(expected = "not the owner")]
fn xfer_by_non_owner_panics() {
    let (env, client, _admin) = setup();
    let owner = Address::generate(&env);
    let stranger = Address::generate(&env);
    let to = Address::generate(&env);

    client.mint(&owner, &4);
    client.xfer(&stranger, &to, &4);
}

#[test]
fn approved_operator_can_transfer() {
    let (env, client, _admin) = setup();
    let owner = Address::generate(&env);
    let operator = Address::generate(&env);
    let to = Address::generate(&env);

    client.mint(&owner, &5);
    client.appr(&owner, &operator, &5);

    assert_eq!(client.get_appr(&5), Some(operator.clone()));

    client.xfer_from(&operator, &owner, &to, &5);

    assert_eq!(client.owner(&5), Some(to.clone()));
    assert_eq!(client.get_appr(&5), None);
}

#[test]
#[should_panic(expected = "not approved")]
fn unapproved_spender_cannot_transfer() {
    let (env, client, _admin) = setup();
    let owner = Address::generate(&env);
    let spender = Address::generate(&env);
    let to = Address::generate(&env);

    client.mint(&owner, &6);
    client.xfer_from(&spender, &owner, &to, &6);
}

#[test]
fn blanket_approval_allows_transfer() {
    let (env, client, _admin) = setup();
    let owner = Address::generate(&env);
    let operator = Address::generate(&env);
    let to = Address::generate(&env);

    client.mint(&owner, &8);
    client.appr_all(&owner, &operator, &true);

    assert!(client.is_appr(&owner, &operator));

    client.xfer_from(&operator, &owner, &to, &8);

    assert_eq!(client.owner(&8), Some(to.clone()));
}

#[test]
fn burn_removes_the_token() {
    let (env, client, _admin) = setup();
    let holder = Address::generate(&env);

    client.mint(&holder, &9);
    assert_eq!(client.total_supply(), 1);

    client.burn(&9);

    assert_eq!(client.owner(&9), None);
    assert_eq!(client.balance(&holder), 0);
    assert_eq!(client.total_supply(), 0);
}

#[test]
fn set_admin_replaces_the_admin() {
    let (env, client, _admin) = setup();
    let next = Address::generate(&env);

    client.set_admin(&next);

    assert_eq!(client.admin(), next);
#[test]
#[should_panic]
fn set_admin_requires_current_admin_auth() {
    let (env, client, _admin) = setup();
    env.mock_auths(&[]);
    client.set_admin(&Address::generate(&env));
}

#[test]
#[should_panic]
fn mint_requires_admin_auth() {
    let (env, client, _admin) = setup();
    env.mock_auths(&[]);
    client.mint(&Address::generate(&env), &10);
}

}
