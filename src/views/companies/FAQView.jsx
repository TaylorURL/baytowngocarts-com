import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Button from "../../components/ui/Button.jsx";
import Icon from "../../components/ui/Icon.jsx";
import Wing from "../../components/ui/Wing.jsx";
import PageHero from "../../components/layout/PageHero.jsx";
import TopicRail from "../../components/faqs/TopicRail.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import useHydrated from "../../hooks/rendering/useHydrated.js";
import useSectionSpy from "../../hooks/scroll/useSectionSpy.js";
import { CONTACT_INFO } from "../../constants/businesses/BusinessConstants.js";
import { FAQ_SECTIONS, FAQS } from "../../constants/faqs/FAQConstants.js";
import { KART_CLASSES } from "../../constants/home/RacingConstants.js";

export const metadata = {
  title: "Go-Kart FAQ | Age, Height & Rules at Speedway 146",
  description:
    "Height and age limits, what to wear, how long a heat runs, whether you can bring your own food, and the rest of what people ask first.",
  canonical: "/faq",
  heroImage: "/images/21.webp",
  heroImageTall: "/images/21-phone.webp",
  robots: "index, follow",
  crumbs: [{ name: "FAQ", path: "/faq" }],
};

const Search = ({ value, onChange, onClear, inputRef }) => (
  <div data-theme="concrete" className="relative rounded-md">
    <label htmlFor="faq-search" className="sr-only">
      Search the FAQ
    </label>
    <Icon
      name="search"
      aria-hidden="true"
      className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-asphalt-600"
    />
    <input
      ref={inputRef}
      id="faq-search"
      type="search"
      autoComplete="off"
      placeholder="Search, for example: rain"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-14 !pl-12 !pr-14 [&::-webkit-search-cancel-button]:hidden"
    />
    {value && (
      <button
        type="button"
        onClick={onClear}
        aria-label="Clear Search"
        className="absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center text-asphalt-600 hover:text-asphalt-950"
      >
        <Icon name="close" className="h-5 w-5" />
      </button>
    )}
  </div>
);

/* One line, so a number never breaks in the middle. */
const PhoneLink = () => (
  <a
    href={CONTACT_INFO.phoneTel}
    className="whitespace-nowrap font-semibold text-[var(--fg-default)] underline underline-offset-4 hover:decoration-2"
  >
    {CONTACT_INFO.phone}
  </a>
);

const Answer = ({ text }) => {
  const [before, after] = text.split(CONTACT_INFO.phone);
  if (after === undefined) return text;
  return (
    <>
      {before}
      <PhoneLink />
      {after}
    </>
  );
};

const Entry = ({ faq }) => (
  <article className="grid gap-x-12 gap-y-2 border-t border-[var(--border-default)] py-6 xl:grid-cols-[20rem_minmax(0,1fr)]">
    <h3 className="heading-prose text-lg font-semibold">{faq.question}</h3>
    <div className="max-w-[40rem]">
      <p className="text-lg leading-relaxed text-[var(--fg-muted)]">
        <Answer text={faq.answer} />
      </p>
      {faq.showsHeights && (
        <div className="mt-6 grid max-w-md grid-cols-2 gap-5 sm:gap-8">
          {KART_CLASSES.map(({ name, minHeight }, index) => (
            <Wing
              key={name}
              tone={index ? "black" : "white"}
              figure={minHeight}
              unit="in"
              title={name}
              note="or taller"
            />
          ))}
        </div>
      )}
    </div>
  </article>
);

const Topic = ({ section, entries }) => (
  <section
    id={section.id}
    aria-labelledby={`${section.id}-heading`}
    className="scroll-mt-14 pt-12 lg:scroll-mt-10 lg:pt-0 lg:[&+&]:pt-16"
  >
    <h2 id={`${section.id}-heading`} className="mb-5 text-4xl">
      {section.heading}
    </h2>
    {entries.map((faq) => (
      <Entry key={faq.question} faq={faq} />
    ))}
  </section>
);

const NoMatch = ({ searchTerm, onClearSearch }) => (
  <div role="status" className="max-w-xl pt-12 lg:pt-0">
    <h2 className="text-4xl">Nothing matches “{searchTerm}”</h2>
    <p className="mt-4 text-lg leading-relaxed text-[var(--fg-muted)]">
      Try a single word rather than a phrase, or call the track on <PhoneLink />
      .
    </p>
    <Button
      variant="secondary"
      size="sm"
      className="mt-6"
      onClick={onClearSearch}
    >
      Clear Search
    </Button>
  </div>
);

const FAQView = () => {
  /* /faq?search=… prefills the search. The served page has every question,
     so the filter applies only after hydration. */
  const [searchParams] = useSearchParams();
  const hydrated = useHydrated();
  const urlSearchTerm = searchParams.get("search") ?? "";
  const [enteredSearch, setEnteredSearch] = useState(urlSearchTerm);
  const searchTerm = hydrated ? enteredSearch : "";

  /* Read as the field attaches, before the first re-render would clear a search typed ahead of the scripts. */
  const typedRef = useRef("");
  const fieldRef = useRef(null);
  const keepTyped = useCallback((input) => {
    fieldRef.current = input;
    if (input) typedRef.current = input.value;
  }, []);

  /* The button that cleared the search is gone, so focus goes back to the field. */
  const clearSearch = () => {
    setEnteredSearch("");
    fieldRef.current.focus();
  };

  useEffect(() => {
    setEnteredSearch(typedRef.current || urlSearchTerm);
    typedRef.current = "";
  }, [urlSearchTerm]);

  const matches = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();
    if (!needle) return FAQS;
    return FAQS.filter(
      (faq) =>
        faq.question.toLowerCase().includes(needle) ||
        faq.answer.toLowerCase().includes(needle),
    );
  }, [searchTerm]);

  const entriesOf = (id) => matches.filter((faq) => faq.section === id);

  const presentSections = FAQ_SECTIONS.filter((s) => entriesOf(s.id).length);
  const emptyIds = FAQ_SECTIONS.filter((s) => !entriesOf(s.id).length).map(
    (s) => s.id,
  );

  /* The served page holds every answer, so filtering it shortens the page under whoever is already
     further down: they go to the topic in the address, or to the top of the answers when that is
     empty or the answers now start behind the header. */
  const answersRef = useRef(null);
  const filteredRef = useRef(false);
  useEffect(() => {
    if (!searchTerm) return;
    const isFirst = !filteredRef.current;
    filteredRef.current = true;
    const isTyping = document.activeElement?.id === "faq-search";
    const answers = answersRef.current;
    const linkedId = isFirst && !isTyping && location.hash.slice(1);
    const topic = linkedId && document.getElementById(linkedId);
    const headerHeight = parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop,
    );
    if (topic && answers.contains(topic))
      topic.scrollIntoView({ behavior: "instant" });
    else if (
      (FAQ_SECTIONS.some(({ id }) => id === linkedId) &&
        !window.visitorInput?.seen) ||
      answers.getBoundingClientRect().top < headerHeight
    )
      answers.scrollIntoView({ behavior: "instant" });
    document.documentElement.removeAttribute("data-filtering");
  }, [searchTerm]);

  const activeId = useSectionSpy(presentSections.map((s) => s.id));

  return (
    <>
      <RouteMeta metadata={metadata} />
      {/* A shallower photo on phones, so the first question stays on the first screen;
          from lg the short text sits level with the middle of the photo. */}
      <div className="max-lg:[&_.photo-fill]:aspect-[5/2] lg:[&_.page-half-start]:self-center">
        <PageHero
          compact
          surface="night"
          heading="Go-kart questions, answered"
          crumbs={metadata.crumbs}
          photo="blueKartStrip"
        >
          <div className="max-w-[28rem]">
            <Search
              value={searchTerm}
              onChange={setEnteredSearch}
              onClear={clearSearch}
              inputRef={keepTyped}
            />
          </div>
        </PageHero>
      </div>
      <div data-theme="concrete">
        <div className="page-wrap pb-20 lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-16 lg:pb-28 lg:pt-14">
          <TopicRail
            sections={FAQ_SECTIONS}
            activeId={activeId}
            emptyIds={emptyIds}
          />
          <div
            ref={answersRef}
            className="faq-answers scroll-mt-14 lg:scroll-mt-10"
          >
            {searchTerm && matches.length > 0 && (
              <p className="pt-8 text-lg lg:pb-8 lg:pt-0" role="status">
                {matches.length === 1
                  ? "1 answer"
                  : `${matches.length} answers`}{" "}
                matching “{searchTerm}”
              </p>
            )}
            {presentSections.map((section) => (
              <Topic
                key={section.id}
                section={section}
                entries={entriesOf(section.id)}
              />
            ))}
            {searchTerm && matches.length === 0 && (
              <NoMatch searchTerm={searchTerm} onClearSearch={clearSearch} />
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default FAQView;
