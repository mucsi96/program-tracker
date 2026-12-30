use diesel::{
    ExpressionMethods, OptionalExtension, QueryDsl, QueryResult, Queryable, Selectable,
    SelectableHelper,
};
use diesel_async::{AsyncPgConnection, RunQueryDsl};
use serde::Serialize;
use time::OffsetDateTime;
use uuid::Uuid;

use super::Content;
use crate::schema::program_tracker::assignments;

/// An assignment as the list shows it.
#[derive(Queryable, Selectable, Serialize)]
#[diesel(table_name = assignments, check_for_backend(diesel::pg::Pg))]
#[serde(rename_all = "camelCase")]
pub struct AssignmentSummary {
    id: Uuid,
    title: String,
    #[serde(with = "time::serde::rfc3339")]
    sent_at: OffsetDateTime,
}

/// An assignment with its text.
#[derive(Queryable, Selectable, Serialize)]
#[diesel(table_name = assignments, check_for_backend(diesel::pg::Pg))]
pub struct Assignment {
    #[serde(flatten)]
    #[diesel(embed)]
    summary: AssignmentSummary,
    text: String,
}

/// Newest first.
pub async fn list(conn: &mut AsyncPgConnection) -> QueryResult<Vec<AssignmentSummary>> {
    assignments::table
        .select(AssignmentSummary::as_select())
        .order((assignments::sent_at.desc(), assignments::id))
        .load(conn)
        .await
}

/// Newest first.
pub async fn list_with_texts(conn: &mut AsyncPgConnection) -> QueryResult<Vec<Assignment>> {
    assignments::table
        .select(Assignment::as_select())
        .order((assignments::sent_at.desc(), assignments::id))
        .load(conn)
        .await
}

pub async fn find(conn: &mut AsyncPgConnection, id: Uuid) -> QueryResult<Option<Assignment>> {
    assignments::table
        .find(id)
        .select(Assignment::as_select())
        .first(conn)
        .await
        .optional()
}

pub async fn insert(
    conn: &mut AsyncPgConnection,
    content: &Content,
) -> QueryResult<AssignmentSummary> {
    diesel::insert_into(assignments::table)
        .values((
            assignments::title.eq(&content.title),
            assignments::text.eq(&content.text),
        ))
        .returning(AssignmentSummary::as_returning())
        .get_result(conn)
        .await
}

/// The assignment as changed, or `None` when none has this ID.
pub async fn update(
    conn: &mut AsyncPgConnection,
    id: Uuid,
    content: &Content,
) -> QueryResult<Option<Assignment>> {
    diesel::update(assignments::table.find(id))
        .set((
            assignments::title.eq(&content.title),
            assignments::text.eq(&content.text),
        ))
        .returning(Assignment::as_returning())
        .get_result(conn)
        .await
        .optional()
}

pub async fn delete(conn: &mut AsyncPgConnection, id: Uuid) -> QueryResult<()> {
    diesel::delete(assignments::table.find(id))
        .execute(conn)
        .await?;
    Ok(())
}
