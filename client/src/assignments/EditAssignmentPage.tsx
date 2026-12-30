import { navigate } from "@/lib/location"
import { useChangeAssignment } from "./api"
import { AssignmentForm } from "./AssignmentForm"
import { LoadedAssignment } from "./LoadedAssignment"

export function EditAssignmentPage({ id }: { id: string }) {
  const change = useChangeAssignment(id)

  return (
    <LoadedAssignment id={id}>
      {(assignment) => (
        <AssignmentForm
          heading="Edit assignment"
          action="Save"
          initial={assignment}
          isPending={change.isPending}
          error={change.error}
          onSubmit={(content) =>
            change.mutate(content, {
              onSuccess: () => navigate(`/assignments/${id}`),
            })
          }
        />
      )}
    </LoadedAssignment>
  )
}
