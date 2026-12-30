// @generated automatically by Diesel CLI.

pub mod program_tracker {
    diesel::table! {
        program_tracker.device_tokens (id) {
            id -> Uuid,
            name -> Text,
            token_hash -> Bytea,
            created_at -> Timestamptz,
            last_used_at -> Nullable<Timestamptz>,
        }
    }

    diesel::table! {
        program_tracker.messages (id) {
            id -> Uuid,
            title -> Text,
            text -> Text,
            sent_at -> Timestamptz,
            read -> Bool,
        }
    }

    diesel::table! {
        program_tracker.program_versions (id) {
            id -> Uuid,
            program_id -> Uuid,
            number -> Int4,
            listing -> Text,
            tape -> Nullable<Bytea>,
            screenshot -> Nullable<Bytea>,
            submitted_at -> Timestamptz,
        }
    }

    diesel::table! {
        program_tracker.programs (id) {
            id -> Uuid,
            name -> Text,
            language -> Text,
            created_at -> Timestamptz,
            favorite -> Bool,
        }
    }

    diesel::joinable!(program_versions -> programs (program_id));

    diesel::allow_tables_to_appear_in_same_query!(
        device_tokens,
        messages,
        program_versions,
        programs,
    );
}
