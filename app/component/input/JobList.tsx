import { Job } from "@/types/jobs";
import JobCard from "../card/JobsCard";

type JobListProps = {
  jobs: Job[];
  onDelete?: (id: string) => void;
  deletingId?: string | null;
};

export default function JobList({ jobs, onDelete, deletingId }: JobListProps) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {jobs.map((job) => (
        <JobCard
          key={job.id}
          job={job}
          onDelete={onDelete}
          deleting={deletingId === job.id}
        />
      ))}
    </div>
  );
}
