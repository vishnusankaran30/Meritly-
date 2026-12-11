import type { SVGProps } from "react";

// Small inline outline icons: no icon library, and they work offline.
function Icon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    />
  );
}

export const HomeIcon = () => (
  <Icon><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /></Icon>
);
export const LibraryIcon = () => (
  <Icon><path d="M4 5h4v15H4zM10 5h4v15h-4z" /><path d="m16 6 3.5-1 3 14-3.5 1z" /></Icon>
);
export const SearchIcon = () => (
  <Icon><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Icon>
);
export const NotesIcon = () => (
  <Icon><path d="M6 3h9l4 4v14H6z" /><path d="M9 12h7M9 16h5" /></Icon>
);
export const ProgressIcon = () => (
  <Icon><path d="M5 20v-8M12 20V4M19 20v-11" /></Icon>
);
export const BellIcon = () => (
  <Icon><path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4z" /><path d="M10 21h4" /></Icon>
);
