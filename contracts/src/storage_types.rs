use soroban_sdk::{contracttype, Address};

/// Storage keys. Instance entries hold the token-wide state; everything
/// keyed by an address or a token id lives in persistent storage.
#[derive(Clone)]
#[contracttype]
pub enum DataKey {
    Admin,
    Name,
    Symbol,
    Supply,
    NextId,
    Uri(u32),
    Owner(u32),
    Balance(Address),
    Minted(Address),
    Approval(u32),
    ApprovalAll(ApprovalAll),
}

#[derive(Clone)]
#[contracttype]
pub struct ApprovalAll {
    pub owner: Address,
    pub operator: Address,
}
