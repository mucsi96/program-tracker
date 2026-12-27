use diesel::dsl::now;
use diesel::{ExpressionMethods, QueryDsl, QueryResult, Queryable, Selectable, SelectableHelper};
use diesel_async::{AsyncPgConnection, RunQueryDsl};
use serde::Serialize;
use time::OffsetDateTime;
use uuid::Uuid;

use crate::schema::program_tracker::device_tokens;

/// A device token as the owner sees it in the list: never its value or hash.
#[derive(Queryable, Selectable, Serialize)]
#[diesel(table_name = device_tokens, check_for_backend(diesel::pg::Pg))]
#[serde(rename_all = "camelCase")]
pub struct DeviceToken {
    id: Uuid,
    name: String,
    #[serde(with = "time::serde::rfc3339")]
    created_at: OffsetDateTime,
    #[serde(with = "time::serde::rfc3339::option")]
    last_used_at: Option<OffsetDateTime>,
}

/// Newest first.
pub async fn list(conn: &mut AsyncPgConnection) -> QueryResult<Vec<DeviceToken>> {
    device_tokens::table
        .select(DeviceToken::as_select())
        .order((device_tokens::created_at.desc(), device_tokens::id))
        .load(conn)
        .await
}

pub async fn insert(
    conn: &mut AsyncPgConnection,
    name: &str,
    token_hash: &[u8],
) -> QueryResult<DeviceToken> {
    diesel::insert_into(device_tokens::table)
        .values((
            device_tokens::name.eq(name),
            device_tokens::token_hash.eq(token_hash),
        ))
        .returning(DeviceToken::as_returning())
        .get_result(conn)
        .await
}

/// Deletes the token with this ID, if there is one.
pub async fn delete(conn: &mut AsyncPgConnection, id: Uuid) -> QueryResult<()> {
    diesel::delete(device_tokens::table.find(id))
        .execute(conn)
        .await?;
    Ok(())
}

/// Sets the last use of the token with this hash to now. False when there is none.
pub async fn record_use(conn: &mut AsyncPgConnection, token_hash: &[u8]) -> QueryResult<bool> {
    let updated =
        diesel::update(device_tokens::table.filter(device_tokens::token_hash.eq(token_hash)))
            .set(device_tokens::last_used_at.eq(now))
            .execute(conn)
            .await?;
    Ok(updated > 0)
}
