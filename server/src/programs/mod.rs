//! The programs the devices submitted, as the owner reads them.

mod store;

use axum::routing::get;
use axum::{Json, Router};

use crate::AppState;
use crate::auth::ReadPrograms;
use crate::db::DbConn;
use crate::error::AppError;

use store::ProgramSummary;

pub fn routes() -> Router<AppState> {
    Router::new().route("/programs", get(list))
}

async fn list(
    _: ReadPrograms,
    DbConn(mut conn): DbConn,
) -> Result<Json<Vec<ProgramSummary>>, AppError> {
    Ok(Json(store::list(&mut conn).await?))
}
