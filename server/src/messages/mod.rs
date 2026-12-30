//! The messages the owner writes for the child, in Markdown. Devices read
//! them and mark which the child has read.

mod store;

use axum::extract::DefaultBodyLimit;
use axum::http::StatusCode;
use axum::routing::{get, put};
use axum::{Json, Router};
use serde::Deserialize;
use uuid::Uuid;

use crate::AppState;
use crate::auth::ManageMessages;
use crate::db::DbConn;
use crate::devices::DeviceTokenHolder;
use crate::error::AppError;
use crate::extract::{self, Path};

use store::{DeviceMessage, Message, MessageSummary};

const KB: usize = 1024;
/// Fits the longest text even when JSON escapes many of its characters.
const MAX_BODY: usize = 512 * KB;

/// The routes for devices, below `/api`. They are outside the gateway's session
/// and exempt from the CSRF layer. The gateway and that layer match exact paths,
/// so the ID of the message to mark is in the body.
pub const DEVICE_PATHS: [&str; 2] = [LIST_PATH, READ_PATH];
const LIST_PATH: &str = "/device/messages";
const READ_PATH: &str = "/device/messages/read";

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/messages", get(list).post(send))
        .route("/messages/{id}", get(find).put(change).delete(delete))
        .route(LIST_PATH, get(list_for_device))
        .route(READ_PATH, put(mark_read))
        .layer(DefaultBodyLimit::max(MAX_BODY))
}

/// The request as sent. A missing field counts as an empty one, so it gets the
/// same message.
#[derive(Deserialize)]
struct RawContent {
    #[serde(default)]
    title: String,
    #[serde(default)]
    text: String,
}

/// What the owner writes, valid and ready to be stored.
struct Content {
    title: String,
    /// Markdown.
    text: String,
}

impl TryFrom<RawContent> for Content {
    /// What is wrong, for the owner.
    type Error = &'static str;

    fn try_from(raw: RawContent) -> Result<Self, Self::Error> {
        let title = raw.title.trim();
        if title.is_empty() {
            return Err("The title is empty");
        }
        if title.chars().count() > 100 {
            return Err("The title is over 100 characters");
        }
        // PostgreSQL's text cannot hold it.
        if title.contains('\0') {
            return Err("The title contains a null character");
        }
        if raw.text.trim().is_empty() {
            return Err("The text is empty");
        }
        if raw.text.len() > 100 * KB {
            return Err("The text is over 100 KB");
        }
        if raw.text.contains('\0') {
            return Err("The text contains a null character");
        }
        Ok(Self {
            title: title.to_owned(),
            text: raw.text,
        })
    }
}

async fn list(
    _: ManageMessages,
    DbConn(mut conn): DbConn,
) -> Result<Json<Vec<MessageSummary>>, AppError> {
    Ok(Json(store::list(&mut conn).await?))
}

/// All at once with their texts, so a device needs no second request to show one.
async fn list_for_device(
    _: DeviceTokenHolder,
    DbConn(mut conn): DbConn,
) -> Result<Json<Vec<DeviceMessage>>, AppError> {
    Ok(Json(store::list_for_device(&mut conn).await?))
}

#[derive(Deserialize)]
struct ReadMessage {
    id: Uuid,
}

/// Succeeds for an unknown ID too: the owner has deleted that message.
async fn mark_read(
    _: DeviceTokenHolder,
    DbConn(mut conn): DbConn,
    extract::Json(ReadMessage { id }): extract::Json<ReadMessage>,
) -> Result<StatusCode, AppError> {
    store::mark_read(&mut conn, id).await?;
    Ok(StatusCode::NO_CONTENT)
}

async fn find(
    _: ManageMessages,
    Path(id): Path<Uuid>,
    DbConn(mut conn): DbConn,
) -> Result<Json<Message>, AppError> {
    store::find(&mut conn, id)
        .await?
        .map(Json)
        .ok_or(AppError::NotFound)
}

async fn send(
    _: ManageMessages,
    DbConn(mut conn): DbConn,
    extract::Json(raw): extract::Json<RawContent>,
) -> Result<(StatusCode, Json<MessageSummary>), AppError> {
    let content = Content::try_from(raw).map_err(AppError::BadRequest)?;
    let sent = store::insert(&mut conn, &content).await?;
    Ok((StatusCode::CREATED, Json(sent)))
}

/// Keeps the day it was sent.
async fn change(
    _: ManageMessages,
    Path(id): Path<Uuid>,
    DbConn(mut conn): DbConn,
    extract::Json(raw): extract::Json<RawContent>,
) -> Result<Json<Message>, AppError> {
    let content = Content::try_from(raw).map_err(AppError::BadRequest)?;
    store::update(&mut conn, id, &content)
        .await?
        .map(Json)
        .ok_or(AppError::NotFound)
}

/// Succeeds for an unknown ID too: that message is already deleted.
async fn delete(
    _: ManageMessages,
    Path(id): Path<Uuid>,
    DbConn(mut conn): DbConn,
) -> Result<StatusCode, AppError> {
    store::delete(&mut conn, id).await?;
    Ok(StatusCode::NO_CONTENT)
}
