/* Dashboard layout classes shared by the widgets, their error state and the loading skeletons. */

/* stat strip: five cells divided by 1px gaps; 3 columns on tablets (last cell spans 2), 2 on phones */
export const stats =
  "grid grid-cols-5 gap-px overflow-hidden rounded-[14px] border border-line-color bg-line-color shadow-card md:max-[1200px]:grid-cols-3 max-md:grid-cols-2";
export const stat =
  "grid min-h-[122px] [align-content:start] gap-1.5 bg-primary-color px-5 py-4 md:max-[1200px]:last:[grid-column:span_2] max-md:min-h-[104px] max-md:p-3.5";
export const statWide = "max-md:[grid-column:span_2]";

/* widget grid: 3 columns, 2 on tablets, 1 on phones */
export const dash = "grid grid-flow-row-dense grid-cols-3 gap-4 md:max-[1200px]:grid-cols-2 max-md:grid-cols-1";
export const span2 = "[grid-column:span_2] max-md:[grid-column:auto]";
