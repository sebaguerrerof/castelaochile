/** The design has no entrance animation between pages, so the template only passes the page through. */
export default function Template({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>;
}
