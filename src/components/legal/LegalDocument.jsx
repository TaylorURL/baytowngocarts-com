import { Link } from "react-router-dom";
import PageHero from "../layout/PageHero.jsx";
import RouteMeta from "../shell/RouteMeta.jsx";
import Icon from "../ui/Icon.jsx";

/* "4. Data Sharing" is linked as #data-sharing, so renumbering keeps old links working. */
const anchorOf = (title) =>
  title
    .toLowerCase()
    .replace(/[^a-z]+/g, "-")
    .replace(/^-|-$/g, "");

const Contents = ({ sections }) => (
  <ol>
    {sections.map(({ title }) => (
      <li key={title}>
        <a
          href={`#${anchorOf(title)}`}
          className="flex min-h-11 items-center py-1.5 leading-snug underline-offset-4 hover:underline"
        >
          {title}
        </a>
      </li>
    ))}
  </ol>
);

/* A long numbered text with its contents list: folded above it on phones, beside it from lg. */
const LegalDocument = ({
  heading,
  updated,
  metadata,
  schema,
  sections,
  related,
}) => (
  <>
    <RouteMeta metadata={metadata} schema={schema} />
    <PageHero
      compact
      surface="night"
      heading={heading}
      crumbs={metadata.crumbs}
      description={`Last updated: ${updated}`}
    />
    <div data-theme="concrete">
      <div className="page-wrap pb-20 pt-8 lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-20 lg:pb-28 lg:pt-14">
        <details className="group mb-10 border-y border-[var(--border-strong)] lg:hidden">
          <summary className="flex min-h-12 items-center justify-between text-lg font-semibold">
            Contents
            <Icon
              name="chevron-down"
              aria-hidden="true"
              className="h-5 w-5 transition-transform duration-base group-open:rotate-180"
            />
          </summary>
          <nav aria-label="Contents" className="pb-3">
            <Contents sections={sections} />
          </nav>
        </details>
        <nav
          aria-label="Contents"
          className="sticky -mt-2.5 top-[calc(var(--header-height)+2.5rem)] hidden max-h-[calc(100dvh-var(--header-height)-5rem)] self-start overflow-y-auto lg:block"
        >
          <Contents sections={sections} />
        </nav>
        <div className="max-w-measure text-lg leading-relaxed [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4 [&_li]:mt-2 [&_p+p]:mt-5 [&_strong]:font-semibold [&_ul]:my-5 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:marker:text-race-600">
          {sections.map(({ title, body }) => (
            <section
              key={title}
              id={anchorOf(title)}
              aria-labelledby={`${anchorOf(title)}-heading`}
              className="mt-12 scroll-mt-10 first:mt-0"
            >
              <h2 id={`${anchorOf(title)}-heading`} className="text-block mb-4">
                {title}
              </h2>
              {body}
            </section>
          ))}
          <p className="mt-12 border-t border-[var(--border-strong)] pt-6">
            Read next: <Link to={related.to}>{related.label}</Link>
          </p>
        </div>
      </div>
    </div>
  </>
);

export default LegalDocument;
