//! What a device saves or sends: a program's listing with an optional tape and
//! screenshot. It becomes the program's next version, unless the listing is
//! still the latest one. Sending also marks the program as favorite.

use axum::extract::DefaultBodyLimit;
use axum::http::StatusCode;
use axum::routing::post;
use axum::{Json, Router};
use base64::Engine;
use base64::engine::general_purpose::STANDARD;
use serde::{Deserialize, Serialize};

use super::library;
use super::store::{self, Stored};
use crate::AppState;
use crate::db::DbConn;
use crate::devices::DeviceTokenHolder;
use crate::error::AppError;
use crate::extract;

/// Only for devices, so it is outside the gateway's session and exempt from
/// the CSRF layer.
pub const PATH: &str = "/device/submissions";

const KB: usize = 1024;
/// Fits every part at its own limit, two of them in base64.
const MAX_BODY: usize = 512 * KB;
const PNG_SIGNATURE: &[u8] = b"\x89PNG\r\n\x1a\n";

pub fn routes() -> Router<AppState> {
    Router::new()
        .route(library::PATH, post(save))
        .route(PATH, post(send))
        .layer(DefaultBodyLimit::max(MAX_BODY))
}

/// The request as sent. A missing text counts as an empty one, so it gets the
/// same message.
#[derive(Deserialize)]
struct RawSubmission {
    #[serde(default)]
    name: String,
    #[serde(default)]
    language: String,
    #[serde(default)]
    listing: String,
    tape: Option<String>,
    screenshot: Option<String>,
}

/// A valid submission, ready to be stored.
pub struct Submission {
    pub name: String,
    pub language: Language,
    pub listing: String,
    /// A TAP file.
    pub tape: Option<Vec<u8>>,
    /// A PNG.
    pub screenshot: Option<Vec<u8>>,
}

#[derive(Clone, Copy)]
pub enum Language {
    SinclairBasic,
}

impl Language {
    fn parse(language: &str) -> Option<Self> {
        match language {
            "sinclair-basic" => Some(Self::SinclairBasic),
            _ => None,
        }
    }

    pub fn as_str(self) -> &'static str {
        match self {
            Self::SinclairBasic => "sinclair-basic",
        }
    }
}

impl TryFrom<RawSubmission> for Submission {
    /// What is wrong, for the person at the device.
    type Error = &'static str;

    fn try_from(raw: RawSubmission) -> Result<Self, Self::Error> {
        let name = raw.name.trim();
        if name.is_empty() {
            return Err("The name is empty");
        }
        if name.chars().count() > 100 {
            return Err("The name is over 100 characters");
        }
        // PostgreSQL's text cannot hold it.
        if name.contains('\0') {
            return Err("The name contains a null character");
        }
        let language = Language::parse(&raw.language).ok_or("The language is unknown")?;
        if raw.listing.is_empty() {
            return Err("The listing is empty");
        }
        if raw.listing.len() > 100 * KB {
            return Err("The listing is over 100 KB");
        }
        if raw.listing.contains('\0') {
            return Err("The listing contains a null character");
        }
        let tape = decode(raw.tape).map_err(|_| "The tape is not valid base64")?;
        if tape.as_ref().is_some_and(|tape| tape.len() > 64 * KB) {
            return Err("The tape is over 64 KB");
        }
        let screenshot =
            decode(raw.screenshot).map_err(|_| "The screenshot is not valid base64")?;
        if let Some(png) = &screenshot {
            if !png.starts_with(PNG_SIGNATURE) {
                return Err("The screenshot is not a PNG");
            }
            if png.len() > 200 * KB {
                return Err("The screenshot is over 200 KB");
            }
        }
        Ok(Self {
            name: name.to_owned(),
            language,
            listing: raw.listing,
            tape,
            screenshot,
        })
    }
}

fn decode(file: Option<String>) -> Result<Option<Vec<u8>>, base64::DecodeError> {
    file.map(|encoded| STANDARD.decode(encoded)).transpose()
}

#[derive(Serialize)]
struct Submitted {
    name: String,
    version: i32,
}

async fn save(
    _: DeviceTokenHolder,
    DbConn(mut conn): DbConn,
    extract::Json(raw): extract::Json<RawSubmission>,
) -> Result<(StatusCode, Json<Submitted>), AppError> {
    let submission = Submission::try_from(raw).map_err(AppError::BadRequest)?;
    let stored = store::submit(&mut conn, &submission).await?;
    Ok(answer(submission, stored))
}

async fn send(
    _: DeviceTokenHolder,
    DbConn(mut conn): DbConn,
    extract::Json(raw): extract::Json<RawSubmission>,
) -> Result<(StatusCode, Json<Submitted>), AppError> {
    let submission = Submission::try_from(raw).map_err(AppError::BadRequest)?;
    let stored = store::submit_as_favorite(&mut conn, &submission).await?;
    Ok(answer(submission, stored))
}

/// 201 for a new version and 200 for an unchanged listing.
fn answer(submission: Submission, stored: Stored) -> (StatusCode, Json<Submitted>) {
    let (status, version) = match stored {
        Stored::NewVersion(number) => (StatusCode::CREATED, number),
        Stored::Unchanged(number) => (StatusCode::OK, number),
    };
    (
        status,
        Json(Submitted {
            name: submission.name,
            version,
        }),
    )
}
