use diesel::{
    ExpressionMethods, OptionalExtension, QueryDsl, QueryResult, Queryable, Selectable,
    SelectableHelper,
};
use diesel_async::{AsyncPgConnection, RunQueryDsl};
use serde::Serialize;
use time::OffsetDateTime;
use uuid::Uuid;

use super::Content;
use crate::schema::program_tracker::messages;

/// A message as the list shows it.
#[derive(Queryable, Selectable, Serialize)]
#[diesel(table_name = messages, check_for_backend(diesel::pg::Pg))]
#[serde(rename_all = "camelCase")]
pub struct MessageSummary {
    id: Uuid,
    title: String,
    #[serde(with = "time::serde::rfc3339")]
    sent_at: OffsetDateTime,
}

/// A message with its text.
#[derive(Queryable, Selectable, Serialize)]
#[diesel(table_name = messages, check_for_backend(diesel::pg::Pg))]
pub struct Message {
    #[serde(flatten)]
    #[diesel(embed)]
    summary: MessageSummary,
    text: String,
}

/// A message as a device sees it.
#[derive(Queryable, Selectable, Serialize)]
#[diesel(table_name = messages, check_for_backend(diesel::pg::Pg))]
pub struct DeviceMessage {
    #[serde(flatten)]
    #[diesel(embed)]
    message: Message,
    /// Whether the child has opened it.
    read: bool,
}

/// Newest first.
pub async fn list(conn: &mut AsyncPgConnection) -> QueryResult<Vec<MessageSummary>> {
    messages::table
        .select(MessageSummary::as_select())
        .order((messages::sent_at.desc(), messages::id))
        .load(conn)
        .await
}

/// Newest first.
pub async fn list_for_device(conn: &mut AsyncPgConnection) -> QueryResult<Vec<DeviceMessage>> {
    messages::table
        .select(DeviceMessage::as_select())
        .order((messages::sent_at.desc(), messages::id))
        .load(conn)
        .await
}

pub async fn find(conn: &mut AsyncPgConnection, id: Uuid) -> QueryResult<Option<Message>> {
    messages::table
        .find(id)
        .select(Message::as_select())
        .first(conn)
        .await
        .optional()
}

pub async fn insert(
    conn: &mut AsyncPgConnection,
    content: &Content,
) -> QueryResult<MessageSummary> {
    diesel::insert_into(messages::table)
        .values((
            messages::title.eq(&content.title),
            messages::text.eq(&content.text),
        ))
        .returning(MessageSummary::as_returning())
        .get_result(conn)
        .await
}

/// The message as changed, or `None` when none has this ID. One that was read
/// stays read.
pub async fn update(
    conn: &mut AsyncPgConnection,
    id: Uuid,
    content: &Content,
) -> QueryResult<Option<Message>> {
    diesel::update(messages::table.find(id))
        .set((
            messages::title.eq(&content.title),
            messages::text.eq(&content.text),
        ))
        .returning(Message::as_returning())
        .get_result(conn)
        .await
        .optional()
}

pub async fn mark_read(conn: &mut AsyncPgConnection, id: Uuid) -> QueryResult<()> {
    diesel::update(messages::table.find(id))
        .set(messages::read.eq(true))
        .execute(conn)
        .await?;
    Ok(())
}

pub async fn delete(conn: &mut AsyncPgConnection, id: Uuid) -> QueryResult<()> {
    diesel::delete(messages::table.find(id))
        .execute(conn)
        .await?;
    Ok(())
}
