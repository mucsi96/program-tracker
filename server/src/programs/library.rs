//! The programs as a device sees them: all of them, favorite or not, ready to
//! be opened. It also marks which of them the owner sees.

use axum::http::StatusCode;
use axum::routing::{get, put};
use axum::{Json, Router};
use serde::Deserialize;
use uuid::Uuid;

use super::store::{self, LibraryProgram};
use crate::AppState;
use crate::db::DbConn;
use crate::devices::DeviceTokenHolder;
use crate::error::AppError;
use crate::extract;

// Only for devices, so they are outside the gateway's session and exempt from
// the CSRF layer. The gateway and that layer match exact paths, so the ID of
// the program to mark is in the body.
pub const PATH: &str = "/device/programs";
pub const FAVORITE_PATH: &str = "/device/programs/favorite";

pub fn routes() -> Router<AppState> {
    Router::new()
        .route(PATH, get(list))
        .route(FAVORITE_PATH, put(mark))
}

async fn list(
    _: DeviceTokenHolder,
    DbConn(mut conn): DbConn,
) -> Result<Json<Vec<LibraryProgram>>, AppError> {
    Ok(Json(store::library(&mut conn).await?))
}

/// The wanted state, not a toggle, so a device can safely repeat the request.
#[derive(Deserialize)]
struct Mark {
    id: Uuid,
    favorite: bool,
}

async fn mark(
    _: DeviceTokenHolder,
    DbConn(mut conn): DbConn,
    extract::Json(Mark { id, favorite }): extract::Json<Mark>,
) -> Result<StatusCode, AppError> {
    if store::set_favorite(&mut conn, id, favorite).await? {
        Ok(StatusCode::NO_CONTENT)
    } else {
        Err(AppError::NotFound)
    }
}
