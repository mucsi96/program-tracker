use axum::Json;
use axum::extract::rejection::{JsonRejection, PathRejection};
use axum::http::{StatusCode, header};
use axum::response::{IntoResponse, Response};
use diesel_async::pooled_connection::bb8::RunError;
use serde::Serialize;

type Source = Box<dyn std::error::Error + Send + Sync>;

/// Every failure a request can end in. The response never carries the source.
#[derive(Debug, thiserror::Error)]
pub enum AppError {
    /// Says what is wrong with the request.
    #[error("bad request: {0}")]
    BadRequest(&'static str),
    #[error("missing or invalid access token")]
    Unauthorized,
    #[error("access token lacks the required scope or role")]
    Forbidden,
    #[error("not found")]
    NotFound,
    #[error("the request is too large")]
    TooLarge,
    #[error("a dependency is unavailable: {0}")]
    Unavailable(Source),
    #[error("internal error: {0}")]
    Internal(Source),
}

/// No connection within the pool's timeout, or the database refused one.
impl From<RunError> for AppError {
    fn from(error: RunError) -> Self {
        Self::Unavailable(error.into())
    }
}

impl From<diesel::result::Error> for AppError {
    fn from(error: diesel::result::Error) -> Self {
        Self::Internal(error.into())
    }
}

/// An address whose parameters don't parse, such as an ID that is no UUID,
/// names nothing. Any other rejection means the route is declared wrong.
impl From<PathRejection> for AppError {
    fn from(rejection: PathRejection) -> Self {
        match rejection.status() {
            StatusCode::BAD_REQUEST => Self::NotFound,
            _ => Self::Internal(rejection.into()),
        }
    }
}

/// The body is over the route's limit or not the JSON the route expects.
impl From<JsonRejection> for AppError {
    fn from(rejection: JsonRejection) -> Self {
        match rejection.status() {
            StatusCode::PAYLOAD_TOO_LARGE => Self::TooLarge,
            _ => Self::BadRequest("Bad request"),
        }
    }
}

#[derive(Serialize)]
struct ErrorBody {
    error: &'static str,
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, error) = match &self {
            Self::BadRequest(message) => (StatusCode::BAD_REQUEST, *message),
            Self::Unauthorized => (StatusCode::UNAUTHORIZED, "Unauthorized"),
            Self::Forbidden => (StatusCode::FORBIDDEN, "Forbidden"),
            Self::NotFound => (StatusCode::NOT_FOUND, "Not found"),
            Self::TooLarge => (StatusCode::PAYLOAD_TOO_LARGE, "The request is too large"),
            Self::Unavailable(_) => {
                tracing::warn!(error = %self);
                (StatusCode::SERVICE_UNAVAILABLE, "Service unavailable")
            }
            Self::Internal(_) => {
                tracing::error!(error = %self);
                (StatusCode::INTERNAL_SERVER_ERROR, "Internal server error")
            }
        };
        let body = Json(ErrorBody { error });
        if let Self::Unauthorized = self {
            (status, [(header::WWW_AUTHENTICATE, "Bearer")], body).into_response()
        } else {
            (status, body).into_response()
        }
    }
}
