import { navigate } from "@/lib/location"
import { useChangeMessage } from "./api"
import { LoadedMessage } from "./LoadedMessage"
import { MessageForm } from "./MessageForm"

export function EditMessagePage({ id }: { id: string }) {
  const change = useChangeMessage(id)

  return (
    <LoadedMessage id={id}>
      {(message) => (
        <MessageForm
          heading="Edit message"
          action="Save"
          initial={message}
          isPending={change.isPending}
          error={change.error}
          onSubmit={(content) =>
            change.mutate(content, {
              onSuccess: () => navigate(`/messages/${id}`),
            })
          }
        />
      )}
    </LoadedMessage>
  )
}
