import { navigate } from "@/lib/location"
import { useSendAssignment } from "./api"
import { AssignmentForm } from "./AssignmentForm"

export function NewAssignmentPage() {
  const send = useSendAssignment()

  return (
    <AssignmentForm
      heading="New assignment"
      action="Send"
      isPending={send.isPending}
      error={send.error}
      onSubmit={(content) =>
        send.mutate(content, { onSuccess: () => navigate("/assignments") })
      }
    />
  )
}
