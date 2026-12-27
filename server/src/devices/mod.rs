//! The devices that submit programs: the owner creates, lists and revokes
//! their tokens. A token is shown once, at creation; only its SHA-256 is stored.
//! Devices authenticate with it through `DeviceTokenHolder`.

mod store;

use axum::extract::{FromRef, FromRequestParts};
use axum::http::StatusCode;
use axum::http::request::Parts;
use axum::routing::{delete, get};
use axum::{Json, Router};
use base64::Engine;
use base64::engine::general_purpose::URL_SAFE_NO_PAD;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use uuid::Uuid;

use crate::AppState;
use crate::auth::{ManageDevices, bearer_token};
use crate::db::{DbConn, DbPool};
use crate::error::AppError;
use crate::extract::{self, Path};

use store::DeviceToken;

pub fn routes() -> Router<AppState> {
    Router::new()
        .route("/device-tokens", get(list).post(create))
        .route("/device-tokens/{id}", delete(revoke))
}

#[derive(Deserialize)]
struct NewDeviceToken {
    name: DeviceName,
}

/// A device's name, trimmed and not empty.
#[derive(Deserialize)]
#[serde(try_from = "String")]
struct DeviceName(String);

impl TryFrom<String> for DeviceName {
    type Error = &'static str;

    fn try_from(name: String) -> Result<Self, Self::Error> {
        match name.trim() {
            "" => Err("name is required"),
            name => Ok(Self(name.to_owned())),
        }
    }
}

/// The only response that carries the token itself.
#[derive(Serialize)]
struct CreatedDeviceToken {
    #[serde(flatten)]
    record: DeviceToken,
    token: String,
}

async fn list(
    _: ManageDevices,
    DbConn(mut conn): DbConn,
) -> Result<Json<Vec<DeviceToken>>, AppError> {
    Ok(Json(store::list(&mut conn).await?))
}

async fn create(
    _: ManageDevices,
    DbConn(mut conn): DbConn,
    extract::Json(NewDeviceToken { name }): extract::Json<NewDeviceToken>,
) -> Result<(StatusCode, Json<CreatedDeviceToken>), AppError> {
    let token = generate_token()?;
    let record = store::insert(&mut conn, &name.0, &hash(&token)).await?;
    Ok((
        StatusCode::CREATED,
        Json(CreatedDeviceToken { record, token }),
    ))
}

/// Succeeds for an unknown ID too: that token is already revoked.
async fn revoke(
    _: ManageDevices,
    Path(id): Path<Uuid>,
    DbConn(mut conn): DbConn,
) -> Result<StatusCode, AppError> {
    store::delete(&mut conn, id).await?;
    Ok(StatusCode::NO_CONTENT)
}

/// Extracting it proves the caller holds a device token, and records its use.
/// Any other token, a sign-in's included, is unauthorized.
pub struct DeviceTokenHolder;

impl<S> FromRequestParts<S> for DeviceTokenHolder
where
    DbPool: FromRef<S>,
    S: Send + Sync,
{
    type Rejection = AppError;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, AppError> {
        let bearer = bearer_token(parts).await?;
        let DbConn(mut conn) = DbConn::from_request_parts(parts, state).await?;
        if store::record_use(&mut conn, &hash(bearer.token())).await? {
            Ok(Self)
        } else {
            Err(AppError::Unauthorized)
        }
    }
}

/// 32 random bytes from the operating system, base64url-encoded.
fn generate_token() -> Result<String, AppError> {
    let mut bytes = [0u8; 32];
    getrandom::fill(&mut bytes).map_err(|error| AppError::Internal(error.into()))?;
    Ok(URL_SAFE_NO_PAD.encode(bytes))
}

/// What is stored instead of the token. A random 256-bit token needs no salt
/// or slow hash.
fn hash(token: &str) -> Vec<u8> {
    Sha256::digest(token.as_bytes()).to_vec()
}
