use axum::Router;
use axum::extract::FromRef;
use tower_sec_fetch::SecFetchLayer;

use crate::auth::Auth;
use crate::db::DbPool;

mod assignments;
pub mod auth;
pub mod config;
pub mod db;
mod devices;
pub mod error;
mod extract;
mod health;
mod programs;
pub mod schema;

/// What handlers share. Each field is extracted on its own with `State<T>`.
#[derive(Clone, FromRef)]
pub struct AppState {
    pub pool: DbPool,
    pub auth: Auth,
}

/// Every route.
pub fn app(state: AppState) -> Router {
    // Browsers send Fetch Metadata the page cannot forge, so requests another
    // site makes with the user's gateway session are rejected (CSRF). Requests
    // without it are rejected too: a browser that omits it can't be told apart
    // from a sibling-origin form post. Only the devices' routes are exempt: a
    // Spectrum sends none, and a browser never holds its token.
    let api = Router::new()
        .merge(programs::routes())
        .merge(devices::routes())
        .merge(assignments::routes())
        .layer(
            SecFetchLayer::new(|policy| {
                policy.reject_missing_metadata();
            })
            // Once for all paths: a second call would replace the first.
            .allowing([&programs::DEVICE_PATHS[..], &[assignments::DEVICE_PATH]].concat()),
        );
    Router::new()
        .merge(health::routes())
        .nest("/api", api)
        .with_state(state)
}
