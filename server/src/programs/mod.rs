//! The programs: devices submit them, and the owner reads them.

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

pub use submission::PATH as SUBMISSION_PATH;

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/programs", get(list))
        .route("/programs/{id}", get(find))
        .route(
            "/programs/{id}/versions/{number}/screenshot",
            get(screenshot),
        )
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

/// A device sent the file and only its signature was checked, so the browser
/// is told not to guess another type from its content.
async fn screenshot(
    _: ReadPrograms,
    Path((program_id, number)): Path<(Uuid, i32)>,
    DbConn(mut conn): DbConn,
) -> Result<impl IntoResponse, AppError> {
    let png = store::screenshot(&mut conn, program_id, number)
        .await?
        .ok_or(AppError::NotFound)?;
    Ok((
        [
            (CONTENT_TYPE, "image/png"),
            (X_CONTENT_TYPE_OPTIONS, "nosniff"),
        ],
        png,
    ))
}
