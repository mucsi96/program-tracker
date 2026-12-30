import { navigate } from "@/lib/location"
import { useSendMessage } from "./api"
import { MessageForm } from "./MessageForm"

export function NewMessagePage() {
  const send = useSendMessage()

  return (
    <MessageForm
      heading="New message"
      action="Send"
      isPending={send.isPending}
      error={send.error}
      onSubmit={(content) =>
        send.mutate(content, { onSuccess: () => navigate("/messages") })
      }
    />
  )
}
