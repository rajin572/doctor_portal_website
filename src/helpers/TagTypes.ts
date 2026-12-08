/** Cache tags for server fetches; server actions invalidate them with updateTag() after a write. */
const TagTypes = {
  doctors: "doctors",
  doctor: (id: string) => `doctor:${id}`,
  patients: "patients",
  dashboard: "dashboard",
  filterOptions: "filterOptions",
};

export default TagTypes;
