//! The programs as a device sees them: all of them, favorite or not, ready to
//! be opened.

use axum::routing::get;
use axum::{Json, Router};

use super::store::{self, LibraryProgram};
use crate::AppState;
use crate::db::DbConn;
use crate::devices::DeviceTokenHolder;
use crate::error::AppError;

/// Only for devices, so it is outside the gateway's session and exempt from
/// the CSRF layer.
pub const PATH: &str = "/device/programs";

pub fn routes() -> Router<AppState> {
    Router::new().route(PATH, get(list))
}

async fn list(
    _: DeviceTokenHolder,
    DbConn(mut conn): DbConn,
) -> Result<Json<Vec<LibraryProgram>>, AppError> {
    Ok(Json(store::library(&mut conn).await?))
}
