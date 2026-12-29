//! The programs: devices store, read and mark them, and the owner reads the favorites.

mod library;
mod store;
mod submission;

use axum::http::header::{CONTENT_TYPE, X_CONTENT_TYPE_OPTIONS};
use axum::response::IntoResponse;
use axum::routing::get;
use axum::{Json, Router};
use uuid::Uuid;

use crate::AppState;
use crate::auth::ReadPrograms;
use crate::db::DbConn;
use crate::error::AppError;
use crate::extract::Path;

use store::{Program, ProgramSummary};

/// The routes for devices, below `/api`.
pub const DEVICE_PATHS: [&str; 3] = [library::PATH, library::FAVORITE_PATH, submission::PATH];

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/programs", get(list))
        .route("/programs/{id}", get(find))
        .route(
            "/programs/{id}/versions/{number}/screenshot",
            get(screenshot),
        )
        .route("/programs/{id}/versions/{number}/tape", get(tape))
        .merge(library::routes())
        .merge(submission::routes())
}

async fn list(
    _: ReadPrograms,
    DbConn(mut conn): DbConn,
) -> Result<Json<Vec<ProgramSummary>>, AppError> {
    Ok(Json(store::list(&mut conn).await?))
}

async fn find(
    _: ReadPrograms,
    Path(id): Path<Uuid>,
    DbConn(mut conn): DbConn,
) -> Result<Json<Program>, AppError> {
    store::find(&mut conn, id)
        .await?
        .map(Json)
        .ok_or(AppError::NotFound)
}

async fn screenshot(
    _: ReadPrograms,
    Path((program_id, number)): Path<(Uuid, i32)>,
    DbConn(mut conn): DbConn,
) -> Result<impl IntoResponse, AppError> {
    let png = store::screenshot(&mut conn, program_id, number)
        .await?
        .ok_or(AppError::NotFound)?;
    Ok(file("image/png", png))
}

async fn tape(
    _: ReadPrograms,
    Path((program_id, number)): Path<(Uuid, i32)>,
    DbConn(mut conn): DbConn,
) -> Result<impl IntoResponse, AppError> {
    let tap = store::tape(&mut conn, program_id, number)
        .await?
        .ok_or(AppError::NotFound)?;
    Ok(file("application/octet-stream", tap))
}

/// A device sent the file and its content was hardly checked, so the browser
/// is told not to guess another type from it.
fn file(content_type: &'static str, content: Vec<u8>) -> impl IntoResponse {
    (
        [
            (CONTENT_TYPE, content_type),
            (X_CONTENT_TYPE_OPTIONS, "nosniff"),
        ],
        content,
    )
}
